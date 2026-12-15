<?php
declare(strict_types=1);

/**
 * Ghostprint API
 *   POST ?action=visit   {fp: sha256hex, signals: {id: sha256hex}}  -> recognition + crowd stats
 *   POST ?action=forget  {fp: sha256hex, signals: {id: sha256hex}}  -> deletes the record
 *
 * Privacy model: the client only sends SHA-256 hashes. They are re-keyed with HMAC(pepper)
 * before storage, so the database is useless without the server secret. No IP is stored.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');

const SIGNAL_IDS = [
    'browser', 'os', 'gpu', 'webgl', 'cpu', 'screen', 'display', 'input', 'canvas', 'fonts', 'math', 'codecs',
    'prefs', 'timezone', 'languages', 'intl', 'tracking', 'audio', 'voices', 'keyboard', 'battery', 'storage',
    'webrtc', 'adblock',
];
const MAX_BODY = 8192;

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(int $status, string $code): never
{
    respond($status, ['ok' => false, 'error' => $code]);
}

// ---------- request gate ----------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'method_not_allowed');
}

// Same-origin only: reject cross-site POSTs (CSRF-style abuse of the counters).
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $originHost = parse_url($origin, PHP_URL_HOST);
    $hostOnly = preg_replace('/:\d+$/', '', $host);
    if (!is_string($originHost) || strcasecmp($originHost, $hostOnly) !== 0) {
        fail(403, 'forbidden_origin');
    }
}

if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
    fail(415, 'unsupported_media_type');
}

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if ($raw === false || strlen($raw) > MAX_BODY) {
    fail(413, 'payload_too_large');
}

$action = $_GET['action'] ?? '';
if (!in_array($action, ['visit', 'forget'], true)) {
    fail(400, 'unknown_action');
}

// ---------- input validation ----------
try {
    $in = json_decode($raw, true, 4, JSON_THROW_ON_ERROR);
} catch (JsonException) {
    fail(400, 'invalid_json');
}
if (!is_array($in)) {
    fail(400, 'invalid_body');
}

$isHash = static fn($v): bool => is_string($v) && preg_match('/^[a-f0-9]{64}$/', $v) === 1;

$fp = $in['fp'] ?? null;
if (!$isHash($fp)) {
    fail(422, 'invalid_fp');
}

$signals = [];
if (isset($in['signals'])) {
    if (!is_array($in['signals']) || count($in['signals']) > count(SIGNAL_IDS)) {
        fail(422, 'invalid_signals');
    }
    foreach ($in['signals'] as $id => $hash) {
        if (!is_string($id) || !in_array($id, SIGNAL_IDS, true) || !$isHash($hash)) {
            fail(422, 'invalid_signals');
        }
        $signals[$id] = $hash;
    }
}

// ---------- bootstrap ----------
$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    fail(503, 'not_configured');
}
$cfg = require $configFile;
$pepper = (string)($cfg['pepper'] ?? '');
if (strlen($pepper) < 32 || str_contains($pepper, 'CHANGE_ME')) {
    fail(503, 'not_configured');
}

try {
    $pdo = new PDO(
        sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $cfg['db_host'], $cfg['db_name']),
        $cfg['db_user'],
        $cfg['db_pass'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    error_log('[ghostprint] db connect: ' . $e->getMessage());
    fail(503, 'unavailable');
}

$key = static fn(string $v): string => hash_hmac('sha256', $v, $pepper);
$now = time();

try {
    // ---------- rate limit (fixed 60s window, IP never stored) ----------
    $ipKey = substr($key('ip:' . ($_SERVER['REMOTE_ADDR'] ?? '0')), 0, 32);
    $limit = (int)($cfg['rate_limit'] ?? 20);
    $pdo->prepare(
        'INSERT INTO gp_ratelimit (ip_key, window_start, hits) VALUES (?, ?, 1)
         ON DUPLICATE KEY UPDATE
           hits = IF(window_start < ? - 60, 1, hits + 1),
           window_start = IF(window_start < ? - 60, ?, window_start)'
    )->execute([$ipKey, $now, $now, $now, $now]);
    $hits = (int)$pdo->query('SELECT hits FROM gp_ratelimit WHERE ip_key = ' . $pdo->quote($ipKey))->fetchColumn();
    if ($hits > $limit) {
        header('Retry-After: 60');
        fail(429, 'rate_limited');
    }
    if (random_int(1, 100) === 1) {
        $pdo->prepare('DELETE FROM gp_ratelimit WHERE window_start < ?')->execute([$now - 3600]);
    }

    $fpKey = $key('fp:' . $fp);
    $sigKeys = [];
    foreach ($signals as $id => $hash) {
        $sigKeys[$id] = $key('sig:' . $id . ':' . $hash);
    }

    // ---------- actions ----------
    if ($action === 'forget') {
        $pdo->beginTransaction();
        $del = $pdo->prepare('DELETE FROM gp_visitors WHERE fp_hmac = ?');
        $del->execute([$fpKey]);
        if ($del->rowCount() > 0 && $sigKeys) {
            $dec = $pdo->prepare('UPDATE gp_signals SET hits = GREATEST(hits, 1) - 1 WHERE signal_id = ? AND value_hmac = ?');
            foreach ($sigKeys as $id => $vk) {
                $dec->execute([$id, $vk]);
            }
        }
        $pdo->commit();
        respond(200, ['ok' => true, 'deleted' => $del->rowCount() > 0]);
    }

    // visit
    $pdo->beginTransaction();
    $sel = $pdo->prepare('SELECT visits, first_seen FROM gp_visitors WHERE fp_hmac = ? FOR UPDATE');
    $sel->execute([$fpKey]);
    $row = $sel->fetch();

    if ($row) {
        $pdo->prepare('UPDATE gp_visitors SET visits = visits + 1, last_seen = ? WHERE fp_hmac = ?')->execute([$now, $fpKey]);
        $visits = (int)$row['visits'] + 1;
        $first = (int)$row['first_seen'];
        $known = true;
    } else {
        $pdo->prepare('INSERT INTO gp_visitors (fp_hmac, visits, first_seen, last_seen) VALUES (?, 1, ?, ?)')->execute([$fpKey, $now, $now]);
        // Aggregates count distinct fingerprints, so only new ones increment them.
        $inc = $pdo->prepare('INSERT INTO gp_signals (signal_id, value_hmac, hits) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1');
        foreach ($sigKeys as $id => $vk) {
            $inc->execute([$id, $vk]);
        }
        $visits = 1;
        $first = $now;
        $known = false;
    }
    $pdo->commit();

    $total = (int)$pdo->query('SELECT COUNT(*) FROM gp_visitors')->fetchColumn();

    $shares = [];
    if ($total > 0 && $sigKeys) {
        $q = $pdo->prepare('SELECT hits FROM gp_signals WHERE signal_id = ? AND value_hmac = ?');
        foreach ($sigKeys as $id => $vk) {
            $q->execute([$id, $vk]);
            $h = (int)($q->fetchColumn() ?: 0);
            $shares[$id] = round(min(1, $h / $total), 4);
        }
    }

    respond(200, [
        'ok' => true,
        'known' => $known,
        'visits' => $visits,
        'first_seen' => $first,
        'total' => $total,
        'shares' => (object)$shares,
    ]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('[ghostprint] ' . $e->getMessage());
    fail(500, 'internal_error');
}
