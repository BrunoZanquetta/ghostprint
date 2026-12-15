// Ghostprint — hashing, entropy, inference, audit and procedural fingerprint art.
import { t, locale } from './i18n.js';
import { DEV_FONTS, ADOBE_FONTS } from './probes.js';

/* ---------------- hashing ---------------- */
export async function sha256(str) {
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Non-secure context fallback (http://): 4 × cyrb53 lanes = 64 hex chars
  let out = '';
  for (let seed = 1; seed <= 4; seed++) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    out += (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  return out;
}

/** Stable identity = hash of signals that survive private mode, cookie wipes and reloads. */
export async function fingerprint(signals) {
  const stable = signals.filter((s) => s.stable && s.raw != null).sort((a, b) => a.id.localeCompare(b.id));
  const fp = await sha256(stable.map((s) => `${s.id}=${s.raw}`).join('\n'));
  const parts = {};
  await Promise.all(signals.filter((s) => s.raw != null).map(async (s) => { parts[s.id] = await sha256(`gp:${s.id}:${s.raw}`); }));
  return { fp, parts };
}

/* ---------------- entropy ---------------- */
const CORRELATION = 0.5; // signals overlap (GPU ↔ WebGL ↔ canvas), so raw bits are discounted
export function entropy(signals) {
  const sum = signals.filter((s) => s.stable && s.raw != null).reduce((a, s) => a + s.bits, 0);
  return Math.min(33, Math.round(sum * CORRELATION * 10) / 10);
}
export const oneIn = (bits) => new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(Math.round(2 ** bits));
export const verdict = (bits) => (bits >= 24 ? 'unique' : bits >= 16 ? 'rare' : 'common');

/* ---------------- inference ---------------- */
const byId = (signals) => Object.fromEntries(signals.map((s) => [s.id, s]));

export function infer(signals) {
  const S = byId(signals);
  const d = (id) => S[id]?.data || null;
  const items = [];
  const os = d('os'), br = d('browser'), gpu = d('gpu'), cpu = d('cpu'), sc = d('screen'), disp = d('display');

  // device
  if (os) {
    const arch = os.arch ? ` · ${os.arch}${os.bitness ? `-${os.bitness}` : ''}` : '';
    items.push({
      icon: 'i-monitor', k: t('inf.device'),
      main: `${os.name} ${os.version}${arch}${os.model ? ` · ${os.model}` : ''} · ${br?.name || ''} ${(br?.version || '').split('.')[0]}`.replace(/\s+/g, ' ').trim(),
      note: os.lie ? t('inf.uaLie', os.lie) : '',
      conf: os.hasHints ? 96 : 78,
    });
  }

  // machine profile
  if (cpu) {
    const model = gpu?.model || '';
    const mobile = /Android|iOS/.test(os?.name || '') || (d('input')?.touch > 0 && d('input')?.pointer === 'coarse');
    let cls = 'inf.mMid', conf = 62;
    if (mobile) { cls = 'inf.mMobile'; conf = 90; }
    else if (/Apple M\d/i.test(model)) { cls = 'inf.mApple'; conf = 95; }
    else if (/RTX|GTX|Radeon RX|RX \d{4}|Arc A\d/i.test(model)) { cls = cpu.threads >= 24 ? 'inf.mWorkstation' : 'inf.mGamer'; conf = 82; }
    else if (cpu.threads >= 16 && cpu.mem >= 8) { cls = 'inf.mWorkstation'; conf = 70; }
    else if (/Intel|UHD|Iris|Radeon\(TM\)|Vega/i.test(model) && cpu.threads <= 12) { cls = 'inf.mOffice'; conf = 68; }
    items.push({
      icon: 'i-cpu', k: t('inf.machine'), main: t(cls),
      note: t('inf.mDetail', { threads: cpu.threads || '?', mem: cpu.mem ? (cpu.mem >= 8 ? '8 GB+' : `${cpu.mem} GB`) : '?', gpu: model || '?' }),
      conf,
    });
  }

  // display
  if (sc) {
    const extras = [sc.extended && t('inf.multi'), disp?.hdr && t('inf.hdr'), disp?.p3 && t('inf.p3'), sc.dpr >= 1.5 && t('inf.hidpi')].filter(Boolean);
    items.push({ icon: 'i-sun', k: t('inf.display'), main: `${sc.w} × ${sc.h} @${sc.dpr}x`, note: extras.join(' · '), conf: 92 });
  }

  // location
  const tz = d('timezone');
  if (tz?.tz) {
    const city = tz.tz.split('/').pop().replace(/_/g, ' ');
    items.push({ icon: 'i-pin', k: t('inf.location'), main: t('inf.region', { city }), note: t('inf.regionNote', { tz: tz.tz, off: tz.off }), conf: 78 });
  }

  // languages
  const langs = d('languages')?.list || [];
  if (langs.length) {
    let names = langs.map((l) => l.split('-')[0]);
    names = [...new Set(names)];
    try {
      const dn = new Intl.DisplayNames([locale()], { type: 'language' });
      names = names.map((n) => dn.of(n));
    } catch { /* keep codes */ }
    let list = names.join(', ');
    try { list = new Intl.ListFormat(locale(), { type: 'conjunction' }).format(names); } catch { /* ignore */ }
    let primary = langs[0];
    try { primary = new Intl.DisplayNames([locale()], { type: 'language' }).of(langs[0]); } catch { /* ignore */ }
    items.push({ icon: 'i-lang', k: t('inf.langs'), main: t('inf.speaks', { list }), note: t('inf.primary', { lang: primary }), conf: 88 });
  }

  // keyboard
  const kb = d('keyboard');
  if (kb) {
    const map = { abnt2: 'inf.kbAbnt', azerty: 'inf.kbAzerty', qwertz: 'inf.kbQwertz', es: 'inf.kbEs', us: 'inf.kbUs' };
    items.push({ icon: 'i-keyboard', k: t('inf.keyboard'), main: map[kb.code] ? t(map[kb.code]) : t('inf.kbOther', { k: kb.code.toUpperCase() }), note: '', conf: 90 });
  }

  // persona
  const fonts = d('fonts')?.found || [];
  const dev = fonts.filter((f) => DEV_FONTS.includes(f));
  const adobe = fonts.filter((f) => ADOBE_FONTS.includes(f));
  const persona = [];
  if (dev.length) persona.push({ main: t('inf.dev'), note: t('inf.devNote', { f: dev.join(', ') }), conf: Math.min(92, 66 + dev.length * 8) });
  if (adobe.length) persona.push({ main: t('inf.designer'), note: t('inf.designerNote', { f: adobe.join(', ') }), conf: Math.min(90, 64 + adobe.length * 8) });
  if (fonts.includes('Aptos')) persona.push({ main: t('inf.office'), note: t('inf.officeNote'), conf: 74 });
  if (/Linux/.test(os?.name || '') && !/Android|ChromeOS/.test(os?.name || '')) persona.push({ main: t('inf.linux'), note: '', conf: 90 });
  if (persona.length) {
    items.push({ icon: 'i-user', k: t('inf.persona'), main: persona.map((p) => p.main).join(' · '), note: persona.map((p) => p.note).filter(Boolean).join(' '), conf: Math.max(...persona.map((p) => p.conf)) });
  } else {
    items.push({ icon: 'i-user', k: t('inf.persona'), main: t('inf.generic'), note: '', conf: 40 });
  }

  // habits
  const now = new Date();
  const hr = now.getHours();
  const time = now.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const slot = hr < 6 ? 'inf.night' : hr < 12 ? 'inf.morning' : hr < 18 ? 'inf.workday' : 'inf.evening';
  const pr = d('prefs');
  items.push({
    icon: 'i-clock', k: t('inf.habits'), main: t(slot, { time }),
    note: pr ? [pr.dark ? t('inf.darkmode') : t('inf.lightmode'), pr.reduced && t('inf.motion')].filter(Boolean).join(' · ') : '',
    conf: 97,
  });

  // power
  const bat = d('battery');
  if (bat && !(bat.charging && bat.level === 100)) {
    items.push({ icon: 'i-battery', k: t('inf.power'), main: t(bat.charging ? 'inf.charging' : 'inf.battery', { lvl: bat.level }), note: t('inf.batNote'), conf: 94 });
  }

  // network
  const rtc = d('webrtc');
  if (rtc && (rtc.conn || rtc.ips.length || rtc.mdns)) {
    const main = rtc.conn ? t('inf.net', { type: String(rtc.conn.type).toUpperCase(), down: rtc.conn.down, rtt: rtc.conn.rtt })
      : rtc.ips.length ? t('inf.ipLeak', { ip: rtc.ips[0] }) : t('inf.ipSafe');
    const note = rtc.conn ? (rtc.ips.length ? t('inf.ipLeak', { ip: rtc.ips.join(', ') }) : rtc.mdns ? t('inf.ipSafe') : '') : '';
    items.push({ icon: 'i-wifi', k: t('inf.network'), main, note, conf: 85 });
  }

  // storage
  const st = d('storage');
  if (st?.size) items.push({ icon: 'i-disk', k: t('inf.storage'), main: t('inf.disk', { size: st.size }), note: t('inf.diskNote'), conf: 55 });

  // privacy awareness
  if (d('adblock')?.on || d('tracking')?.gpc || d('tracking')?.dnt) {
    items.push({ icon: 'i-shield-check', k: t('def.eyebrow'), main: t('inf.privacyAware'), note: t('inf.privacyNote'), conf: 80 });
  }
  return items;
}

/* ---------------- audit ---------------- */
export function audit(signals, bits) {
  const S = byId(signals);
  const d = (id) => S[id]?.data || null;
  const rows = [];
  const row = (good, key, vars) => rows.push({ good, title: t(`au.${key}${good ? 'Good' : 'Bad'}`, vars), text: t(`au.${key}${good ? 'Good' : 'Bad'}D`, vars) });

  row(!!d('canvas')?.noisy || !d('canvas')?.url, 'canvas');
  row(!!d('adblock')?.on, 'ad');
  row(!!(d('tracking')?.gpc || d('tracking')?.dnt), 'gpc');
  const nf = d('fonts')?.found.length || 0;
  row(nf <= 8, 'fonts', { n: nf });
  row(!(d('webrtc')?.ips?.length), 'rtc');
  row(!d('os')?.hasHints, 'ch');
  const bat = d('battery');
  row(!bat, 'bat');
  row(bits < 20, 'uniq', { bits });

  const weights = { canvas: 20, ad: 10, gpc: 5, fonts: 15, rtc: 10, ch: 10, bat: 5, uniq: 25 };
  const keys = Object.keys(weights);
  const score = Math.round(rows.reduce((a, r, i) => a + (r.good ? weights[keys[i]] : 0), 0));
  return { score, rows };
}

/* ---------------- procedural fingerprint ---------------- */
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export const seedOf = (hex) => parseInt(hex.slice(0, 8), 16) >>> 0;

const f1 = (n) => Math.round(n * 10) / 10;
function smooth(p, closed) {
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(mx)} ${f1(my)}`;
  }
  const l = p[p.length - 1];
  d += `L${f1(l[0])} ${f1(l[1])}`;
  return closed ? `${d}Z` : d;
}

/** Returns a deterministic ridge pattern (array of SVG path d) for a seed; `time` animates it softly. */
export function ridges(seed, time = 0) {
  const r = rng(seed);
  const cx = 100 + (r() - 0.5) * 18, cy = 108 + (r() - 0.5) * 18;
  const harmonics = Array.from({ length: 5 }, () => ({ a: 0.03 + r() * 0.06, k: 2 + Math.floor(r() * 4), p: r() * Math.PI * 2 }));
  const drift = { x: (r() - 0.5) * 1.8, y: (r() - 0.2) * 0.9 };
  const N = 23, steps = 96, out = [];
  for (let i = 0; i < N; i++) {
    const R = 4 + i * 3.9;
    const gapStart = r() * Math.PI * 2;
    const gapLen = i < 3 ? 0 : r() < 0.55 ? 0.12 + r() * 0.55 : 0;
    const ox = cx + drift.x * i, oy = cy + drift.y * i;
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const th = gapStart + gapLen + (s / steps) * (Math.PI * 2 - gapLen);
      let m = 1;
      for (const q of harmonics) m += q.a * Math.sin(q.k * th + q.p + time * 0.5 + i * 0.045);
      const rr = R * m;
      const x = ox + Math.cos(th) * rr * 0.86;
      let y = oy + Math.sin(th) * rr * 1.12;
      if (y > cy + 42) y = cy + 42 + (y - cy - 42) * 0.5; // flatten lower arches
      pts.push([x, y]);
    }
    out.push(smooth(pts, gapLen === 0));
  }
  return out;
}

let uid = 0;
/** Builds the SVG for a fingerprint into `svg`. Returns the path elements. */
export function renderPrint(svg, seed, { draw = false, faint = false } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const id = `gp${++uid}`;
  svg.textContent = '';
  const defs = document.createElementNS(NS, 'defs');
  const grad = document.createElementNS(NS, 'linearGradient');
  grad.setAttribute('id', `${id}g`); grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0'); grad.setAttribute('x2', '0'); grad.setAttribute('y2', '1');
  [['0', '#c8ff2e', faint ? 0.45 : 1], ['0.65', '#c8ff2e', faint ? 0.25 : 0.75], ['1', '#7de3ff', faint ? 0.08 : 0.25]].forEach(([o, c, op]) => {
    const st = document.createElementNS(NS, 'stop');
    st.setAttribute('offset', o); st.setAttribute('stop-color', c); st.setAttribute('stop-opacity', String(op));
    grad.appendChild(st);
  });
  const clip = document.createElementNS(NS, 'clipPath');
  clip.setAttribute('id', `${id}c`);
  const el = document.createElementNS(NS, 'ellipse');
  el.setAttribute('cx', '100'); el.setAttribute('cy', '118'); el.setAttribute('rx', '86'); el.setAttribute('ry', '112');
  clip.appendChild(el);
  defs.append(grad, clip);
  svg.appendChild(defs);

  const g = document.createElementNS(NS, 'g');
  g.setAttribute('clip-path', `url(#${id}c)`);
  g.setAttribute('stroke', `url(#${id}g)`);
  g.setAttribute('stroke-width', '1.55');
  const paths = ridges(seed).map((dStr, i) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', dStr);
    if (draw) {
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
      p.style.transition = `stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1) ${i * 28}ms`;
    }
    g.appendChild(p);
    return p;
  });
  svg.appendChild(g);
  if (draw) requestAnimationFrame(() => requestAnimationFrame(() => paths.forEach((p) => { p.style.strokeDashoffset = '0'; })));
  return paths;
}
