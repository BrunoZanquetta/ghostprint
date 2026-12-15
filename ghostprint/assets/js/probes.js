// Ghostprint — passive browser probes. No permission prompts, no network calls.
import { t } from './i18n.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const timeout = (p, ms, fallback = null) =>
  Promise.race([Promise.resolve(p).catch(() => fallback), sleep(ms).then(() => fallback)]);
const mq = (q) => { try { return matchMedia(q).matches; } catch { return false; } };

// Fonts loaded by this page itself (Archivo, Instrument Serif, JetBrains Mono) are excluded on purpose.
export const FONT_LIST = [
  // Windows
  'Segoe UI', 'Segoe UI Variable', 'Calibri', 'Cambria', 'Candara', 'Consolas', 'Constantia', 'Corbel', 'Bahnschrift',
  'Aptos', 'Cascadia Code', 'Ebrima', 'Gadugi', 'Malgun Gothic', 'Microsoft YaHei', 'Yu Gothic',
  'Franklin Gothic Medium', 'Century Gothic', 'Book Antiqua', 'Garamond',
  // macOS
  'Helvetica Neue', 'Menlo', 'Monaco', 'Avenir', 'Avenir Next', 'Futura', 'Gill Sans', 'Optima', 'Baskerville',
  'Hoefler Text', 'Apple Chancery', 'PingFang SC',
  // Linux
  'Ubuntu', 'DejaVu Sans', 'Liberation Sans', 'Noto Sans', 'Cantarell',
  // Developer
  'Fira Code', 'Source Code Pro', 'Hack', 'Inconsolata', 'Roboto Mono', 'IBM Plex Mono', 'Victor Mono',
  'Monaspace Neon', 'Ubuntu Mono', 'Anonymous Pro', 'Iosevka', 'Geist Mono',
  // Adobe / design
  'Myriad Pro', 'Minion Pro', 'Adobe Garamond Pro', 'Adobe Caslon Pro', 'Acumin Pro', 'Kozuka Gothic Pr6N', 'Trajan Pro',
  // Popular installed web fonts
  'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Inter', 'Raleway', 'Nunito', 'Playfair Display',
  // Classic
  'Comic Sans MS', 'Impact', 'Lucida Console', 'Tahoma', 'Trebuchet MS',
];
export const DEV_FONTS = ['Fira Code', 'Source Code Pro', 'Hack', 'Inconsolata', 'Roboto Mono', 'IBM Plex Mono', 'Victor Mono', 'Monaspace Neon', 'Iosevka', 'Geist Mono', 'Anonymous Pro'];
export const ADOBE_FONTS = ['Myriad Pro', 'Minion Pro', 'Adobe Garamond Pro', 'Adobe Caslon Pro', 'Acumin Pro', 'Kozuka Gothic Pr6N', 'Trajan Pro'];

export const PROBE_COUNT = 24;

/* ---------------- individual probes ---------------- */

function detectFonts() {
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  Object.assign(box.style, { position: 'absolute', left: '-9999px', top: '0', visibility: 'hidden' });
  const bases = ['monospace', 'sans-serif', 'serif'];
  const text = 'mmmmmmmmmmlli1|WwQ@#';
  const mk = (fam) => {
    const s = document.createElement('span');
    s.style.fontSize = '72px';
    s.style.fontFamily = fam;
    s.style.whiteSpace = 'nowrap';
    s.textContent = text;
    box.appendChild(s);
    return s;
  };
  const baseSpans = bases.map(mk);
  const tests = FONT_LIST.map((f) => bases.map((b) => mk(`'${f}', ${b}`)));
  document.body.appendChild(box);
  const dims = baseSpans.map((s) => [s.offsetWidth, s.offsetHeight]);
  const found = FONT_LIST.filter((_, i) => tests[i].some((s, j) => s.offsetWidth !== dims[j][0] || s.offsetHeight !== dims[j][1]));
  box.remove();
  return found;
}

function drawCanvas() {
  const c = document.createElement('canvas');
  c.width = 280; c.height = 64;
  const x = c.getContext('2d');
  if (!x) return null;
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#f60'; x.fillRect(125, 1, 62, 20);
  x.fillStyle = '#069'; x.font = '15px Arial'; x.fillText('Ghostprint <canvas> 1.0 Ω∇', 4, 18);
  x.fillStyle = 'rgba(102,204,0,0.7)'; x.font = 'italic 18px Georgia, serif'; x.fillText('Cwm fjordbank glyphs vext quiz', 6, 44);
  x.globalCompositeOperation = 'multiply';
  [['#f2f', 190, 30], ['#2ff', 220, 30], ['#ff2', 205, 48]].forEach(([col, cx, cy]) => {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 16, 0, Math.PI * 2); x.closePath(); x.fill();
  });
  x.globalCompositeOperation = 'source-over';
  const g = x.createLinearGradient(0, 0, 280, 0);
  g.addColorStop(0, '#c8ff2e'); g.addColorStop(1, '#7de3ff');
  x.fillStyle = g; x.shadowBlur = 4; x.shadowColor = '#000'; x.fillRect(4, 52, 120, 8);
  return c.toDataURL();
}

function cleanGpu(r) {
  if (!r) return '';
  let s = String(r);
  const m = s.match(/^ANGLE \((.*)\)$/);
  if (m) { const parts = m[1].split(','); s = (parts[1] || parts[0]).trim(); }
  s = s.replace(/ANGLE Metal Renderer:\s*/i, '')
    .replace(/\(0x[0-9a-f]+\)/ig, '')
    .replace(/\s*(Direct3D|D3D1|vs_\d|ps_\d|OpenGL Engine|Vulkan).*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return s || String(r);
}

function webgl() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) return null;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
    const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const keys = ['MAX_TEXTURE_SIZE', 'MAX_RENDERBUFFER_SIZE', 'MAX_VIEWPORT_DIMS', 'MAX_VERTEX_ATTRIBS', 'MAX_VERTEX_UNIFORM_VECTORS',
      'MAX_FRAGMENT_UNIFORM_VECTORS', 'MAX_COMBINED_TEXTURE_IMAGE_UNITS', 'ALIASED_LINE_WIDTH_RANGE', 'ALIASED_POINT_SIZE_RANGE'];
    const params = keys.map((k) => { const v = gl.getParameter(gl[k]); return v && v.length !== undefined ? Array.from(v).join('x') : v; });
    const ext = gl.getSupportedExtensions() || [];
    const sp = gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { vendor: String(vendor || ''), renderer: String(renderer || ''), params, ext, prec: sp ? `${sp.rangeMin}/${sp.rangeMax}/${sp.precision}` : '' };
  } catch { return null; }
}

async function audio() {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AC) return null;
  const ctx = new AC(1, 5000, 44100);
  const osc = ctx.createOscillator();
  osc.type = 'triangle'; osc.frequency.value = 10000;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -50; comp.knee.value = 40; comp.ratio.value = 12; comp.attack.value = 0; comp.release.value = 0.25;
  osc.connect(comp); comp.connect(ctx.destination); osc.start(0);
  const buf = await ctx.startRendering();
  const d = buf.getChannelData(0);
  let s = 0;
  for (let i = 4500; i < 5000; i++) s += Math.abs(d[i]);
  return s.toString();
}

async function hints() {
  const u = navigator.userAgentData;
  if (!u) return null;
  try {
    const h = await u.getHighEntropyValues(['platform', 'platformVersion', 'architecture', 'bitness', 'model', 'fullVersionList']);
    return { ...h, mobile: u.mobile, brands: u.brands, high: true };
  } catch { return { brands: u.brands, mobile: u.mobile, platform: u.platform, high: false }; }
}

function voices() {
  return new Promise((res) => {
    const ss = window.speechSynthesis;
    if (!ss) return res(null);
    const v = ss.getVoices();
    if (v.length) return res(v);
    ss.addEventListener?.('voiceschanged', () => res(ss.getVoices()), { once: true });
    setTimeout(() => res(ss.getVoices()), 900);
  });
}

async function keyboard() {
  if (!navigator.keyboard?.getLayoutMap) return null;
  const map = await navigator.keyboard.getLayoutMap();
  const q = map.get('KeyQ'), y = map.get('KeyY'), semi = map.get('Semicolon');
  let code = 'qwerty-intl';
  if (q === 'a') code = 'azerty';
  else if (y === 'z') code = 'qwertz';
  else if (semi === 'ç') code = map.get('IntlRo') ? 'abnt2' : 'pt-pt';
  else if (semi === 'ñ') code = 'es';
  else if (semi === ';' && map.get('Quote') === "'") code = 'us';
  const sample = ['KeyQ', 'KeyW', 'KeyY', 'KeyZ', 'Semicolon', 'Quote', 'BracketLeft', 'Backquote', 'IntlRo', 'IntlBackslash']
    .map((k) => map.get(k) ?? '-').join('');
  return { code, sample };
}

async function webrtc() {
  if (!window.RTCPeerConnection) return null;
  const pc = new RTCPeerConnection({ iceServers: [] });
  const ips = new Set();
  pc.onicecandidate = (e) => {
    const c = e.candidate?.candidate;
    if (!c) return;
    const addr = c.split(' ')[4];
    if (addr) ips.add(addr);
  };
  try {
    pc.createDataChannel('gp');
    await pc.setLocalDescription(await pc.createOffer());
    await sleep(900);
  } finally { pc.close(); }
  return [...ips];
}

async function adblock() {
  const bait = document.createElement('div');
  bait.className = 'adsbox ad-banner ad-placement pub_300x250 textads banner-ads sponsored-ad';
  bait.setAttribute('aria-hidden', 'true');
  bait.textContent = ' ';
  Object.assign(bait.style, { position: 'absolute', left: '-999px', top: '-999px', width: '2px', height: '2px' });
  document.body.appendChild(bait);
  await sleep(150);
  const cs = getComputedStyle(bait);
  const blocked = !bait.isConnected || bait.offsetHeight === 0 || cs.display === 'none' || cs.visibility === 'hidden';
  bait.remove();
  return blocked;
}

function codecs() {
  const v = document.createElement('video');
  const list = [
    ['H.264', 'video/mp4; codecs="avc1.42E01E"'], ['HEVC', 'video/mp4; codecs="hev1.1.6.L93.B0"'],
    ['VP9', 'video/webm; codecs="vp9"'], ['AV1', 'video/mp4; codecs="av01.0.05M.08"'],
    ['AAC', 'audio/mp4; codecs="mp4a.40.2"'], ['Opus', 'audio/ogg; codecs="opus"'],
    ['FLAC', 'audio/flac'], ['Theora', 'video/ogg; codecs="theora"'], ['Dolby AC-3', 'audio/mp4; codecs="ac-3"'],
  ];
  return list.filter(([, m]) => {
    try { return v.canPlayType(m) !== '' || (window.MediaSource?.isTypeSupported?.(m) ?? false); } catch { return false; }
  }).map(([n]) => n);
}

function parseBrowser(h) {
  const ua = navigator.userAgent;
  if (navigator.brave) {
    const v = ua.match(/Chrome\/(\d+)/)?.[1] || '';
    return { name: 'Brave', version: v, engine: 'Blink' };
  }
  const list = h?.fullVersionList || h?.brands;
  if (list?.length) {
    const real = list.filter((b) => !/not.?a.?brand/i.test(b.brand));
    const pick = real.find((b) => !/chromium/i.test(b.brand)) || real[0];
    if (pick) return { name: pick.brand.replace('Google ', ''), version: pick.version, engine: 'Blink' };
  }
  let m;
  if ((m = ua.match(/Firefox\/([\d.]+)/))) return { name: 'Firefox', version: m[1], engine: 'Gecko' };
  if ((m = ua.match(/Edg\/([\d.]+)/))) return { name: 'Edge', version: m[1], engine: 'Blink' };
  if ((m = ua.match(/OPR\/([\d.]+)/))) return { name: 'Opera', version: m[1], engine: 'Blink' };
  if ((m = ua.match(/Chrome\/([\d.]+)/))) return { name: 'Chrome', version: m[1], engine: 'Blink' };
  if ((m = ua.match(/Version\/([\d.]+).*Safari/))) return { name: 'Safari', version: m[1], engine: 'WebKit' };
  return { name: t('val.unknown'), version: '', engine: '' };
}

function parseOs(h) {
  const ua = navigator.userAgent;
  let uaOs = 'Unknown';
  let m;
  if (/Windows NT 10/.test(ua)) uaOs = 'Windows 10';
  else if (/Windows/.test(ua)) uaOs = 'Windows';
  else if ((m = ua.match(/iPhone OS (\d+)_/))) uaOs = `iOS ${m[1]}`;
  else if ((m = ua.match(/Android (\d+)/))) uaOs = `Android ${m[1]}`;
  else if ((m = ua.match(/Mac OS X (\d+)[._](\d+)/))) uaOs = `macOS ${m[1]}.${m[2]}`;
  else if (/CrOS/.test(ua)) uaOs = 'ChromeOS';
  else if (/Linux/.test(ua)) uaOs = 'Linux';

  const out = { name: uaOs, version: '', arch: '', bitness: '', model: '', uaOs, hasHints: !!h?.high, lie: null };
  if (h?.platform) {
    const pv = h.platformVersion || '';
    const major = parseInt(pv, 10);
    if (h.platform === 'Windows') {
      out.name = 'Windows'; out.version = major >= 13 ? '11' : major > 0 ? '10' : '';
      if (out.version === '11' && /Windows NT 10/.test(ua)) out.lie = { ua: 'Windows NT 10.0', real: 'Windows 11' };
    } else if (h.platform === 'macOS') {
      out.name = 'macOS'; out.version = pv.split('.').slice(0, 2).join('.');
      if (major >= 11 && /Mac OS X 10_15/.test(ua)) out.lie = { ua: 'Mac OS X 10.15', real: `macOS ${major}` };
    } else {
      out.name = h.platform; out.version = pv.split('.')[0] || '';
    }
    out.arch = h.architecture || '';
    out.bitness = h.bitness || '';
    out.model = h.model || '';
  }
  return out;
}

function storageSize(quota) {
  if (!quota || quota < 20e9) return null;
  const total = quota / 0.6 / 1e9;
  const sizes = [128, 256, 512, 1000, 2000, 4000, 8000];
  const best = sizes.reduce((a, b) => (Math.abs(b - total) < Math.abs(a - total) ? b : a));
  return best >= 1000 ? `${best / 1000} TB` : `${best} GB`;
}

/* ---------------- collection ---------------- */

/**
 * Runs every probe and calls onSignal(signal) as each one resolves.
 * A signal: { id, group, icon, wide, bits, stable, raw (string|null), noisy, data, log, display() }
 */
export async function collect(onSignal = () => {}) {
  const out = [];
  const add = (sig) => { out.push(sig); onSignal(sig); };
  const na = () => t('scan.na');

  // --- synchronous / fast probes ---
  const h = await timeout(hints(), 800);
  const browser = parseBrowser(h);
  const os = parseOs(h);

  add({
    id: 'browser', group: 'software', icon: 'i-browser', bits: 3.5, stable: true,
    raw: `${browser.name}|${browser.engine}`,
    data: browser, log: `${browser.name} ${browser.version}`,
    display: () => ({ text: `${browser.name} ${browser.version}`, sub: browser.engine }),
  });

  add({
    id: 'os', group: 'software', icon: 'i-layers', bits: 2.5, stable: true,
    raw: `${os.name}|${os.version}|${os.arch}|${os.bitness}`,
    data: os, log: `${os.name} ${os.version} ${os.arch}`.trim(),
    display: () => ({ text: `${os.name} ${os.version}`.trim(), sub: [os.arch && `${os.arch}${os.bitness ? `-${os.bitness}` : ''}`, os.model].filter(Boolean).join(' · ') || `UA: ${os.uaOs}` }),
  });

  const gl = webgl();
  const gpuModel = gl ? cleanGpu(gl.renderer) : '';
  add({
    id: 'gpu', group: 'hardware', icon: 'i-chip', bits: 6.5, stable: true, wide: true,
    raw: gl ? `${gl.vendor}|${gl.renderer}` : null,
    data: { ...(gl || {}), model: gpuModel }, log: gpuModel || na(),
    display: () => (gl ? { text: gpuModel, sub: gl.renderer !== gpuModel ? gl.renderer : gl.vendor } : { text: na() }),
  });

  add({
    id: 'webgl', group: 'software', icon: 'i-cpu', bits: 3, stable: true,
    raw: gl ? `${gl.params.join(',')}|${gl.ext.length}|${gl.prec}` : null,
    data: gl ? { params: gl.params, extCount: gl.ext.length } : null,
    log: gl ? `${gl.ext.length} ext · tex ${gl.params[0]}` : na(),
    display: () => (gl ? { text: `${gl.ext.length} extensions`, sub: `MAX_TEXTURE ${gl.params[0]} · VIEWPORT ${gl.params[2]}` } : { text: na() }),
  });

  const threads = navigator.hardwareConcurrency || 0;
  const mem = navigator.deviceMemory || 0;
  add({
    id: 'cpu', group: 'hardware', icon: 'i-cpu', bits: 3.2, stable: true,
    raw: `${threads}|${mem}`, data: { threads, mem },
    log: `${threads} threads · ${mem ? `${mem >= 8 ? '8+' : mem} GB` : '?'}`,
    display: () => ({ text: t('val.threads', { n: threads || '?' }), sub: mem ? `RAM ${mem >= 8 ? '≥ 8' : mem} GB` : 'RAM ?' }),
  });

  const sc = {
    w: screen.width, h: screen.height, aw: screen.availWidth, ah: screen.availHeight,
    dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100, depth: screen.colorDepth, extended: screen.isExtended === true,
  };
  add({
    id: 'screen', group: 'hardware', icon: 'i-monitor', bits: 4.8, stable: true,
    raw: `${sc.w}x${sc.h}|${sc.aw}x${sc.ah}|${sc.dpr}|${sc.extended}`, data: sc,
    log: `${sc.w}×${sc.h} @${sc.dpr}x`,
    display: () => ({ text: `${sc.w} × ${sc.h} @${sc.dpr}x`, sub: `avail ${sc.aw} × ${sc.ah}${sc.extended ? ` · ${t('val.multi')}` : ''}` }),
  });

  const disp = { hdr: mq('(dynamic-range: high)'), p3: mq('(color-gamut: p3)'), rec2020: mq('(color-gamut: rec2020)'), depth: screen.colorDepth };
  add({
    id: 'display', group: 'hardware', icon: 'i-sun', bits: 1.2, stable: true,
    raw: `${disp.hdr}|${disp.p3}|${disp.rec2020}|${disp.depth}`, data: disp,
    log: `${disp.depth}-bit${disp.hdr ? ' HDR' : ''}${disp.p3 ? ' P3' : ' sRGB'}`,
    display: () => ({ tags: [`${disp.depth}-bit`, disp.hdr ? 'HDR' : 'SDR', disp.rec2020 ? 'Rec.2020' : disp.p3 ? 'Display P3' : 'sRGB'] }),
  });

  const input = {
    touch: navigator.maxTouchPoints || 0,
    pointer: mq('(pointer: fine)') ? 'fine' : mq('(pointer: coarse)') ? 'coarse' : 'none',
    hover: mq('(hover: hover)'),
  };
  add({
    id: 'input', group: 'hardware', icon: 'i-pointer', bits: 1.5, stable: true,
    raw: `${input.touch}|${input.pointer}|${input.hover}`, data: input,
    log: `touch ${input.touch} · ${input.pointer}`,
    display: () => ({ tags: [`touch: ${input.touch}`, `pointer: ${input.pointer}`, `hover: ${input.hover ? t('val.yes') : t('val.no')}`] }),
  });

  // canvas — draw twice to detect randomization
  const c1 = drawCanvas();
  const c2 = drawCanvas();
  const noisy = !!c1 && (c1 !== c2 || !!navigator.brave);
  add({
    id: 'canvas', group: 'software', icon: 'i-image', bits: 8.2, stable: !noisy, wide: true, noisy,
    raw: c1 && !noisy ? c1 : null,
    data: { url: c1, noisy }, log: c1 ? (noisy ? t('sig.random') : `${c1.length} bytes`) : t('scan.blocked'),
    display: () => ({ img: c1, text: noisy ? t('sig.random') : null }),
  });

  const fonts = detectFonts();
  add({
    id: 'fonts', group: 'software', icon: 'i-type', bits: Math.min(10, 1 + fonts.length * 0.3), stable: true, wide: true,
    raw: fonts.join(','), data: { found: fonts, total: FONT_LIST.length },
    log: t('val.fontsN', { n: fonts.length, t: FONT_LIST.length }),
    display: () => ({ tags: fonts.length ? fonts : [t('sig.none')], sub: t('val.fontsN', { n: fonts.length, t: FONT_LIST.length }) }),
  });

  const mathV = [Math.tan(-1e300), Math.sinh(1), Math.acosh(1e300), Math.expm1(1), Math.cbrt(100), Math.log1p(10), Math.atanh(0.5), Math.cos(21 * Math.LN2), Math.exp(10) / 3].join(',');
  add({
    id: 'math', group: 'software', icon: 'i-sigma', bits: 0.8, stable: true,
    raw: mathV, data: { v: mathV }, log: `tan(-1e300) = ${Math.tan(-1e300).toFixed(6)}`,
    display: () => ({ text: `tan(-1e300) = ${Math.tan(-1e300)}`, sub: `cos(21·ln2) = ${Math.cos(21 * Math.LN2)}` }),
  });

  const cod = codecs();
  add({
    id: 'codecs', group: 'software', icon: 'i-film', bits: 1, stable: true,
    raw: cod.join(','), data: { list: cod }, log: cod.join(' '),
    display: () => ({ tags: cod.length ? cod : [t('sig.none')] }),
  });

  const prefs = { dark: mq('(prefers-color-scheme: dark)'), reduced: mq('(prefers-reduced-motion: reduce)'), contrast: mq('(prefers-contrast: more)'), forced: mq('(forced-colors: active)') };
  add({
    id: 'prefs', group: 'software', icon: 'i-moon', bits: 1.5, stable: true,
    raw: `${prefs.dark}|${prefs.reduced}|${prefs.contrast}|${prefs.forced}`, data: prefs,
    log: `${prefs.dark ? 'dark' : 'light'}${prefs.reduced ? ' · reduced-motion' : ''}`,
    display: () => ({ tags: [prefs.dark ? t('val.dark') : t('val.light'), ...(prefs.reduced ? [t('val.reduced')] : []), ...(prefs.contrast ? ['high contrast'] : []), ...(prefs.forced ? ['forced colors'] : [])] }),
  });

  const ro = Intl.DateTimeFormat().resolvedOptions();
  const offMin = -new Date().getTimezoneOffset();
  const off = `${offMin >= 0 ? '+' : '−'}${String(Math.floor(Math.abs(offMin) / 60)).padStart(2, '0')}:${String(Math.abs(offMin) % 60).padStart(2, '0')}`;
  add({
    id: 'timezone', group: 'locale', icon: 'i-clock', bits: 3, stable: true,
    raw: `${ro.timeZone}|${offMin}`, data: { tz: ro.timeZone, off },
    log: `${ro.timeZone} (UTC${off})`,
    display: () => ({ text: ro.timeZone || t('val.unknown'), sub: `UTC${off}` }),
  });

  const langs = [...(navigator.languages || [navigator.language])].filter(Boolean);
  add({
    id: 'languages', group: 'locale', icon: 'i-lang', bits: Math.min(6, 2 + (langs.length - 1) * 1.5), stable: true,
    raw: langs.join(','), data: { list: langs }, log: langs.join(', '),
    display: () => ({ tags: langs }),
  });

  const nf = new Intl.NumberFormat().format(1234567.891);
  const df = new Intl.DateTimeFormat().format(new Date(2026, 11, 31));
  const hc = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle || '';
  add({
    id: 'intl', group: 'locale', icon: 'i-globe', bits: 1, stable: true,
    raw: `${ro.locale}|${nf}|${df}|${ro.calendar}|${ro.numberingSystem}|${hc}`,
    data: { locale: ro.locale }, log: `${ro.locale} · ${nf}`,
    display: () => ({ text: `${nf} · ${df}`, sub: `${ro.locale} · ${ro.calendar} · ${hc}` }),
  });

  const trk = { dnt: navigator.doNotTrack === '1' || window.doNotTrack === '1', gpc: navigator.globalPrivacyControl === true, cookies: navigator.cookieEnabled, pdf: navigator.pdfViewerEnabled === true };
  add({
    id: 'tracking', group: 'privacy', icon: 'i-cookie', bits: 1, stable: true,
    raw: `${trk.dnt}|${trk.gpc}|${trk.cookies}|${trk.pdf}`, data: trk,
    log: `DNT ${trk.dnt ? 1 : 0} · GPC ${trk.gpc ? 1 : 0}`,
    display: () => ({ tags: [`DNT: ${trk.dnt ? t('val.yes') : t('val.no')}`, `GPC: ${trk.gpc ? t('val.yes') : t('val.no')}`, `cookies: ${trk.cookies ? t('val.yes') : t('val.no')}`, `PDF viewer: ${trk.pdf ? t('val.yes') : t('val.no')}`] }),
  });

  // --- asynchronous probes, in parallel ---
  const tasks = [
    timeout(audio(), 1500).then((v) => add({
      id: 'audio', group: 'software', icon: 'i-wave', bits: 4, stable: !!v && !navigator.brave, noisy: !!navigator.brave,
      raw: v && !navigator.brave ? v : null, data: { v }, log: v ? v.slice(0, 18) : na(),
      display: () => ({ text: v ? v.slice(0, 20) : na(), sub: 'OfflineAudioContext · DynamicsCompressor' }),
    })),

    timeout(voices(), 1200).then((list) => {
      const vs = (list || []).map((v) => ({ name: v.name, lang: v.lang, local: v.localService }));
      const local = vs.filter((v) => v.local);
      add({
        id: 'voices', group: 'software', icon: 'i-voice', bits: Math.min(6, vs.length ? 1 + local.length * 0.5 : 0), stable: true,
        raw: vs.length ? vs.map((v) => `${v.name}:${v.lang}`).join(',') : null,
        data: { list: vs }, log: vs.length ? `${vs.length} voices` : na(),
        display: () => (vs.length ? { tags: vs.slice(0, 10).map((v) => v.name.replace(/^(Microsoft|Google)\s+/, '')), sub: `${vs.length} voices · ${local.length} local` } : { text: na() }),
      });
    }),

    timeout(keyboard(), 700).then((kb) => add({
      id: 'keyboard', group: 'locale', icon: 'i-keyboard', bits: kb ? 1.5 : 0, stable: true,
      raw: kb ? `${kb.code}|${kb.sample}` : null, data: kb, log: kb ? kb.code.toUpperCase() : na(),
      display: () => (kb ? { text: kb.code.toUpperCase(), sub: `Q W Y Z ; ' [ \` → ${kb.sample}` } : { text: na() }),
    })),

    timeout(navigator.getBattery?.(), 800).then((b) => {
      const bat = b ? { level: Math.round(b.level * 100), charging: b.charging } : null;
      add({
        id: 'battery', group: 'hardware', icon: 'i-battery', bits: 0.8, stable: false,
        raw: bat ? `${bat.level}|${bat.charging}` : null, data: bat,
        log: bat ? `${bat.level}% ${bat.charging ? '+' : '-'}` : t('scan.blocked'),
        display: () => (bat ? { text: `${bat.level}%`, sub: bat.charging ? t('val.charging') : t('val.discharging') } : { text: t('scan.blocked') }),
      });
    }),

    timeout(navigator.storage?.estimate?.(), 800).then((est) => {
      const q = est?.quota || 0;
      add({
        id: 'storage', group: 'software', icon: 'i-disk', bits: q ? 2.5 : 0, stable: false,
        raw: q ? String(Math.round(q / 1e9)) : null, data: { quota: q, size: storageSize(q) },
        log: q ? `${(q / 1e9).toFixed(1)} GB quota` : na(),
        display: () => (q ? { text: `${(q / 1e9).toFixed(1)} GB`, sub: storageSize(q) ? `≈ ${storageSize(q)} disk` : 'quota' } : { text: na() }),
      });
    }),

    timeout(webrtc(), 1500).then((ips) => {
      const list = ips || [];
      const real = list.filter((a) => /^(\d{1,3}\.){3}\d{1,3}$/.test(a) || (/:/.test(a) && !/\.local$/.test(a)));
      const mdns = list.some((a) => /\.local$/.test(a));
      const conn = navigator.connection ? { type: navigator.connection.effectiveType, down: navigator.connection.downlink, rtt: navigator.connection.rtt } : null;
      add({
        id: 'webrtc', group: 'privacy', icon: 'i-net', bits: real.length ? 2 : 1, stable: false,
        raw: ips === null ? null : `${real.join(',')}|${mdns}`, data: { ips: real, mdns, conn, available: ips !== null },
        log: real.length ? real[0] : mdns ? 'mDNS' : ips === null ? t('scan.blocked') : t('val.noIp'),
        display: () => (ips === null ? { text: t('scan.blocked') }
          : { text: real.length ? real.join(' · ') : mdns ? t('val.mdns') : t('val.noIp'), sub: conn ? `${conn.type} · ${conn.down} Mbps · ${conn.rtt} ms` : '' }),
      });
    }),

    adblock().then((on) => add({
      id: 'adblock', group: 'privacy', icon: 'i-ban', bits: 1, stable: false,
      raw: String(on), data: { on }, log: on ? t('val.detected') : t('val.notDetected'),
      display: () => ({ text: on ? t('val.detected') : t('val.notDetected') }),
    })),
  ];

  await Promise.all(tasks);
  return out;
}
