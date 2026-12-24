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
  ig: 'https://www.instagram.com/aprencatapp/',
  app: 'https://app.aprencat.com/?utm_source=el-meu-2027&utm_medium=web&utm_campaign=cap-dany-2027'
};
// Els set cels de les parròquies (fotografies originals; crèdits a credits.html)
const PARISHES = { canillo: 'Canillo', encamp: 'Encamp', ordino: 'Ordino', 'la-massana': 'La Massana', 'andorra-la-vella': 'Andorra la Vella', 'sant-julia': 'Sant Julià de Lòria', 'escaldes-engordany': 'Escaldes-Engordany' };
const photoUrl = k => (window.WISH_PHOTOS || {})[k] || `backgrounds/${k}/cel.webp`;
const COLORS = ['#F6C86B', '#FFFFFF', '#F28B6B', '#A7B6E8', '#7FE3C4', '#F7A8D8'];
// Les formes de les estrelles són a formes.js; aquí es dibuixen plegades, com d'origami.
const { list: SPARKLE_LIST, outline } = window.W27Formes, Noms = window.W27Noms, Ajuda = window.W27Ajuda;
const SHAPES = ['brillant', 'estel', 'rosa', 'espurna', 'guspira']; // per a l'estrella principal
function shade(hex, k) { // k > 0 aclareix, k < 0 enfosqueix
  const n = parseInt(hex.slice(1), 16), to = k > 0 ? 255 : 12, f = Math.abs(k);
  return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * f)).join(',')})`;
}
function drawStar(ctx, kind, r, color, glow = 1) {
  const pts = outline(kind);
  ctx.save();
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = r * .6 * glow; ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x * r, -y * r)); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; }
  pts.forEach((A, i) => {
    const B = pts[(i + 1) % pts.length], side = Math.atan2(-(B[0] - A[0]), B[1] - A[1]); // cara que mira a la llum o a l'ombra
    ctx.fillStyle = shade(color, Math.cos(side - 2.3) * .42); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(A[0] * r, -A[1] * r); ctx.lineTo(B[0] * r, -B[1] * r); ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}
const starIcons = (root, color) => $$(`${root} canvas`).forEach(c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 96, 96); x.translate(48, 48); drawStar(x, c.dataset.shape, 38, color, .5); });

// ── Estat ───────────────────────────────────────────────────────────────────────────────
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegació privada */ } }
};
const T = window.WISH_I18N;
const params = new URLSearchParams(location.search);
const lang = 'ca'; // la pàgina és només en català: d'això va la campanya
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
const state = { sky: null, publicId: params.get('c'), token: null, design: 'canillo', color: COLORS[0], star: 'brillant', wishColor: COLORS[0], wishShape: SPARKLE_LIST[Math.floor(Math.random() * SPARKLE_LIST.length)], spot: null, openedAt: Date.now(), usedAi: false, revealed: false };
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
  // Català: els noms de persona porten article (el 2027 de la Irene, una estrella per al Jordi)
  if (lang === 'ca' && vars.name) {
    const art = vars.art ?? Noms.guess(vars.name);
    v = v.replace(/\b([Dd])e \{name\}/g, (_, d) => d + Noms.of(vars.name, art).slice(1)).replace(/\bper a \{name\}/g, Noms.to(vars.name, art));
  }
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

// ── Cel ─────────────────────────────────────────────────────────────────────────────────
// L'escena 3D és a escena3d.js. Si el navegador no té WebGL, es dibuixa un cel pla amb les mateixes funcions.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHOTO = 1672 / 941;
const photos = {}; // imatges ja carregades
const loadPhoto = k => photos[k] || (photos[k] = new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => { delete photos[k]; done(null); }; i.src = photoUrl(k); }));
let shownPhoto = '';
async function setPhoto(k) { // canvi suau d'una parròquia a l'altra
  if (!PARISHES[k]) k = 'canillo';
  if (k === shownPhoto) return; shownPhoto = k;
  const im = await loadPhoto(k); if (!im || shownPhoto !== k) return;
  $$('#bg, #bg-wide').forEach(box => {
    const el = document.createElement('img'); el.src = im.src; el.alt = ''; box.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    setTimeout(() => { while (box.children.length > 1 && box.lastChild.classList.contains('on')) box.firstChild.remove(); }, 1500);
  });
}
// La mateixa fotografia, dibuixada en una imatge per compartir: acaba a l'alçada b i es fon amb la nit
async function drawPhoto(ctx, w, h, k, b) {
  ctx.fillStyle = '#050F2B'; ctx.fillRect(0, 0, w, h);
  const im = await loadPhoto(PARISHES[k] ? k : 'canillo'); if (!im) return;
  const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * PHOTO); const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, c.height);
  if (b < 1) { const g = x.createLinearGradient(0, c.height * .9, 0, c.height); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, c.height * .9, w, c.height * .1); }
  ctx.drawImage(c, 0, Math.round(h * b - c.height));
}
const flatSky = cv => {
  const cx = cv.getContext('2d'), B = { base: [.12, .3], sheet: [.1, .22] };
  let area = B.base, tint = COLORS[0], main = 'brillant', list = [], mark = null, W, H;
  const at = s => { const w = Math.min(W, 600); return [(W - w) / 2 + w * (.08 + s.x * .84), H * (area[0] + s.y * (area[1] - area[0]))]; };
  const star = (s, r) => { const [x, y] = at(s); cx.save(); cx.translate(x, y); drawStar(cx, s.shape, r, s.color); cx.restore(); };
  function draw() {
    const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    cx.save(); cx.translate(W / 2, H * (area[0] + .03)); drawStar(cx, main, 22, tint); cx.restore();
    list.forEach(s => star(s, 11)); if (mark) star(mark, 17);
  }
  addEventListener('resize', draw); cv.classList.add('on');
  return {
    look(c, m) { tint = c; main = m; draw(); }, view(v, own) { area = own ? [own.y0, own.y1] : B[v] || B.base; draw(); },
    setWishes(l) { list = l.map((s, i) => ({ ...s, src: s, shape: s.shape || SPARKLE_LIST[i % SPARKLE_LIST.length] })); draw(); }, addWish(s) { list.push({ ...s, src: s }); draw(); },
    setMarker(m) { mark = m; draw(); }, sparkle() {}, fireworks() {}, dim() {}, full() {}, reveal(f) { f && f(); },
    snapshot(w, h, v, { stars = true } = {}) { // mateix dibuix, a la mida de la imatge
      const c = document.createElement('canvas'); c.width = w; c.height = h; if (!stars) return c; const x = c.getContext('2d'), k = w / 390;
      x.save(); x.translate(w / 2, h * .285); drawStar(x, main, 22 * k, tint); x.restore();
      list.forEach(s => { x.save(); x.translate(w * (.08 + s.x * .84), h * (.27 + s.y * .15)); drawStar(x, s.shape, 11 * k, s.color); x.restore(); }); return c;
    },
    hit(x, y) { const s = list.find(q => { const p = at(q); return Math.hypot(p[0] - x, p[1] - y) < 28; }); return s ? s.src : null; },
    place(x, y) { const w = Math.min(W, 600), u = ((x - (W - w) / 2) / w - .08) / .84, v = (y / H - area[0]) / (area[1] - area[0]); return { x: Math.min(.98, Math.max(.02, u)), y: Math.min(.98, Math.max(.02, v)) }; }
  };
};
const sky = (() => {
  const cv = $('#sky'); let s;
  try { s = window.Escena3D.create({ canvas: cv, outline, shapes: SPARKLE_LIST, reduce }); }
  catch { const c = cv.cloneNode(); cv.replaceWith(c); s = flatSky(c); }
  const look = s.look; s.look = (k, c, m) => { setPhoto(k); look(c, m); };
  let onTap = null;
  $('#sky').addEventListener('click', e => { if (onTap) onTap(e.clientX, e.clientY); });
  s.onTap = fn => { onTap = fn; };
  s.onStar = fn => { onTap = fn && ((x, y) => { const w = s.hit(x, y); if (w) fn(w); }); };
  return s;
})();
const DEMO = [[.1, .55, '#F6C86B', 'rosa'], [.27, .2, '#F28B6B', 'estel8'], [.33, .82, '#FFFFFF', 'estel'], [.72, .3, '#7FE3C4', 'fina'], [.9, .66, '#A7B6E8', 'guspira'], [.62, .8, '#F7A8D8', 'espurna']].map(([x, y, color, shape]) => ({ x, y, color, shape }));

// ── Interfície ──────────────────────────────────────────────────────────────────────────
function applyTexts() {
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
  $$('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
  $$('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
  $$('[data-cta]').forEach(el => { el.href = CTA[el.dataset.cta]; });
  renderChoices(); drawArticles();
  if (state.sky) renderSkyTexts();
}
// Escriure el desig cap en una pantalla: el cel ocupa el que deixa lliure el full
function fitWrite() {
  const making = !$('#v-create').hidden; if ($('#v-write').hidden && !making) return;
  if (document.body.classList.contains('peek')) return;
  const H = $('#sky').clientHeight, free = ($(making ? '#create-form' : '#wish-form').getBoundingClientRect().top + scrollY) / H, y0 = Math.min(.12, 78 / H);
  if (making) $('#live-name').style.top = `${(y0 + .035) * H + 30}px`; // el nom, just a sota de l'estrella
  // En crear la nit, el paisatge queda just damunt del full: es veu la parròquia que tries
  const b = free + (making ? .03 : .13);
  $('#bg').style.setProperty('--b', b * 100);
  sky.view('write', { b, y0, main: y0 + .035, y1: Math.max(y0 + .06, free - (making ? .2 : .05)) });
}
addEventListener('resize', fitWrite);
// El full es pot baixar amb el dit o amb el botó, sense reiniciar el formulari.
const createForm = $('#create-form'), createGrip = $('#create-grip'), peekBack = $('#peek-back');
let sheetDrag = null, sheetFitTimer = 0;
function peek(on, focus = true) {
  clearTimeout(sheetFitTimer);
  document.body.classList.toggle('peek', on); peekBack.hidden = !on;
  createForm.inert = on;
  createGrip.setAttribute('aria-expanded', String(!on));
  scrollTo({ top: 0 });
  if (on) { $('#bg').style.removeProperty('--b'); sky.view('base'); }
  else sheetFitTimer = setTimeout(fitWrite, reduce ? 0 : 240);
  if (focus) (on ? peekBack : createGrip).focus({ preventScroll: true });
}
// Captura només la nansa: els camps i el desplaçament interior funcionen com abans.
function bindSheetDrag(handle) {
  let suppressClick = false;
  handle.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || sheetDrag) return;
    clearTimeout(sheetFitTimer);
    const closed = document.body.classList.contains('peek');
    sheetDrag = { id: e.pointerId, start: e.clientY, last: e.clientY, time: e.timeStamp,
      closed, distance: createForm.getBoundingClientRect().height + 24, moved: false };
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    const d = sheetDrag; if (!d || e.pointerId !== d.id) return;
    const delta = e.clientY - d.start;
    if (!d.moved && Math.abs(delta) < 6) return;
    const firstMove = !d.moved; d.moved = true; d.last = e.clientY;
    document.body.classList.add('sheet-dragging');
    const y = Math.max(0, Math.min(d.distance, (d.closed ? d.distance : 0) + delta));
    createForm.style.transform = `translateY(${y}px)`;
    if (firstMove && !d.closed) { $('#bg').style.removeProperty('--b'); sky.view('base'); }
  });
  function end(e) {
    const d = sheetDrag; if (!d || e.pointerId !== d.id) return;
    sheetDrag = null;
    const delta = d.last - d.start, speed = delta / Math.max(1, e.timeStamp - d.time);
    const crossed = Math.abs(delta) > 64 || (Math.abs(delta) > 12 && Math.abs(speed) > .5);
    const closed = e.type === 'pointercancel' || !crossed ? d.closed : delta > 0;
    suppressClick = d.moved;
    // Resol la posició del dit abans d'activar la transició de retorn.
    if (d.moved) createForm.getBoundingClientRect();
    document.body.classList.remove('sheet-dragging');
    createForm.style.removeProperty('transform');
    peek(closed, d.moved);
  }
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('lostpointercapture', e => { if (sheetDrag?.id === e.pointerId) end({ ...e, pointerId: e.pointerId, type: 'pointercancel', timeStamp: e.timeStamp }); });
  handle.addEventListener('click', e => {
    if (suppressClick && e.detail !== 0) { suppressClick = false; e.preventDefault(); return; }
    suppressClick = false; peek(!document.body.classList.contains('peek'));
  });
}
bindSheetDrag(createGrip); bindSheetDrag(peekBack);
$('#peek-btn').addEventListener('click', () => peek(true));
$('#sky').addEventListener('click', () => { if (!sheetDrag && document.body.classList.contains('peek')) peek(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('peek')) peek(false); });
let tour = 0; // a la portada, els set cels van passant
function show(view) {
  clearTimeout(sheetFitTimer); sheetDrag = null;
  document.body.classList.remove('peek', 'sheet-dragging'); peekBack.hidden = true;
  createForm.inert = false; createForm.style.removeProperty('transform'); createGrip.setAttribute('aria-expanded', 'true');
  $$('.view').forEach(v => { v.hidden = v.id !== `v-${view}`; });
  [...document.body.classList].forEach(c => { if (c.startsWith('v-')) document.body.classList.remove(c); });
  document.body.classList.add(`v-${view}`);
  clearInterval(tour);
  if (view === 'write' || view === 'create') fitWrite(); else { $('#bg').style.removeProperty('--b'); sky.view('base'); }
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
$$('[data-cta]').forEach(el => el.addEventListener('click', () => { if (el.dataset.cta === 'app') track('cta_app'); }));

function fmtCount(ms) {
  if (ms <= 0) return '';
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return `${d ? `<b>${d}</b> ${t('d')} ` : ''}<b>${p(h)}</b>${t('h')} <b>${p(m)}</b>${t('m')} <b>${p(sec)}</b>${t('s')}`;
}
function leftWords() { // «9 dies i 2 h»
  const m = Math.max(0, Math.floor((unlockAt - Date.now() - serverOffset) / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
  const days = d === 1 ? t('day1') : `${d} ${t('d')}`;
  return d ? (h ? `${days} ${t('and')} ${h} h` : days) : h ? `${h} h ${t('and')} ${m % 60} min` : `${m} min`;
}
function startClock() {
  clearInterval(startClock.tm);
  const tick = () => {
    const left = unlockAt - (Date.now() + serverOffset);
    for (const id of ['#home-clock', '#owner-clock']) { const el = $(id); if (el) el.innerHTML = left > 0 ? fmtCount(left) : t('opened'); }
    if (state.sky) $('#visitor-left').textContent = left > 0 ? t('leftToLeave', { t: leftWords() }) : t('lateLeave');
    if (left <= 0 && state.sky && state.token && !state.sky.unlocked) { clearInterval(startClock.tm); loadOwner(); }
  };
  tick(); startClock.tm = setInterval(tick, 1000);
}

function renderChoices() {
  $('#design-choices').innerHTML = Object.entries(PARISHES).map(([k, n]) => `<label class="choice"><input type="radio" name="design" value="${k}" ${k === state.design ? 'checked' : ''} aria-label="${n}">
    <span class="thumb" data-design="${k}"></span></label>`).join('');
  $$('[data-design]').forEach(el => { el.style.backgroundImage = `url("${photoUrl(el.dataset.design)}")`; });
  const sw = (name, sel) => COLORS.map(c => `<label class="swatch"><input type="radio" name="${name}" value="${c}" ${c === sel ? 'checked' : ''} aria-label="${c}"><span style="background:${c};color:${c}"></span></label>`).join('');
  $('#color-choices').innerHTML = sw('color', state.color);
  $('#wish-colors').innerHTML = sw('wcolor', state.wishColor);
  const stars = (name, list, sel, label) => list.map(k => `<label class="choice"><input type="radio" name="${name}" value="${k}" ${k === sel ? 'checked' : ''} aria-label="${t(`stars.${k}`)}">
    <span class="thumb" aria-hidden="true"><canvas width="96" height="96" data-shape="${k}"></canvas></span>${label ? t(`stars.${k}`) : ''}</label>`).join('');
  $('#star-choices').innerHTML = stars('star', SHAPES, state.star, false); starIcons('#star-choices', state.color);
  $('#shape-choices').innerHTML = stars('wshape', SPARKLE_LIST, state.wishShape, false); starIcons('#shape-choices', state.wishColor);
}
// Mentre escriu, el nom ja surt al cel
function liveName() {
  const name = $('#create-form [name=name]').value.trim();
  $('#live-name').textContent = name ? t('skyOf', { name, art: state.article ?? Noms.guess(name) }) : '';
}
// ── Portada ─────────────────────────────────────────────────────────────────────────────
function home() {
  show('home'); sky.look('canillo', COLORS[0], 'brillant'); sky.setWishes(DEMO, DEMO.length);
  const all = Object.keys(PARISHES); let i = 0; if (!reduce) tour = setInterval(() => { if (!document.hidden) setPhoto(all[++i % all.length]); }, 6000);
  sky.onStar(() => toast(t('demoLocked')));
  const own = store.get('w27own', []);
  if (own.length) mySkies(own);
  track('visit');
}
// Tots els cels creats en aquest mòbil, amb les estrelles que té cadascun
async function mySkies(own) {
  const list = $('#my-skies'), box = $('#mine-box'); list.innerHTML = '';
  const row = o => {
    const a = document.createElement('a'), b = document.createElement('b'), n = document.createElement('span');
    a.href = `${BASE}?c=${o.id}#k=${o.token}`; b.textContent = t('skyOf', { name: o.name }); a.append(b, n); list.append(a);
    rpc('wish_owner_sky', { p_public_id: o.id, p_token: o.token }).then(s => {
      b.textContent = t('skyOf', { name: s.name, art: s.article }); n.textContent = countText(s.count);
    }).catch(e => { if (e.message === 'acces_denegat') { a.remove(); box.hidden = !list.children.length; } });
  };
  own.forEach(row); box.hidden = false;
}
$$('[data-go="create"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); createView(); }));

// ── Crear ───────────────────────────────────────────────────────────────────────────────
function createView() {
  show('create'); history.replaceState(null, '', `${BASE}#crear`);
  sky.setWishes([]); sky.setMarker(null); sky.onTap(null); sky.look(state.design, state.color, state.star);
}
// «El 2027 de la Irene»: proposem l'article i es pot canviar
function drawArticles() {
  const name = $('#create-form [name=name]').value.trim(), box = $('#article-box'); $('#design-name').textContent = PARISHES[state.design];
  const now = state.article ?? Noms.guess(name), seen = new Set();
  $('#article-choices').innerHTML = '';
  const known = Noms.guess(name), noEl = known === 'la' && /^h?[iu]/i.test(name); // la Irene, mai «l’Irene»
  for (const art of noEl ? ['la'] : known && !/^(noa|sam|cris|dani|sasha|charlie|nikita|jordan|francis|robin|kim|gabi|rafa|vale|pau)$/i.test(name) ? [known] : known ? ['la', 'el'] : ['la', 'el', '']) {
    const text = `El 2027 ${Noms.of(name || '…', art)}`; if (seen.has(text)) continue; seen.add(text);
    const l = document.createElement('label'); l.className = 'art'; l.innerHTML = `<input type="radio" name="article" value="${art}"><span></span>`;
    l.firstChild.checked = art === now || text === `El 2027 ${Noms.of(name || '…', now)}`; l.lastChild.textContent = Noms.of(name, art); l.firstChild.setAttribute('aria-label', text); $('#article-choices').append(l);
  }
  box.hidden = !name || seen.size < 2; // només es pregunta si hi ha dubte
  liveName(); fitWrite();
}
$('#create-form [name=name]').addEventListener('input', () => { state.article = undefined; drawArticles(); });
$('#create-form').addEventListener('change', e => {
  if (e.target.name === 'article') { state.article = e.target.value; liveName(); }
  if (e.target.name === 'design') { state.design = e.target.value; $('#design-name').textContent = PARISHES[state.design]; }
  if (e.target.name === 'color') { state.color = e.target.value; starIcons('#star-choices', state.color); }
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
    const r = await rpc('wish_create_sky', { p_campaign: CAMPAIGN, p_name: name, p_design: state.design, p_color: state.color, p_star: state.star, p_lang: lang, p_country: country, p_client: client, p_trap: f.website.value, p_article: state.article ?? Noms.guess(name) });
    const own = store.get('w27own', []).filter(o => o.id !== r.public_id);
    own.unshift({ id: r.public_id, token: r.owner_token, name }); store.set('w27own', own.slice(0, 12));
    state.publicId = r.public_id; state.token = r.owner_token;
    history.replaceState(null, '', `${BASE}?c=${r.public_id}#k=${r.owner_token}`);
    await loadOwner(true); sky.fireworks(5);
  } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
  btn.disabled = false; btn.textContent = t('createBtn');
});

// ── Propietària ─────────────────────────────────────────────────────────────────────────
const skyUrl = () => `${BASE}?c=${state.publicId}`;
const privateUrl = () => `${BASE}?c=${state.publicId}#k=${state.token}`;
function countText(n) { return n === 0 ? t('starsZero') : n === 1 ? t('starsOne') : t('starsCount', { n }); }
function renderSkyTexts() {
  const s = state.sky;
  $('#owner-title').textContent = t('skyOf', { name: s.name, art: s.article });
  $('#owner-count').textContent = countText(s.count);
  renderSent();
  $('#visitor-title').textContent = t('skyOf', { name: s.name, art: s.article }); $('#pick-title').textContent = t('pickTitle', { name: s.name, art: s.article });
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
  // Les estrelles arribades des de l'última visita entren volant.
  const seen = store.get('w27seen', {}), fresh = s.unlocked ? 0 : Math.max(0, Math.min(8, s.count - (seen[state.publicId] || 0)));
  seen[state.publicId] = s.count; store.set('w27seen', seen);
  sky.look(s.design, s.color, s.main_star); sky.setMarker(null); sky.setWishes(s.stars, fresh); sky.onStar(() => toast(t('secretStar')));
  $('#owner-new').hidden = !fresh; $('#owner-new').textContent = fresh === 1 ? t('newStar') : t('newStars', { n: fresh });
  $('#owner-ready').hidden = s.count > 0 || s.unlocked;
  $('#owner-count-box').hidden = s.unlocked;
  $('#owner-open').hidden = !s.unlocked;
  $('#keep-sending').hidden = !s.unlocked; $('#share-title').hidden = s.unlocked; $('.panel.private').hidden = s.unlocked;
  setupShare();
  if (s.unlocked) {
    sky.dim();
    if (state.revealed) { sky.full(); enableReading(); }
  }
  startClock();
}
// Les estrelles noves surten soles: es mira cada 30 segons i en tornar a la pàgina
let checking = false;
async function refreshOwner() {
  if (checking || document.hidden || $('#v-owner').hidden || !state.sky || !state.token || state.sky.unlocked) return;
  checking = true;
  try {
    const s = await rpc('wish_owner_sky', { p_public_id: state.publicId, p_token: state.token });
    if ($('#v-owner').hidden) return;
    if (s.unlocked) return loadOwner();
    const fresh = s.count - state.sky.count; if (!fresh) return;
    state.sky = s; syncTime(s); renderSkyTexts(); $('#owner-ready').hidden = s.count > 0;
    sky.setWishes(s.stars, Math.max(0, Math.min(8, fresh)));
    const seen = store.get('w27seen', {}); seen[state.publicId] = s.count; store.set('w27seen', seen);
    if (fresh > 0) { const m = fresh === 1 ? t('newStar') : t('newStars', { n: fresh }); $('#owner-new').hidden = false; $('#owner-new').textContent = m; toast(m); Musica.star(); }
  } catch { /* sense connexió: ja ho tornarà a provar */ } finally { checking = false; }
}
setInterval(refreshOwner, 30000);
document.addEventListener('visibilitychange', refreshOwner); addEventListener('pageshow', refreshOwner); addEventListener('focus', refreshOwner);
function enableReading() {
  $('#tap-hint').hidden = false; $('#open-wishes').hidden = true;
  sky.onStar(w => showWish(w));
}
$('#open-wishes').addEventListener('click', () => {
  state.revealed = true; track('unlock_view');
  sky.reveal(); window.W27Musica.reveal(); enableReading();
});
// Si no sabem quin article porta la signatura, no l'inventem
const signed = name => lang === 'ca' && !Noms.guess(name) ? name : t('from', { name });
let currentWish = null;
function showWish(w) {
  currentWish = w;
  $('#wish-from').textContent = w.author ? signed(w.author) : t('fromAnon');
  $('#wish-msg').textContent = w.message; const c = $('#wish-star'), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 240, 240); x.translate(120, 120); drawStar(x, w.shape || 'brillant', 88, w.color, 1);
  $('#wish-report').textContent = t('report'); $('#wish-report').disabled = false;
  thanksOpen(false); $('#wish-thanks').hidden = !w.author; // si és anònim no sabem a qui agrair-ho
  openModal('#m-wish');
}
$('#wish-next').addEventListener('click', () => { const l = state.sky.stars; showWish(l[(l.findIndex(w => w.id === currentWish.id) + 1) % l.length]); });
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
// Donar les gràcies: text preparat o escrit per ella. Els desitjos no es comparteixen: són personals.
let ownThanks = '';
function thanksMode(own) {
  $('#thanks-ready').setAttribute('aria-pressed', !own); $('#thanks-own').setAttribute('aria-pressed', own);
  $('#thanks-text').value = own ? ownThanks : t('thanksText', { name: currentWish.author });
  if (own) $('#thanks-text').focus();
  thanksLink();
}
function thanksLink() {
  const v = $('#thanks-text').value.trim(), a = $('#thanks-wa');
  if (v) a.href = `https://wa.me/?text=${encodeURIComponent(v)}`; else a.removeAttribute('href');
  a.setAttribute('aria-disabled', !v);
}
function thanksOpen(on) {
  $('#thanks-box').hidden = !on; $('#wish-star').classList.toggle('mini', on); $('#wish-row').hidden = on; $('#wish-report').hidden = on;
  $('#wish-next').hidden = on || state.sky.stars.length < 2;
}
$('#wish-thanks').addEventListener('click', () => { ownThanks = ''; thanksOpen(true); thanksMode(false); });
$('#thanks-ready').addEventListener('click', () => thanksMode(false));
$('#thanks-own').addEventListener('click', () => thanksMode(true));
$('#thanks-back').addEventListener('click', () => thanksOpen(false));
$('#thanks-text').addEventListener('input', () => { if ($('#thanks-own').getAttribute('aria-pressed') === 'true') ownThanks = $('#thanks-text').value; thanksLink(); });

function setupShare() {
  const text = `${t('shareText')} ${skyUrl()}`;
  $('#sh-wa').href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  $('#sh-tg').href = `https://t.me/share/url?url=${encodeURIComponent(skyUrl())}&text=${encodeURIComponent(t('shareText'))}`;
  $('#sh-native').hidden = !navigator.share;
}
$('#sh-wa').addEventListener('click', () => track('share', { channel: 'whatsapp' }));
$('#sh-tg').addEventListener('click', () => track('share', { channel: 'telegram' }));
$('#sh-copy').addEventListener('click', async () => { await copy(`${t('shareText')} ${skyUrl()}`); toast(t('copied')); track('copy'); });
$('#copy-private').addEventListener('click', async () => { await copy(privateUrl()); $('#key-ok').hidden = false; });
$('#sh-native').addEventListener('click', () => { navigator.share({ title: t('title'), text: t('shareText'), url: skyUrl() }).then(() => track('share', { channel: 'native' })).catch(() => {}); });
$('#sh-qr').addEventListener('click', () => {
  drawQr($('#qr-canvas'), skyUrl(), 300); $('#qr-url').textContent = skyUrl().replace(/^https?:\/\//, '');
  openModal('#m-qr'); track('qr');
});
// friend: la imatge la publica qui ha deixat l'estrella
async function openStory(friend) {
  copy(skyUrl()); // així només cal enganxar-lo a l'adhesiu d'enllaç d'Instagram
  const blob = await storyImage(friend), url = URL.createObjectURL(blob);
  $('#story-img').src = url; $('#story-dl').href = url;
  const file = new File([blob], 'el-meu-2027.png', { type: 'image/png' });
  $('#story-share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
  $('#story-share').onclick = () => navigator.share({ files: [file] }).catch(() => {});
  openModal('#m-story'); track('share_image');
}
$('#sh-story').addEventListener('click', () => openStory(false));
$('#sent-ig').addEventListener('click', () => openStory(true));
$('#sent-wa').addEventListener('click', () => track('share', { channel: 'whatsapp' }));
function renderSent() {
  const who = { name: state.sky.name, art: state.sky.article };
  $('#sent-lead').textContent = t('sentShare', who);
  $('#sent-wa').href = `https://wa.me/?text=${encodeURIComponent(`${t('friendText', who)} ${skyUrl()}`)}`;
}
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
function loadFonts() {
  return Promise.all(['italic 400 80px "Instrument Serif"', '400 80px "Instrument Serif"', '600 40px Sora', '700 40px Sora'].map(f => document.fonts.load(f).catch(() => {}))).then(() => document.fonts.ready);
}
function wrapLines(ctx, text, max) {
  const out = []; for (const par of text.split('\n')) { let line = ''; for (const w of par.split(/\s+/)) { const next = line ? `${line} ${w}` : w; if (line && ctx.measureText(next).width > max) { out.push(line); line = w; } else line = next; } out.push(line); } return out;
}
const SERIF = '"Instrument Serif", Georgia, serif', SANS = 'Sora, system-ui, sans-serif';
function fitText(ctx, text, x, y, max, size, style) { do { ctx.font = `${style} ${size}px ${SERIF}`; size -= 4; } while (ctx.measureText(text).width > max && size > 40); ctx.fillText(text, x, y); }
const logo = new Image(); logo.src = $('.brand img').src;
function drawLogo(ctx, x, y, h) { // el logotip és blau: el pintem de blanc
  if (!logo.naturalWidth) return; const w = h * logo.naturalWidth / logo.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(logo, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); ctx.drawImage(c, x, y);
}
// Imatge per a stories: deixa un espai buit perquè hi vagi l'adhesiu d'enllaç d'Instagram.
async function storyImage(friend = false) {
  await loadFonts();
  const W = 1080, H = 1920, X = 96, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), s = state.sky, B = .7;
  await drawPhoto(ctx, W, H, s.design, B); ctx.drawImage(sky.snapshot(W, H, 'story'), 0, 0);
  drawLogo(ctx, X, 214, 44); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `600 31.7px ${SANS}`; ctx.fillText('AprènCat', X, 298);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(244,247,255,.85)'; ctx.font = `600 32px ${SANS}`;
  ctx.fillText(s.unlocked ? t('opened') : t('leftShort', { t: leftWords() }), W - X, 248);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFF3D0'; fitText(ctx, t('skyOf', { name: s.name, art: s.article }), X - 4, 450, W - X * 2, 168, 'italic 400');
  ctx.fillStyle = '#fff'; fitText(ctx, friend ? t('storyLeft') : s.count === 0 ? t('storyZero') : s.count === 1 ? t('storyOne') : t('storyMany', { n: s.count }), X, 1462, W - X * 2, 92, '400');
  ctx.fillStyle = '#F6C86B'; fitText(ctx, friend ? t('storyYou') : s.unlocked ? t('lateLeave') : t('storyOpen'), X, 1556, W - X * 2, 92, 'italic 400');
  ctx.fillStyle = 'rgba(244,247,255,.85)'; ctx.font = `600 34px ${SANS}`; ctx.fillText(t(friend ? 'storyHereFriend' : 'storyHere'), X, 1640);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function wishImage(w) {
  await loadFonts();
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  await drawPhoto(ctx, W, H, state.sky.design, 1);
  ctx.save(); ctx.translate(W / 2, 170); drawStar(ctx, w.shape || 'brillant', 82, w.color || '#F6C86B', 1.4); ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; let size = 92, lines;
  do { size -= 4; ctx.font = `italic 400 ${size}px ${SERIF}`; lines = wrapLines(ctx, w.message, W - 200); } while (lines.length * size * 1.12 > 520 && size > 30);
  let y = 300 + (520 - lines.length * size * 1.12) / 2.6 + size * .8; for (const l of lines) { ctx.fillText(l, W / 2, y); y += size * 1.12; }
  ctx.fillStyle = '#F6C86B'; ctx.font = `600 34px ${SANS}`; ctx.fillText(w.author ? signed(w.author) : t('fromAnon'), W / 2, y + 10);
  ctx.fillStyle = 'rgba(244,247,255,.85)'; ctx.font = `600 28px ${SANS}`; ctx.fillText('aprencat.com/2027', W / 2, 1296);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}

// ── Visitant ────────────────────────────────────────────────────────────────────────────
async function visitor() {
  let s;
  try { s = await rpc('wish_get_sky', { p_public_id: state.publicId }); } catch { return notFound(); }
  if (!s) return notFound();
  state.sky = s; syncTime(s); show('visitor'); renderSkyTexts();
  sky.look(s.design, s.color, s.main_star); sky.setWishes(s.stars, Math.min(3, s.stars.length)); sky.onStar(() => toast(t('secretStar'))); startClock();
  track('visit_sky');
}
$('#leave-star').addEventListener('click', writeView);
const mark = () => sky.setMarker({ ...state.spot, shape: state.wishShape, color: state.wishColor });
function writeView() {
  show('write'); state.openedAt = Date.now(); state.usedAi = false;
  state.spot = { x: .2 + Math.random() * .6, y: .7 + Math.random() * .25 }; mark();
  sky.onTap((x, y) => { const p = sky.place(x, y); if (p) { state.spot = p; mark(); sky.sparkle(); window.W27Musica.star(); } });
}
$('#write-close').addEventListener('click', () => { sky.setMarker(null); show('visitor'); sky.onStar(() => toast(t('secretStar'))); });
$('#wish-form').addEventListener('change', e => {
  if (e.target.name === 'wcolor') { state.wishColor = e.target.value; starIcons('#shape-choices', state.wishColor); mark(); }
  if (e.target.name === 'wshape') { state.wishShape = e.target.value; mark(); sky.sparkle(); }
});
$('#wish-form [name=message]').addEventListener('input', e => { const n = e.target.value.length; $('#msg-count').textContent = n > 350 ? `${n}/500` : ''; });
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
      p_elapsed_ms: Date.now() - state.openedAt, p_trap: f.website.value, p_shape: state.wishShape
    });
    sky.setMarker(null); sky.onStar(() => toast(t('secretStar')));
    const mine = { x: spot.x, y: spot.y, color: state.wishColor, shape: state.wishShape };
    state.sky.stars.push(mine); state.sky.count = r.count;
    f.reset(); $('#msg-count').textContent = ''; $('#ai-out').innerHTML = '';
    renderSent(); show('sent'); sky.addWish(mine); setTimeout(() => sky.fireworks(5), 1500);
  } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
  btn.disabled = false; btn.textContent = t('send');
});

// ── Ajuda per escriure (sense IA ni cap cost: ajuda.js) ─────────────────────────────────
function aiOption(text, note) {
  const el = document.createElement('div'), ta = $('#wish-form [name=message]'); el.className = 'ai__opt';
  el.innerHTML = '<p></p><p class="tr"></p><button type="button" class="chip"></button>';
  el.children[0].textContent = text; el.children[1].textContent = note || ''; el.children[2].textContent = t('aiUse');
  el.children[2].addEventListener('click', () => { ta.value = text; ta.dispatchEvent(new Event('input')); state.usedAi = true; $('#m-ai').hidden = true; });
  $('#ai-out').append(el);
}
// Primer es tria l'idioma: la traducció surt millor i ningú envia el text sense saber-ho
function askLanguage(text) {
  const box = $('#ai-out'), h = document.createElement('p'), row = document.createElement('div');
  h.className = 'wish-title'; h.textContent = t('trWhich'); row.className = 'langs'; box.append(h, row);
  for (const [code, name] of [['es', 'Castellà'], ['fr', 'Francès'], ['en', 'Anglès'], ['pt', 'Portuguès'], ['Autodetect', 'Un altre']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.textContent = name; row.append(b);
    b.addEventListener('click', async () => {
      box.innerHTML = `<p class="small">${t('trWorking')}</p>`;
      try { const out = await Ajuda.translate(text, code); box.innerHTML = ''; aiOption(out, text); $('#ai-hint').hidden = false; }
      catch (ex) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'error'; p.textContent = t(/^tr/.test(ex.message) ? ex.message : 'trFail'); box.append(p); }
    });
  }
}
$$('[data-ai]').forEach(b => b.addEventListener('click', async () => {
  const action = b.dataset.ai, box = $('#ai-out'), text = $('#wish-form [name=message]').value.trim();
  if (text.length < 2) { toast(t('aiFirst')); $('#wish-form [name=message]').focus(); return; }
  track('ai', { channel: action }); $('#lt-note').hidden = action !== 'correct'; $('#mm-note').hidden = action !== 'translate'; $('#ai-hint').hidden = action === 'translate'; box.innerHTML = ''; openModal('#m-ai');
  if (action === 'translate') return askLanguage(text);
  box.innerHTML = `<p class="small">${t('aiWorking')}</p>`;
  try {
    const r = await Ajuda.correct(text); box.innerHTML = '';
    const note = [r.changes.length ? r.changes.slice(0, 6).map(([a, c]) => `«${a}» → «${c}»`).join('\n') : r.doubts.length ? '' : t('aiFine'), r.doubts.length ? t('aiDoubt', { n: r.doubts.map(d => `«${d}»`).join(', ') }) : ''].filter(Boolean).join('\n');
    aiOption(r.text, note);
  } catch (ex) { box.innerHTML = `<p class="error">${t(ex.message === 'massa_seguit' ? 'errors.massa_seguit' : 'aiFail')}</p>`; }
}));

// ── Música (opcional, apagada d'entrada) ──
const Musica = window.W27Musica;
$('#music-btn').addEventListener('click', e => e.currentTarget.setAttribute('aria-pressed', Musica.toggle()));

function notFound() { show('notfound'); sky.look('canillo', COLORS[0], 'brillant'); sky.setWishes([]); sky.onTap(null); }

// ── Inici ───────────────────────────────────────────────────────────────────────────────
applyTexts();
if (state.publicId && state.token) loadOwner();
else if (state.publicId) visitor();
else if (location.hash === '#crear') createView();
else home();
startClock();
})();
