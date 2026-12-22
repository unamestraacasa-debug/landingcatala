/* «El meu 2027 — by AprènCat». Pàgina estàtica: totes les dades passen per funcions de Supabase
   (wish_*), que són les que protegeixen els missatges fins al desbloqueig. */
(() => {
'use strict';

// ── Configuració ────────────────────────────────────────────────────────────────────────
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API = LOCAL ? `http://${location.hostname}:8789` : 'https://notbhjukenkbafdwuvqn.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vdGJoanVrZW5rYmFmZHd1dnFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4MTY1MzQsImV4cCI6MjA5ODM5MjUzNH0.KK4tVdbXoP86Zuf0GBXfTPE26qp4FgiLs-uu5UoWVCI';
const CAMPAIGN = 'el-meu-2027';
const FALLBACK_UNLOCK = Date.parse('2026-12-31T23:00:00Z'); // 1/1/2027 00:00 a Andorra
const BASE = window.WISH_BASE || `${location.origin}/2027/`;
const CTA = {
  test: 'https://aprencat.com/test-de-nivell/?utm_source=el-meu-2027&utm_medium=web&utm_campaign=cap-dany-2027',
  app: 'https://aprencat.com/app/?utm_source=el-meu-2027&utm_medium=web&utm_campaign=cap-dany-2027'
};
const DESIGNS = {
  nit: ['#040B24', '#0B2D6B', '#1C4290'],
  aurora: ['#020A1C', '#0A2A5E', '#14417F'],
  cim: ['#061433', '#13306B', '#3D61A8'],
  neu: ['#0D2250', '#2C4F95', '#6F8FCF'],
  alba: ['#0B1C47', '#4A3E85', '#E9876A']
};
const COLORS = ['#F6C86B', '#FFFFFF', '#F28B6B', '#A7B6E8', '#7FE3C4', '#F7A8D8'];
// Estrelles de puntes fines amb els costats corbats cap endins (cap cercle ni lluna).
// Cada forma: llista de raigs [angle en graus, llargada relativa] i gruix del centre (k).
const RAYS8 = (diag, hor = 1) => [[-90, 1], [-45, diag], [0, hor], [45, diag], [90, 1], [135, diag], [180, hor], [225, diag]];
const X4 = [[-135, 1], [-45, 1], [45, 1], [135, 1]];
// v: radi de la vall entre raigs (gruix del centre) · c: com de corbats cap endins són els costats.
const SPARKLES = {
  brillant: { rays: RAYS8(.82), v: .09, c: .12 },
  fina: { rays: RAYS8(.46), v: .07, c: .1 },
  rosa: { rays: RAYS8(.58), v: .15, c: .14 },
  creu: { rays: X4, v: .2, c: .22 },
  estel8: { rays: RAYS8(.86), v: .13, c: .12 },
  espurna: { rays: X4, smooth: .12 },
  guspira: { rays: [[-90, 1], [-54, .6], [-18, .95], [18, .55], [54, .9], [90, .62], [126, .92], [162, .58], [198, .97], [234, .6]], v: .13, c: .12 },
  estel: { rays: [[-90, 1], [0, .72], [90, 1], [180, .72]], v: .1, c: .32 },
  compas: { rays: RAYS8(.44, .84), v: .17, c: .16 }
};
const SPARKLE_LIST = Object.keys(SPARKLES);
// Formes que es poden triar com a estrella principal.
const SHAPES = ['brillant', 'estel', 'rosa', 'espurna', 'guspira'];
function sparklePath(ctx, kind, r) {
  const sp = SPARKLES[kind] || SPARKLES.brillant, n = sp.rays.length, rad = d => d * Math.PI / 180;
  const pt = (ang, len) => [Math.cos(rad(ang)) * r * len, Math.sin(rad(ang)) * r * len];
  // Corba de A a B enfonsada cap al centre (c = 0, recta).
  const seg = (A, B) => { const m = [(A[0] + B[0]) / 2 * (1 - sp.c), (A[1] + B[1]) / 2 * (1 - sp.c)]; ctx.quadraticCurveTo(m[0], m[1], B[0], B[1]); };
  ctx.beginPath();
  sp.rays.forEach(([ang, len], i) => {
    const [ang2, len2] = sp.rays[(i + 1) % n];
    const mid = (ang + (i + 1 === n ? ang2 + 360 : ang2)) / 2;
    const tip = pt(ang, len), valley = pt(mid, sp.v || 0), next = pt(ang2, len2);
    if (i === 0) ctx.moveTo(tip[0], tip[1]);
    if (sp.smooth) { const k = pt(mid, sp.smooth); ctx.quadraticCurveTo(k[0], k[1], next[0], next[1]); } // costats corbats d'una punta a l'altra
    else { seg(tip, valley); seg(valley, next); }
  });
  ctx.closePath();
}
// Estrella amb llum suau: forma de color i centre clar.
function drawSparkle(ctx, kind, r, color, glow = 1) {
  ctx.save();
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = r * .9 * glow; }
  ctx.fillStyle = color; sparklePath(ctx, kind, r); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#FFFBEF'; sparklePath(ctx, kind, r * .5); ctx.fill();
  ctx.restore();
}
function drawShape(ctx, kind, r, tint) { drawSparkle(ctx, SPARKLES[kind] ? kind : 'brillant', r * 1.5, tint, 1.4); }

// ── Estat ───────────────────────────────────────────────────────────────────────────────
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegació privada */ } }
};
const T = window.WISH_I18N;
const params = new URLSearchParams(location.search);
let lang = params.get('lang') || store.get('w27lang', 'ca');
if (!T[lang]) lang = 'ca';
const browserLang = (navigator.language || 'ca').slice(0, 2).toLowerCase();
const aiLang = lang !== 'ca' ? lang : (T[browserLang] ? browserLang : 'es');
const client = store.get('w27c', null) || (() => {
  const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^A-Za-z0-9-]/g, '');
  store.set('w27c', id); return id;
})();
const country = (() => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const map = { 'Europe/Andorra': 'AD', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Europe/Paris': 'FR', 'Europe/Lisbon': 'PT', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT' };
  if (map[tz]) return map[tz];
  const r = (navigator.language || '').split('-')[1];
  return r && /^[A-Z]{2}$/.test(r.toUpperCase()) ? r.toUpperCase() : null;
})();
let serverOffset = 0;
let unlockAt = FALLBACK_UNLOCK;
const state = { sky: null, publicId: params.get('c'), token: null, design: 'nit', color: COLORS[0], star: 'brillant', wishColor: COLORS[0], spot: null, openedAt: Date.now(), usedAi: false, revealed: false };
const hashToken = new URLSearchParams(location.hash.slice(1)).get('k');
if (hashToken) state.token = hashToken;
if (!state.token && state.publicId) {
  const own = store.get('w27own', []).find(o => o.id === state.publicId);
  if (own) state.token = own.token;
}

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const t = (k, vars = {}) => {
  let v = k.split('.').reduce((o, p) => o && o[p], T[lang]) ?? k.split('.').reduce((o, p) => o && o[p], T.ca) ?? k;
  // Català: «de» s'apostrofa davant de vocal o h muda (el 2027 d'Irene, de part d'Àlex).
  if (lang === 'ca' && vars.name && /^h?[aeiouàèéíòóúAEIOUÀÈÉÍÒÓÚ]/i.test(vars.name)) v = v.replace(/\b([Dd])e \{name\}/g, '$1’{name}');
  for (const [a, b] of Object.entries(vars)) v = v.replaceAll(`{${a}}`, b);
  return v;
};

// ── Servidor ────────────────────────────────────────────────────────────────────────────
async function rpc(fn, args) {
  let r;
  try {
    r = await fetch(`${API}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args)
    });
  } catch { throw new Error('xarxa'); }
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    const msg = (data && (data.message || data.error)) || '';
    const code = Object.keys(T.ca.errors).find(k => msg.includes(k)) || 'no_permes';
    throw new Error(code);
  }
  return data;
}
function track(event, extra = {}) {
  rpc('wish_track', { p_campaign: CAMPAIGN, p_event: event, p_public_id: extra.id || state.publicId || null, p_lang: lang, p_country: country, p_channel: extra.channel || null, p_client: client }).catch(() => {});
}
const errText = e => t(`errors.${e.message}`) || t('errors.no_permes');

// ── Cel animat ──────────────────────────────────────────────────────────────────────────
const sky = (() => {
  const cv = $('#sky'), cx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1, bg = [], wishes = [], parts = [], snow = [], design = 'nit', tint = COLORS[0], main = 'brillant';
  let marker = null, onTap = null, demo = false, glowAll = 1, lightIdx = Infinity;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W * H / 5200);
    bg = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H * .8, r: Math.random() * 1.2 + .25, p: Math.random() * 6.3, s: .5 + Math.random() * 1.5, gold: Math.random() < .12, sp: Math.random() < .04 ? SPARKLE_LIST[Math.floor(Math.random() * SPARKLE_LIST.length)] : null }));
    snow = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .6, v: .3 + Math.random() * .7, d: Math.random() * 6 }));
  }
  // Zona del cel on viuen les estrelles dels desitjos (a sobre de les muntanyes).
  const area = () => ({ x0: W * .06, x1: W * .94, y0: H * .1, y1: H * .62 });
  const pos = s => { const a = area(); return { x: a.x0 + s.x * (a.x1 - a.x0), y: a.y0 + s.y * (a.y1 - a.y0) }; };
  function drawStar(x, y, r, color, alpha, i = 0) {
    cx.save(); cx.globalAlpha = alpha; cx.translate(x, y);
    drawSparkle(cx, SPARKLE_LIST[i % SPARKLE_LIST.length], r * 2.6, color, 1);
    cx.restore();
  }
  function drawMain(time) {
    const x = W / 2, y = H * .13, r = Math.min(W, 520) * .055, pulse = reduce ? 1 : 1 + Math.sin(time / 900) * .06;
    cx.save(); cx.translate(x, y); cx.scale(pulse, pulse);
    drawShape(cx, main, r, tint);
    cx.restore();
  }
  function drawAurora(time) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      cx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y = H * (.22 + k * .07) + Math.sin(x / 140 + time / 2600 + k) * 26 + Math.sin(x / 61 + time / 1700) * 9;
        x ? cx.lineTo(x, y) : cx.moveTo(x, y);
      }
      cx.lineTo(W, H * .65); cx.lineTo(0, H * .65); cx.closePath();
      const g = cx.createLinearGradient(0, H * .15, 0, H * .6);
      g.addColorStop(0, ['#7FE3C42A', '#5EC8E01C', '#9C8CF21C'][k]); g.addColorStop(1, '#00000000');
      cx.fillStyle = g; cx.fill();
    }
    cx.restore();
  }
  function frame(time) {
    const c = DESIGNS[design] || DESIGNS.nit;
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(.55, c[1]); g.addColorStop(1, c[2]);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (design === 'aurora') drawAurora(time);
    for (const s of bg) {
      const a = reduce ? .7 : .35 + .65 * (.5 + .5 * Math.sin(time / 1000 * s.s + s.p));
      cx.globalAlpha = a; cx.fillStyle = s.gold ? '#F6C86B' : '#fff';
      if (s.sp) { cx.save(); cx.translate(s.x, s.y); sparklePath(cx, s.sp, 2.5 + s.r * 1.6); cx.fill(); cx.restore(); }
      else { cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1;
    if (design === 'neu' && !reduce) {
      cx.fillStyle = 'rgba(255,255,255,.8)';
      for (const f of snow) { f.y += f.v; f.x += Math.sin(time / 1200 + f.d) * .3; if (f.y > H) { f.y = -5; f.x = Math.random() * W; } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); }
    }
    drawMain(time);
    wishes.forEach((s, i) => {
      const p = pos(s), lit = i < lightIdx;
      const tw = reduce ? 1 : .8 + .2 * Math.sin(time / 700 + i * 1.7);
      drawStar(p.x, p.y, lit && glowAll > 1 ? 6.6 : 5.6, s.color || tint, (lit ? 1 : .35) * tw, i);
    });
    if (marker) {
      const p = pos(marker), r = 10 + (reduce ? 0 : Math.sin(time / 300) * 3);
      cx.strokeStyle = state.wishColor; cx.lineWidth = 2; cx.beginPath(); cx.arc(p.x, p.y, r + 8, 0, 7); cx.stroke();
      drawStar(p.x, p.y, 4, state.wishColor, 1);
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.vx *= .985; q.vy = q.vy * .985 + .045; q.x += q.vx; q.y += q.vy; q.l -= q.d;
      if (q.l <= 0) { parts.splice(i, 1); continue; }
      cx.globalAlpha = Math.max(q.l, 0); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill();
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  function burst(x, y, colors) {
    const n = reduce ? 0 : 70;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = 1.5 + Math.random() * 4.5;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.2 + Math.random() * 1.8, l: 1, d: .008 + Math.random() * .012, c: colors[i % colors.length] });
    }
  }
  function fireworks(times = 6) {
    for (let k = 0; k < times; k++) setTimeout(() => burst(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .35), ['#F6C86B', '#FFFFFF', '#F28B6B', '#A7B6E8', '#7FE3C4']), k * 380);
  }
  cv.addEventListener('click', e => {
    const a = area();
    const nx = (e.clientX - a.x0) / (a.x1 - a.x0), ny = (e.clientY - a.y0) / (a.y1 - a.y0);
    if (onTap === 'place') {
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
      marker = { x: nx, y: ny }; state.spot = marker; burst(e.clientX, e.clientY, [state.wishColor, '#fff']);
      return;
    }
    if (typeof onTap === 'function') {
      let best = -1, bd = 26 * 26;
      wishes.forEach((s, i) => { const p = pos(s), d = (p.x - e.clientX) ** 2 + (p.y - e.clientY) ** 2; if (d < bd) { bd = d; best = i; } });
      if (best >= 0) onTap(wishes[best], best);
    }
  });
  addEventListener('resize', resize);
  resize(); requestAnimationFrame(frame);
  return {
    look(d, c, m) { design = d; tint = c; main = m; document.body.className = document.body.className.replace(/\bd-\w+/g, '') + ` d-${d}`; },
    setWishes(list) { wishes = list.slice(); },
    addWish(s) { wishes.push(s); const p = pos(s); burst(p.x, p.y, [s.color, '#fff', '#F6C86B']); },
    setTap(fn) { onTap = fn; },
    setMarker(m) { marker = m; },
    fireworks,
    reveal(onDone) {
      glowAll = 2; lightIdx = 0; fireworks(8);
      const step = () => { lightIdx++; if (lightIdx < wishes.length) setTimeout(step, Math.max(90, 900 / Math.max(wishes.length, 1))); else onDone && onDone(); };
      setTimeout(step, 700);
    },
    dim() { lightIdx = 0; },
    full() { lightIdx = Infinity; },
    demoStars() {
      wishes = [{ x: .14, y: .5, color: '#F6C86B' }, { x: .3, y: .2, color: '#F28B6B' }, { x: .52, y: .58, color: '#FFFFFF' }, { x: .7, y: .28, color: '#7FE3C4' }, { x: .86, y: .55, color: '#A7B6E8' }, { x: .42, y: .38, color: '#F7A8D8' }];
    },
    area, pos
  };
})();

// ── Interfície ──────────────────────────────────────────────────────────────────────────
function applyTexts() {
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $$('[data-cta]').forEach(el => { el.href = CTA[el.dataset.cta]; });
  const sel = $('#lang');
  if (!sel.options.length) for (const k of Object.keys(T)) sel.add(new Option(T[k].langName, k));
  sel.value = lang;
  renderChoices();
  if (state.sky) renderSkyTexts();
}
function show(view) {
  $$('.view').forEach(v => { v.hidden = v.id !== `v-${view}`; });
  [...document.body.classList].forEach(c => { if (c.startsWith('v-') || c === 'reading') document.body.classList.remove(c); });
  document.body.classList.add(`v-${view}`);
  scrollTo({ top: 0 });
}
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast.tm); toast.tm = setTimeout(() => { el.hidden = true; }, 2400);
}
function openModal(id) { const m = $(id); m.hidden = false; m.querySelector('button, a')?.focus(); }
$$('.modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; });
});
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal').forEach(m => { m.hidden = true; }); });
$('#lang').addEventListener('change', e => { lang = e.target.value; store.set('w27lang', lang); applyTexts(); startClock(); });
$$('[data-cta]').forEach(el => el.addEventListener('click', () => track(el.dataset.cta === 'app' ? 'cta_app' : 'cta_test')));

function fmtCount(ms) {
  if (ms <= 0) return '';
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return `${d ? `<b>${d}</b> ${t('d')} ` : ''}<b>${p(h)}</b>${t('h')} <b>${p(m)}</b>${t('m')} <b>${p(sec)}</b>${t('s')}`;
}
function startClock() {
  clearInterval(startClock.tm);
  const tick = () => {
    const left = unlockAt - (Date.now() + serverOffset);
    for (const id of ['#home-clock', '#owner-clock']) { const el = $(id); if (el) el.innerHTML = left > 0 ? fmtCount(left) : t('opened'); }
    if (left <= 0 && state.sky && state.token && !state.sky.unlocked) { clearInterval(startClock.tm); loadOwner(); }
  };
  tick(); startClock.tm = setInterval(tick, 1000);
}

function renderChoices() {
  const dc = $('#design-choices');
  dc.innerHTML = Object.keys(DESIGNS).map(k => `<label class="choice"><input type="radio" name="design" value="${k}" ${k === state.design ? 'checked' : ''}>
    <span class="thumb" style="background:linear-gradient(180deg,${DESIGNS[k].join(',')})"></span>${t(`designs.${k}`)}</label>`).join('');
  const sw = (name, sel) => COLORS.map(c => `<label class="swatch"><input type="radio" name="${name}" value="${c}" ${c === sel ? 'checked' : ''} aria-label="${c}"><span style="background:${c};color:${c}"></span></label>`).join('');
  $('#color-choices').innerHTML = sw('color', state.color);
  $('#wish-colors').innerHTML = sw('wcolor', state.wishColor);
  $('#star-choices').innerHTML = SHAPES.map(k => `<label class="choice"><input type="radio" name="star" value="${k}" ${k === state.star ? 'checked' : ''}>
    <span class="thumb" aria-hidden="true"><canvas width="96" height="96" data-shape="${k}"></canvas></span>${t(`stars.${k}`)}</label>`).join('');
  $$('#star-choices canvas').forEach(c => { const x = c.getContext('2d'); x.translate(48, 50); drawShape(x, c.dataset.shape, 20, state.color); });
}

// ── Portada ─────────────────────────────────────────────────────────────────────────────
function home() {
  show('home'); sky.look('nit', COLORS[0], 'brillant'); sky.demoStars(); sky.full();
  sky.setTap(() => openModal('#m-demo'));
  const own = store.get('w27own', []);
  const link = $('#my-sky-link');
  if (own.length) { link.hidden = false; link.href = `${BASE}?c=${own[0].id}#k=${own[0].token}`; }
  track('visit');
}
$$('[data-go="create"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); createView(); }));

// ── Crear ───────────────────────────────────────────────────────────────────────────────
function createView() {
  show('create'); history.replaceState(null, '', `${BASE}#crear`);
  sky.setWishes([]); sky.setTap(null); sky.look(state.design, state.color, state.star);
  $('#create-form [name=name]').focus({ preventScroll: true });
}
$('#create-form').addEventListener('change', e => {
  if (e.target.name === 'design') state.design = e.target.value;
  if (e.target.name === 'color') { state.color = e.target.value; $$('#star-choices canvas').forEach(c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 96, 96); x.translate(48, 50); drawShape(x, c.dataset.shape, 20, state.color); }); }
  if (e.target.name === 'star') state.star = e.target.value;
  sky.look(state.design, state.color, state.star);
});
$('#create-form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]'), err = f.querySelector('.error');
  const name = f.name.value.trim();
  err.hidden = true;
  if (!name) { err.textContent = t('errors.nom_buit'); err.hidden = false; f.name.focus(); return; }
  btn.disabled = true; btn.textContent = t('creating');
  try {
    const r = await rpc('wish_create_sky', { p_campaign: CAMPAIGN, p_name: name, p_design: state.design, p_color: state.color, p_star: state.star, p_lang: lang, p_country: country, p_client: client, p_trap: f.website.value });
    const own = store.get('w27own', []).filter(o => o.id !== r.public_id);
    own.unshift({ id: r.public_id, token: r.owner_token, name }); store.set('w27own', own.slice(0, 5));
    state.publicId = r.public_id; state.token = r.owner_token;
    history.replaceState(null, '', `${BASE}?c=${r.public_id}#k=${r.owner_token}`);
    sky.fireworks(4);
    await loadOwner(true);
  } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
  btn.disabled = false; btn.textContent = t('createBtn');
});

// ── Propietària ─────────────────────────────────────────────────────────────────────────
const skyUrl = () => `${BASE}?c=${state.publicId}`;
const privateUrl = () => `${BASE}?c=${state.publicId}#k=${state.token}`;
function countText(n) { return n === 0 ? t('starsZero') : n === 1 ? t('starsOne') : t('starsCount', { n }); }
function renderSkyTexts() {
  const s = state.sky;
  $('#owner-title').textContent = t('skyOf', { name: s.name });
  $('#owner-count').textContent = countText(s.count);
  $('#visitor-title').textContent = t('visitorTitle', { name: s.name });
  $('#visitor-count').textContent = countText(s.count);
}
function syncTime(s) {
  if (s.now) serverOffset = Date.parse(s.now) - Date.now();
  if (s.unlock_at) unlockAt = Date.parse(s.unlock_at);
}
async function loadOwner(justCreated = false) {
  let s;
  try { s = await rpc('wish_owner_sky', { p_public_id: state.publicId, p_token: state.token }); }
  catch (e) { if (e.message === 'acces_denegat') { state.token = null; return visitor(); } return notFound(); }
  state.sky = s; syncTime(s); show('owner'); renderSkyTexts();
  sky.look(s.design, s.color, s.main_star); sky.setWishes(s.stars); sky.setTap(null);
  $('#owner-ready').hidden = !justCreated;
  $('#owner-count-box').hidden = s.unlocked;
  $('#owner-open').hidden = !s.unlocked;
  $('#keep-sending').hidden = !s.unlocked;
  setupShare();
  if (s.unlocked) {
    sky.dim();
    if (state.revealed) { sky.full(); enableReading(); }
  }
  startClock();
}
function enableReading() {
  $('#tap-hint').hidden = false; $('#open-wishes').hidden = true; $('#music-btn').hidden = false;
  document.body.classList.add('reading');
  sky.setTap(w => showWish(w));
}
$('#open-wishes').addEventListener('click', () => {
  state.revealed = true; track('unlock_view');
  sky.reveal(); enableReading();
});
let currentWish = null;
function showWish(w) {
  currentWish = w;
  $('#wish-from').textContent = w.author ? t('from', { name: w.author }) : t('fromAnon');
  $('#wish-msg').textContent = w.message;
  $('#wish-report').textContent = t('report'); $('#wish-report').disabled = false;
  openModal('#m-wish');
}
$('#wish-report').addEventListener('click', async () => {
  if (!currentWish) return;
  try {
    await rpc('wish_owner_report', { p_public_id: state.publicId, p_token: state.token, p_star_id: currentWish.id, p_reason: null });
    $('#wish-report').textContent = t('reported'); $('#wish-report').disabled = true;
    state.sky.stars = state.sky.stars.filter(s => s.id !== currentWish.id); sky.setWishes(state.sky.stars); sky.full();
  } catch (e) { toast(errText(e)); }
});
$('#wish-save').addEventListener('click', async () => {
  const blob = await wishImage(currentWish);
  downloadBlob(blob, 'desig-2027.png');
});
$('#wish-share').addEventListener('click', async () => {
  const blob = await wishImage(currentWish);
  const file = new File([blob], 'desig-2027.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: `✨ ${BASE}` }).catch(() => {});
  else downloadBlob(blob, 'desig-2027.png');
});

function setupShare() {
  const text = `${t('shareText')} ${skyUrl()}`;
  $('#sh-wa').href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  $('#sh-tg').href = `https://t.me/share/url?url=${encodeURIComponent(skyUrl())}&text=${encodeURIComponent(t('shareText'))}`;
  $('#sh-native').hidden = !navigator.share;
}
$('#sh-wa').addEventListener('click', () => track('share', { channel: 'whatsapp' }));
$('#sh-tg').addEventListener('click', () => track('share', { channel: 'telegram' }));
$('#sh-copy').addEventListener('click', async () => { await copy(`${t('shareText')} ${skyUrl()}`); toast(t('copied')); track('copy'); });
$('#copy-private').addEventListener('click', async () => { await copy(privateUrl()); toast(t('copied')); });
$('#sh-native').addEventListener('click', () => { navigator.share({ title: t('title'), text: t('shareText'), url: skyUrl() }).then(() => track('share', { channel: 'native' })).catch(() => {}); });
$('#sh-qr').addEventListener('click', () => {
  drawQr($('#qr-canvas'), skyUrl(), 300); $('#qr-url').textContent = skyUrl().replace(/^https?:\/\//, '');
  openModal('#m-qr'); track('qr');
});
$('#sh-story').addEventListener('click', async () => {
  const blob = await storyImage();
  const url = URL.createObjectURL(blob);
  $('#story-img').src = url; $('#story-dl').href = url;
  const file = new File([blob], 'el-meu-2027.png', { type: 'image/png' });
  const canFiles = navigator.canShare && navigator.canShare({ files: [file] });
  $('#story-share').hidden = !canFiles;
  $('#story-share').onclick = () => navigator.share({ files: [file], text: `${t('shareText')} ${skyUrl()}` }).catch(() => {});
  openModal('#m-story'); track('share_image');
});
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function drawQr(canvas, text, size) {
  const ctx = canvas.getContext('2d');
  if (!window.qrcode) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); return; }
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), cell = size / n;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = '#0B2D6B';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(Math.floor(c * cell), Math.floor(r * cell), Math.ceil(cell), Math.ceil(cell));
}

// ── Imatges (stories i desig) ───────────────────────────────────────────────────────────
function paintSky(ctx, w, h, s) {
  const c = DESIGNS[s.design] || DESIGNS.nit;
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c[0]); g.addColorStop(.55, c[1]); g.addColorStop(1, c[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { ctx.globalAlpha = .3 + rnd() * .7; ctx.fillStyle = rnd() < .15 ? '#F6C86B' : '#fff'; ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h * .75, rnd() * 2.2 + .5, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // Muntanyes
  const peaks = [[.62, '#0A1F4E', [0, .76, .1, .68, .2, .73, .32, .62, .44, .71, .55, .64, .68, .74, .8, .6, .92, .7, 1, .66]], [.0, '#040C24', [0, .86, .2, .82, .42, .86, .64, .81, .86, .86, 1, .84]]];
  for (const [, col, p] of peaks) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h);
    for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i] * w, p[i + 1] * h);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  }
  // Estrelles dels desitjos
  (s.stars || []).forEach((st, i) => {
    ctx.save(); ctx.translate(w * (.06 + st.x * .88), h * (.1 + st.y * .5));
    drawSparkle(ctx, SPARKLE_LIST[i % SPARKLE_LIST.length], w * .022, st.color, 1);
    ctx.restore();
  });
}
function loadFonts() {
  return Promise.all(['italic 400 80px "Instrument Serif"', '600 40px Sora', '700 40px Sora'].map(f => document.fonts.load(f).catch(() => {}))).then(() => document.fonts.ready);
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(/\s+/); let line = '', lines = [];
  for (const w of words) { const test = line ? `${line} ${w}` : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return lines.length * lh;
}
async function storyImage() {
  await loadFonts();
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), s = state.sky;
  paintSky(ctx, W, H, s);
  ctx.textAlign = 'center'; ctx.fillStyle = '#F6C86B'; ctx.font = 'italic 400 230px "Instrument Serif", Georgia, serif';
  ctx.fillText('2027', W / 2, 330);
  ctx.fillStyle = '#fff'; ctx.font = 'italic 400 96px "Instrument Serif", Georgia, serif';
  wrap(ctx, t('skyOf', { name: s.name }), W / 2, 450, 900, 86);
  // Estrella principal al centre
  const sx = W / 2, sy = 790, glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 260);
  glow.addColorStop(0, (s.color || '#F6C86B') + 'aa'); glow.addColorStop(1, (s.color || '#F6C86B') + '00');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 260, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(sx, sy); drawShape(ctx, s.main_star, 78, s.color || '#F6C86B'); ctx.restore();
  ctx.font = '600 44px Sora, system-ui, sans-serif'; ctx.fillStyle = '#F4F7FF';
  wrap(ctx, t('shareText'), W / 2, 1120, 880, 60);
  // QR i adreça
  const qr = document.createElement('canvas'); qr.width = qr.height = 260; drawQr(qr, skyUrl(), 260);
  ctx.fillStyle = '#fff'; roundRect(ctx, W / 2 - 160, 1360, 320, 320, 28); ctx.fill();
  ctx.drawImage(qr, W / 2 - 130, 1390);
  ctx.fillStyle = '#F6C86B'; ctx.font = '700 40px Sora, system-ui, sans-serif'; ctx.fillText('aprencat.com/2027', W / 2, 1760);
  ctx.fillStyle = 'rgba(244,247,255,.7)'; ctx.font = '600 30px Sora, system-ui, sans-serif'; ctx.fillText('by AprènCat', W / 2, 1810);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function wishImage(w) {
  await loadFonts();
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  paintSky(ctx, W, H, { ...state.sky, stars: [] });
  ctx.fillStyle = 'rgba(9,26,66,.78)'; roundRect(ctx, 80, 220, W - 160, 820, 48); ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#F6C86B'; ctx.font = 'italic 400 96px "Instrument Serif", Georgia, serif'; ctx.fillText('2027', W / 2, 345);
  for (const dx of [-150, 150]) { ctx.save(); ctx.translate(W / 2 + dx, 312); drawShape(ctx, 'estel', 18, '#F6C86B'); ctx.restore(); }
  ctx.fillStyle = '#fff'; ctx.font = 'italic 400 64px "Instrument Serif", Georgia, serif';
  wrap(ctx, w.message, W / 2, 470, W - 280, 76);
  ctx.fillStyle = '#A7B6E8'; ctx.font = '600 38px Sora, system-ui, sans-serif';
  ctx.fillText(w.author ? t('from', { name: w.author }) : t('fromAnon'), W / 2, 990);
  ctx.fillStyle = '#F6C86B'; ctx.font = '700 36px Sora, system-ui, sans-serif'; ctx.fillText('aprencat.com/2027', W / 2, 1270);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ── Visitant ────────────────────────────────────────────────────────────────────────────
async function visitor() {
  let s;
  try { s = await rpc('wish_get_sky', { p_public_id: state.publicId }); } catch { return notFound(); }
  if (!s) return notFound();
  state.sky = s; syncTime(s); show('visitor'); renderSkyTexts();
  sky.look(s.design, s.color, s.main_star); sky.setWishes(s.stars); sky.setTap(null); sky.full();
  track('visit_sky');
}
$('#leave-star').addEventListener('click', writeView);
function writeView() {
  show('write'); state.openedAt = Date.now(); state.usedAi = false;
  const a = { x: .15 + Math.random() * .7, y: .1 + Math.random() * .6 };
  state.spot = a; sky.setMarker(a); sky.setTap('place');
}
$('#wish-form').addEventListener('change', e => { if (e.target.name === 'wcolor') state.wishColor = e.target.value; });
$('#wish-form [name=message]').addEventListener('input', e => { $('#msg-count').textContent = `${e.target.value.length}/500`; });
$('#wish-form [name=anon]').addEventListener('change', e => { const a = $('#wish-form [name=author]'); a.disabled = e.target.checked; });
$('#wish-form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]'), err = f.querySelector('.error');
  const message = f.message.value.trim();
  err.hidden = true;
  if (message.length < 2) { err.textContent = t('errors.missatge_buit'); err.hidden = false; f.message.focus(); return; }
  btn.disabled = true; btn.textContent = t('sending');
  try {
    const spot = state.spot || { x: .5, y: .4 };
    const r = await rpc('wish_add_star', {
      p_public_id: state.publicId, p_author: f.anon.checked ? null : (f.author.value.trim() || null), p_message: message,
      p_color: state.wishColor, p_x: spot.x, p_y: spot.y, p_lang: lang, p_client: client, p_used_ai: state.usedAi,
      p_elapsed_ms: Date.now() - state.openedAt, p_trap: f.website.value
    });
    sky.setMarker(null); sky.setTap(null);
    state.sky.stars.push({ x: spot.x, y: spot.y, color: state.wishColor }); state.sky.count = r.count;
    sky.addWish({ x: spot.x, y: spot.y, color: state.wishColor }); sky.fireworks(7);
    f.reset(); $('#msg-count').textContent = '0/500'; $('#ai-out').innerHTML = '';
    show('sent');
  } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
  btn.disabled = false; btn.textContent = t('send');
});

// ── Assistent de català ─────────────────────────────────────────────────────────────────
$$('[data-ai]').forEach(b => b.addEventListener('click', async () => {
  const action = b.dataset.ai, box = $('#ai-out'), ta = $('#wish-form [name=message]');
  const text = action === 'inspire' ? '' : ta.value.trim();
  if (action !== 'inspire' && text.length < 2) { box.innerHTML = `<p class="error">${t('errors.missatge_buit')}</p>`; return; }
  box.innerHTML = `<p class="small">${t('aiWorking')}</p>`;
  track('ai', { channel: action });
  try {
    const r = await fetch(`${API}/functions/v1/wish-ai`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON }, body: JSON.stringify({ action, text, language: aiLang, client }) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error && T.ca.errors[data.error] ? data.error : 'no_permes');
    const opts = data.options || [{ text: data.text, translation: data.translation || data.note || '' }];
    box.innerHTML = '';
    for (const o of opts) {
      const el = document.createElement('div'); el.className = 'ai__opt';
      el.innerHTML = '<p lang="ca"></p><p class="tr"></p><button type="button" class="chip"></button>';
      el.children[0].textContent = o.text; el.children[1].textContent = o.translation || ''; el.children[2].textContent = t('aiUse');
      el.children[2].addEventListener('click', () => { ta.value = o.text; ta.dispatchEvent(new Event('input')); state.usedAi = true; box.innerHTML = ''; ta.focus(); });
      box.appendChild(el);
    }
  } catch (ex) { box.innerHTML = `<p class="error">${errText(ex)}</p>`; }
}));

// ── Música ambient (opcional, desactivada d'entrada): acords suaus fets amb el navegador ──
let audio = null;
$('#music-btn').addEventListener('click', e => {
  const btn = e.currentTarget;
  if (audio) { audio.close(); audio = null; btn.setAttribute('aria-pressed', 'false'); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  audio = new AC(); btn.setAttribute('aria-pressed', 'true');
  const out = audio.createGain(); out.gain.value = .06; out.connect(audio.destination);
  const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
  let i = 0; const ctx = audio;
  const play = () => {
    if (!audio || audio !== ctx) return;
    const now = ctx.currentTime;
    for (const f of chords[i++ % chords.length]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.5); g.gain.linearRampToValueAtTime(0, now + 4.2);
      o.connect(g); g.connect(out); o.start(now); o.stop(now + 4.3);
    }
    setTimeout(play, 3600);
  };
  play();
});

function notFound() { show('notfound'); sky.look('nit', COLORS[0], 'brillant'); sky.setWishes([]); }

// ── Inici ───────────────────────────────────────────────────────────────────────────────
applyTexts();
if (state.publicId && state.token) loadOwner();
else if (state.publicId) visitor();
else if (location.hash === '#crear') createView();
else home();
startClock();
})();
