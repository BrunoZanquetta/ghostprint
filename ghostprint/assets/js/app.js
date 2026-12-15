// Ghostprint — UI orchestration
import { t, applyI18n, setLang, locale } from './i18n.js';
import { collect, PROBE_COUNT } from './probes.js';
import { fingerprint, entropy, oneIn, verdict, infer, audit, ridges, renderPrint, seedOf } from './engine.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const API = 'api/';
const LOCAL_KEY = 'gp.seen';
const NS = 'http://www.w3.org/2000/svg';

const state = { result: null, scanning: false, skip: false, heroSeed: (Math.random() * 2 ** 32) >>> 0 };

/* ---------------- helpers ---------------- */
function icon(id, cls = 'ico') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `#${id}`);
  svg.appendChild(use);
  return svg;
}
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); } catch { return null; } }
function writeLocal(v) { try { v ? localStorage.setItem(LOCAL_KEY, JSON.stringify(v)) : localStorage.removeItem(LOCAL_KEY); } catch { /* blocked */ } }
const fmtDate = (ts) => new Date(ts).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' });

async function api(action, payload) {
  if (location.protocol === 'file:') return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const r = await fetch(`${API}?action=${action}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      signal: ctrl.signal, credentials: 'omit', cache: 'no-store',
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.ok ? j : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

function countUp(node, to, { decimals = 0, dur = 1400 } = {}) {
  if (REDUCED) { node.textContent = to.toFixed(decimals); return; }
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const e = 1 - (1 - p) ** 4;
    node.textContent = (to * e).toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function toast(msg) {
  const n = $('#toast');
  n.textContent = msg;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { n.textContent = ''; }, 4000);
}

/* ---------------- hero fingerprint (living) ---------------- */
let heroPaths = [];
function initHero() {
  const svg = $('#heroPrint svg');
  heroPaths = renderPrint(svg, state.heroSeed, { draw: !REDUCED, faint: true });
  if (REDUCED) return;
  let visible = true, last = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(svg);
  const t0 = performance.now();
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden || now - last < 40 || now - t0 < 2200) return;
    last = now;
    const ds = ridges(state.heroSeed, (now - t0) / 1000);
    heroPaths.forEach((p, i) => p.setAttribute('d', ds[i]));
  };
  requestAnimationFrame(loop);
}

/* ---------------- scan ---------------- */
function logLine({ k, v, cls }) {
  const li = el('li');
  li.append(el('span', cls, cls === 'warn' ? '[--]' : '[ok]'), el('span', 'k', k.padEnd(24, '.')), el('span', 'v', v));
  const log = $('#scanLog');
  log.appendChild(li);
  while (log.children.length > 40) log.firstChild.remove();
}
function setProgress(p) {
  const pct = Math.round(Math.min(1, p) * 100);
  $('#scanBar').style.transform = `scaleX(${pct / 100})`;
  $('#scanPct').textContent = `${String(pct).padStart(2, '0')}%`;
  $('#scanProgress').setAttribute('aria-valuenow', String(pct));
}

async function runScan() {
  if (state.scanning) return;
  state.scanning = true; state.skip = false;
  const overlay = $('#scan');
  $('#scanLog').textContent = '';
  setProgress(0);
  overlay.hidden = false; overlay.classList.remove('is-out');
  document.body.style.overflow = 'hidden';
  $('#skipBtn').focus();
  renderPrint($('#scanPrint'), state.heroSeed, { faint: true });

  const lines = [];
  let shown = 0, done = false;
  const TOTAL = PROBE_COUNT + 4;
  const push = (k, v, cls = 'ok') => lines.push({ k, v: String(v ?? ''), cls });
  const drain = (async () => {
    for (;;) {
      if (shown < lines.length) {
        logLine(lines[shown++]);
        setProgress(shown / TOTAL);
        if (!state.skip && !REDUCED) await sleep(115);
      } else if (done) break;
      else await sleep(30);
    }
  })();

  try {
    push(t('scan.boot'), `${navigator.userAgent.split(') ')[0].slice(0, 34)})`);
    const signals = await collect((sig) => push(t(`s.${sig.id}`), sig.log, sig.raw == null ? 'warn' : 'ok'));
    const { fp, parts } = await fingerprint(signals);
    push(t('scan.hash'), `${fp.slice(0, 24)}…`);

    const local = readLocal();
    const hadLocal = !!(local && local.fp === fp);
    const server = await api('visit', { fp, signals: parts });
    push(t('scan.sync'), server ? `online · n=${server.total}` : 'offline · local mode', server ? 'ok' : 'warn');

    const nextLocal = hadLocal ? { ...local, visits: local.visits + 1, last: Date.now() } : { fp, visits: 1, first: Date.now(), last: Date.now() };
    writeLocal(nextLocal);

    const bits = entropy(signals);
    const v = verdict(bits);
    push(t('scan.done'), `${bits} bits · ${t(`v.${v}`)}`);

    state.result = {
      signals, fp, parts, bits, v, server,
      seen: server ? server.visits : nextLocal.visits,
      first: server ? server.first_seen * 1000 : nextLocal.first,
      known: server ? server.known : hadLocal,
      ghost: !!(server && server.known && !hadLocal),
    };
    done = true;
    await drain;

    renderPrint($('#scanPrint'), seedOf(fp), { draw: !state.skip && !REDUCED });
    if (!state.skip && !REDUCED) await sleep(1300);
    overlay.classList.add('is-out');
    await sleep(REDUCED ? 0 : 420);
  } catch (err) {
    console.error(err);
    done = true;
    toast(t('err.scan'));
  } finally {
    overlay.hidden = true;
    document.body.style.overflow = '';
    state.scanning = false;
  }
  if (state.result) showResults(true);
}

/* ---------------- results ---------------- */
function renderChallenge() {
  const r = state.result;
  const box = $('#challenge');
  box.classList.toggle('is-hit', r.ghost);
  const first = fmtDate(r.first);
  if (r.ghost) {
    $('#chTitle').textContent = t('ch.ghostT');
    $('#chText').textContent = t('ch.ghostTxt', { n: r.seen, first });
  } else if (r.known) {
    $('#chTitle').textContent = t('ch.backT');
    $('#chText').textContent = `${t('ch.backTxt', { n: r.seen, first })} ${r.server ? t('ch.newTxt') : t('ch.newTxtLocal')}`;
  } else {
    $('#chTitle').textContent = t('ch.newT');
    $('#chText').textContent = r.server ? t('ch.newTxt') : t('ch.newTxtLocal');
  }
}

function renderHeader(animate) {
  const r = state.result;
  const vEl = $('#verdict');
  vEl.textContent = t(`v.${r.v}`);
  vEl.className = `is-${r.v}`;
  $('#ghostId').textContent = r.fp.toUpperCase().match(/.{8}/g).join(' · ');
  $('#mOneIn').textContent = `1/${oneIn(r.bits)}`;
  $('#mSeenSrc').textContent = r.server ? t('res.server') : t('res.local');
  const exposed = r.signals.filter((s) => s.raw != null).length;
  if (animate) {
    countUp($('#mBits'), r.bits, { decimals: 1 });
    countUp($('#mSignals'), exposed, { dur: 1000 });
    countUp($('#mSeen'), r.seen, { dur: 800 });
  } else {
    $('#mBits').textContent = r.bits.toFixed(1);
    $('#mSignals').textContent = String(exposed);
    $('#mSeen').textContent = String(r.seen);
  }
  $('.print__tag--a').textContent = t('hero.tagA2');
  $('.print__tag--c').textContent = t('hero.tagC2');
  $('#heroHash').textContent = `0x${r.fp.slice(0, 20).toUpperCase()}`;
}

function typewrite(node, text) {
  if (REDUCED || !text) { node.textContent = text; return; }
  node.textContent = '';
  const caret = el('span', 'caret');
  const txt = document.createTextNode('');
  node.append(txt, caret);
  let i = 0;
  const step = () => {
    i += 2;
    txt.data = text.slice(0, i);
    if (i < text.length) setTimeout(step, 14); else caret.remove();
  };
  step();
}

function renderDossier(animate) {
  const list = $('#dossier');
  list.textContent = '';
  const items = infer(state.result.signals);
  const nodes = items.map((it) => {
    const li = el('li');
    const ic = el('span', 'dossier__ico');
    ic.appendChild(icon(it.icon));
    const k = el('span', 'dossier__k', it.k);
    const v = el('p', 'dossier__v');
    const main = el('b');
    v.appendChild(main);
    if (it.note) v.appendChild(el('span', 'note', it.note));
    const conf = el('div', 'conf');
    const lbl = el('span', 'conf__lbl');
    lbl.append(el('span', null, t('dos.conf')), el('span', null, `${it.conf}%`));
    const bar = el('span', 'conf__bar');
    const fill = el('span');
    fill.style.setProperty('--c', String(it.conf / 100));
    bar.appendChild(fill);
    conf.append(lbl, bar);
    li.append(ic, k, v, conf);
    list.appendChild(li);
    li._main = main; li._text = it.main;
    return li;
  });
  if (!animate) { nodes.forEach((n) => { n.classList.add('is-in'); n._main.textContent = n._text; }); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const idx = nodes.indexOf(e.target);
      setTimeout(() => { e.target.classList.add('is-in'); typewrite(e.target._main, e.target._text); }, (idx % 4) * 120);
    });
  }, { threshold: 0.3 });
  nodes.forEach((n) => io.observe(n));
}

function renderSignals() {
  const grid = $('#signals');
  grid.textContent = '';
  const r = state.result;
  const shares = r.server?.shares || null;
  const total = r.server?.total || 0;
  const order = ['gpu', 'canvas', 'fonts', 'os', 'browser', 'cpu', 'screen', 'timezone', 'languages', 'keyboard', 'voices', 'audio', 'webgl', 'display', 'input', 'battery', 'storage', 'webrtc', 'adblock', 'tracking', 'prefs', 'intl', 'codecs', 'math'];
  const sigs = [...r.signals].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  sigs.forEach((s) => {
    const card = el('article', `sig${s.wide ? ' sig--wide' : ''}`);
    card.dataset.group = s.group;
    const top = el('div', 'sig__top');
    const label = el('h3', 'sig__label');
    label.append(icon(s.icon), document.createTextNode(t(`s.${s.id}`)));
    const effBits = s.raw != null && s.stable ? s.bits : 0;
    const bitsTag = el('span', `sig__bits${effBits >= 5 ? ' is-high' : effBits >= 2.5 ? ' is-mid' : ''}`,
      s.noisy ? t('sig.random') : `${effBits.toFixed(1)} bits`);
    top.append(label, bitsTag);

    const val = el('div', 'sig__value');
    const disp = s.display();
    if (disp.img) {
      const img = el('img', 'sig__canvas');
      img.src = disp.img; img.alt = 'Canvas fingerprint render'; img.width = 280; img.height = 64;
      val.appendChild(img);
    }
    if (disp.text) val.appendChild(el('div', null, disp.text));
    if (disp.tags) disp.tags.forEach((tg) => val.appendChild(el('span', 'tagl', tg)));
    if (disp.sub) val.appendChild(el('div', 'muted', disp.sub));

    const meter = el('div', 'sig__meter');
    const mf = el('span');
    mf.style.transform = `scaleX(${Math.min(1, effBits / 10)})`;
    meter.appendChild(mf);

    card.append(top, val);
    if (shares && total >= 20 && shares[s.id] != null) {
      card.appendChild(el('span', 'sig__share', t('sig.shared', { p: (shares[s.id] * 100).toFixed(shares[s.id] < 0.1 ? 1 : 0) })));
    }
    card.append(el('p', 'sig__desc', t(`s.${s.id}.d`)), meter);
    grid.appendChild(card);
  });
  applyFilter($('#filters [aria-pressed="true"]')?.dataset.filter || 'all');
}

function applyFilter(f) {
  $$('#filters .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === f)));
  $$('#signals .sig').forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.group !== f));
}

function renderAudit(animate) {
  const { score, rows } = audit(state.result.signals, state.result.bits);
  $('#audit').hidden = false;
  const list = $('#auditList');
  list.textContent = '';
  rows.forEach((r) => {
    const li = el('li', r.good ? 'good' : 'bad');
    const txt = el('div');
    txt.append(el('b', null, r.title), el('span', null, r.text));
    li.append(icon(r.good ? 'i-check' : 'i-alert'), txt);
    list.appendChild(li);
  });
  const fill = $('#gaugeFill');
  fill.style.stroke = score >= 70 ? 'var(--acid)' : score >= 40 ? 'var(--amber)' : 'var(--alert)';
  const apply = () => { fill.style.strokeDasharray = `${score} 100`; };
  if (animate) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      apply();
      countUp($('#scoreNum'), score, { dur: 1600 });
    }, { threshold: 0.4 });
    io.observe($('#audit'));
  } else { apply(); $('#scoreNum').textContent = String(score); }
}

function showResults(animate) {
  const sec = $('#results');
  sec.hidden = false;
  renderPrint($('#idPrint'), seedOf(state.result.fp), { draw: animate && !REDUCED });
  renderHeader(animate);
  renderChallenge();
  renderDossier(animate);
  renderSignals();
  renderAudit(animate);
  observeReveals(sec);
  if (animate) {
    // hero adopts the user's own print
    state.heroSeed = seedOf(state.result.fp);
    heroPaths = renderPrint($('#heroPrint svg'), state.heroSeed, { faint: true });
    sec.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    $('#resultsTitle').focus({ preventScroll: true });
  }
}

/* ---------------- actions ---------------- */
async function copyResult() {
  const r = state.result;
  const text = `${t('res.share', { bits: r.bits, n: oneIn(r.bits) })} ${location.href.split('#')[0]}`;
  try { await navigator.clipboard.writeText(text); toast(t('res.copied')); } catch { toast(text); }
}

async function forgetMe() {
  const r = state.result;
  writeLocal(null);
  const res = r.server ? await api('forget', { fp: r.fp, signals: r.parts }) : true;
  r.seen = 0; r.known = false; r.ghost = false;
  $('#mSeen').textContent = '0';
  renderChallenge();
  toast(res ? t('res.forgotten') : t('res.forgetFail'));
}

/* ---------------- reveal ---------------- */
const revealIO = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } }), { threshold: 0.12 })
  : null;
function observeReveals(root = document) {
  $$('.reveal:not(.is-in)', root).forEach((n) => (revealIO ? revealIO.observe(n) : n.classList.add('is-in')));
}

/* ---------------- boot ---------------- */
function boot() {
  applyI18n();
  initHero();
  observeReveals();

  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  document.addEventListener('langchange', () => {
    if (!state.result) return;
    renderHeader(false); renderChallenge(); renderDossier(false); renderSignals(); renderAudit(false);
  });

  $('#scanBtn').addEventListener('click', runScan);
  $('#rescanBtn').addEventListener('click', runScan);
  $('#skipBtn').addEventListener('click', () => { state.skip = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.scanning) state.skip = true; });
  $('#copyBtn').addEventListener('click', copyResult);
  $('#forgetBtn').addEventListener('click', forgetMe);
  $('#filters').addEventListener('click', (e) => { const b = e.target.closest('[data-filter]'); if (b) applyFilter(b.dataset.filter); });

  // keep focus inside the scan dialog
  $('#scan').addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); $('#skipBtn').focus(); } });

  console.log('%cghostprint', 'font:800 28px Archivo,sans-serif;color:#c8ff2e;background:#050607;padding:6px 12px');
  console.log('%cOlá, curioso(a). Sim, tudo que você vê aqui roda no seu navegador. Código aberto à inspeção — Bruno Zanquetta · brunozanquetta.zatabits.com.br', 'color:#9aa0a8;font:12px monospace');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
