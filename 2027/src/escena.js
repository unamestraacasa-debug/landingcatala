/* «El meu 2027» · estrelles en 3D sobre els cels de les parròquies.
   El paisatge és sempre la fotografia original (backgrounds/<parròquia>/cel.webp): aquí només hi ha les
   estrelles dels desitjos, l'estrella principal i els focs, sobre un fons transparent.
   Es compila a ../escena3d.js amb:  npm i three@0.188 esbuild && npx esbuild src/escena.js --bundle --minify --format=iife --outfile=escena3d.js  */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FOV = 50, CAM_Z = 22, CAM_Y = 2.5, TAN = Math.tan(FOV * Math.PI / 360);
const C = h => new THREE.Color(h);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const PHOTO = 1672 / 941, LAND = .265; // proporció de les fotografies i part que ocupa el paisatge

// Estrella plegada: cada aresta puja cap al centre, com un paper d'origami.
function foldedStar(points, depth = .2) {
  const pos = [], n = points.length;
  for (const side of [1, -1]) for (let i = 0; i < n; i++) {
    const a = points[i], b = points[(i + 1) % n]; // el contorn va en sentit horari
    const tri = side > 0 ? [b, a] : [a, b];
    pos.push(0, 0, depth * side, tri[0][0], tri[0][1], 0, tri[1][0], tri[1][1], 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
function flareTexture() { // llum en forma d'estel, no pas un disc
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d'), im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const u = (i - 63.5) / 63.5, v = (j - 63.5) / 63.5, r = Math.hypot(u, v), fade = Math.max(0, 1 - r);
    const cross = .022 / (Math.abs(u) + .022) * Math.exp(-Math.abs(v) * 2.6) + .022 / (Math.abs(v) + .022) * Math.exp(-Math.abs(u) * 3.4);
    const a = clamp((cross * .75 + Math.exp(-r * r * 11) * .42) * fade, 0, 1), k = (j * s + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = a * 255;
  }
  x.putImageData(im, 0, 0); return new THREE.CanvasTexture(cv);
}

// ── Escena ──────────────────────────────────────────────────────────────────────────────
function create({ canvas, outline, shapes, reduce = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .5, 400);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();

  let W = 1, H = 1, ratio = 1;
  // b: on acaba la fotografia (0 dalt, 1 baix) · y0: on comencen les estrelles · main: l'estrella principal.
  // El límit de sota (y1) es calcula perquè cap estrella tapi el paisatge.
  const VIEWS = {
    base: { b: .585, y0: .1, main: .15 },
    sheet: { b: .5, y0: .095, main: .13 },
    story: { b: .7, y0: .275, main: .318 },
    card: { b: 1, y0: .1, main: .12 }
  };
  const stage = () => Math.min(W, H * .6 > 600 ? H * .6 : 600);
  VIEWS.write = { ...VIEWS.sheet };
  const fit = v => ({ ...v, y1: v.y1 ?? Math.max(v.y0 + .07, v.b - LAND * PHOTO * stage() / H - .03) });
  let shown = false; let name = 'base', target = fit(VIEWS.base); const fr = { ...target };

  scene.add(new THREE.HemisphereLight('#DCE6FF', '#22335F', 1.1)); const sun = new THREE.DirectionalLight('#FFF1D6', 2.6); sun.position.set(-14, 16, 18); scene.add(sun);

  // Estrelles
  const geos = Object.fromEntries(shapes.map(k => [k, foldedStar(outline(k))])), flare = flareTexture();
  const makeStar = (kind, hex) => {
    const g = new THREE.Group(), c = C(hex), pale = hex.toLowerCase() === '#ffffff';
    const mat = new THREE.MeshStandardMaterial({ color: c, metalness: .5, roughness: .28, envMap: env, envMapIntensity: 1.15, emissive: c, emissiveIntensity: pale ? .22 : .34, flatShading: true, fog: false, transparent: true });
    const mesh = new THREE.Mesh(geos[kind] || geos.brillant, mat);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: flare, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5, fog: false }));
    halo.scale.setScalar(4.4); g.add(halo, mesh); g.userData = { mesh, mat, halo }; return g;
  };
  const drop = g => { g.userData.mat.dispose(); g.userData.halo.material.dispose(); scene.remove(g); };
  let wishes = [], main = null, marker = null, litCount = Infinity, opened = false;

  // Partícules (focs, cues i espurnes): es veuen també a l'estany
  const P = 1600, pp = new Float32Array(P * 3), pc = new Float32Array(P * 4), pv = new Float32Array(P * 3), pl = new Float32Array(P), pd = new Float32Array(P), pg = new Float32Array(P); let pi = 0;
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pGeo.setAttribute('c', new THREE.BufferAttribute(pc, 4));
  const partU = { r: { value: 1 } };
  const parts = new THREE.Points(pGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: partU,
    vertexShader: 'attribute vec4 c; varying vec4 k; uniform float r; void main(){ k = c; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = c.a > 0. ? r * 150. / -m.z * (.45 + .55 * c.a) : 0.; }',
    fragmentShader: 'varying vec4 k; void main(){ vec2 p = abs(gl_PointCoord - .5) * 2.; float a = clamp(.12 / (p.x + .1) * (1. - p.y) + .12 / (p.y + .1) * (1. - p.x) - .1, 0., 1.) * (1. - max(p.x, p.y)); gl_FragColor = vec4(k.rgb, a * k.a); }' }));
  parts.frustumCulled = false; scene.add(parts);
  const emit = (x, y, z, vx, vy, vz, c, life, grav) => { const i = pi; pi = (pi + 1) % P; pp.set([x, y, z], i * 3); pv.set([vx, vy, vz], i * 3); pc.set([c.r, c.g, c.b, 1], i * 4); pl[i] = 1; pd[i] = 1 / life; pg[i] = grav; };
  const burst = (pos, colors, n = 90, power = 5) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), s = power * (.75 + Math.random() * .35); emit(pos.x, pos.y, pos.z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s, C(colors[i % colors.length]), 1.1 + Math.random() * .9, 2.2); }
  };

  // ── Enquadrament ──────────────────────────────────────────────────────────────────────
  const aspectX = () => W / H;
  function frame() { cam.aspect = W / H; cam.updateProjectionMatrix(); }
  // En pantalles amples les estrelles ocupen una franja central
  const band = () => { const w = stage(); return [(W - w) / 2 + w * .075, (W + w) / 2 - w * .075]; };
  function spot(s, f) { // de 0..1 a píxels, sense tapar l'estrella principal
    const [x0, x1] = band(); let x = x0 + s.x * (x1 - x0), y = (f.y0 + s.y * (f.y1 - f.y0)) * H;
    const dx = x - W / 2, dy = y - f.main * H, R = unit() * 38, d = Math.hypot(dx, dy);
    if (d < R) { const a = d < 1 ? 1 : Math.atan2(dy, dx); x = W / 2 + Math.cos(a) * R; y = f.main * H + Math.abs(Math.sin(a) * R) * (dy < 0 ? -1 : 1); if (y < f.y0 * H * .85) { y = f.main * H; x = W / 2 + (dx < 0 ? -R : R); } }
    return [x, y];
  }
  const unit = () => clamp(Math.min(stage(), H * .62) / 390, .8, 6); // escala de les mides en píxels
  function toWorld(px, py, z, f, out) {
    const d = CAM_Z - z, k = d * TAN;
    return out.set((px / W * 2 - 1) * k * aspectX(), CAM_Y + (.5 - py / H) * 2 * k, z);
  }
  const pxSize = (px, z, f) => px / H * 2 * (CAM_Z - z) * TAN;
  const tmp = new THREE.Vector3();
  // Reparteix les estrelles per tot el cel: surten d'on les ha posat cada amic i s'empenyen fins que queden ben escampades.
  // El càlcul és sempre el mateix per a les mateixes estrelles; no fa servir l'atzar.
  const relax = (list) => {
    const f = target, [x0, x1] = band(), y0 = f.y0 * H, y1 = f.y1 * H, U = unit(), n = list.length; if (!n) return;
    const ideal = Math.sqrt((x1 - x0) * (y1 - y0) / (n + 1.5)), min = clamp(ideal * .98, 14 * U, 92 * U), R = Math.max(38 * U, Math.min(min, 58 * U));
    const pts = list.map((s, i) => { const p = spot(s, f); return [p[0] + (hash(i, 71) - .5) * 22, p[1] + (hash(i, 72) - .5) * 22]; });
    const mx = W / 2, my = f.main * H;
    for (let it = 0; it < 200; it++) {
      const far = it < 110, reach = far ? min * 1.4 : min, push = far ? .09 : .35; // primer s'escampen, després s'ajusten
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        for (let j = 0; j < i; j++) {
          const b = pts[j]; let dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy); if (d >= reach) continue;
          if (d < .01) { dx = hash(i, j) - .5; dy = .5; d = Math.hypot(dx, dy); }
          const m = (reach - d) * push / d; a[0] += dx * m; a[1] += dy * m; b[0] -= dx * m; b[1] -= dy * m;
        }
        const dx = a[0] - mx, dy = a[1] - my, d = Math.hypot(dx, dy) || 1; if (d < R) { a[0] += dx / d * (R - d); a[1] += dy / d * (R - d); }
      }
      const e = min * .42; // les vores també empenyen, perquè no s'hi enganxin
      for (const p of pts) {
        if (far) { p[0] += (Math.max(0, x0 + e - p[0]) - Math.max(0, p[0] - x1 + e)) * .12; p[1] += (Math.max(0, y0 + e - p[1]) - Math.max(0, p[1] - y1 + e)) * .12; }
        if (name !== 'story' && p[0] < 108 && p[1] < 82) p[1] += (82 - p[1]) * .5; // el logotip
        p[0] = clamp(p[0], x0, x1); p[1] = clamp(p[1], y0, y1);
      }
    }
    // un punt d'irregularitat, perquè no facin fileres
    pts.forEach((p, i) => { p[0] = clamp(p[0] + (hash(i, 73) - .5) * min * .24, x0, x1); p[1] = clamp(p[1] + (hash(i, 74) - .5) * min * .34, y0, y1); });
    list.forEach((s, i) => { const q = pts[i]; s.u = (q[0] - x0) / (x1 - x0); s.v = (q[1] - y0) / (y1 - y0 || 1); });
  };

  // ── Animació ──────────────────────────────────────────────────────────────────────────
  let time = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, slow = 0, frames = 0, running = true, still = false;
  const starPx = () => clamp(12 - wishes.length * .05, 7, 12) * unit();
  function placeStar(g, x, y, z, size, f, spin) {
    toWorld(x, y, z, f, g.position); g.scale.setScalar(pxSize(size, z, f));
    const m = g.userData.mesh; m.rotation.set(Math.sin(spin * .7 + 1) * .22, Math.sin(spin) * .62, Math.sin(spin * .43) * .1);
  }
  function update(dt) {
    const f = fr;
    partU.r.value = ratio * unit();
    if (main) { placeStar(main, W / 2, f.main * H, 2, 23 * unit() * (1 + Math.sin(time * 1.1) * .025), f, time * .55); main.userData.halo.material.opacity = .62 + Math.sin(time * 1.7) * .1; }
    const s0 = starPx();
    wishes.forEach((s, i) => {
      const g = s.g; let [x, y] = spot({ x: s.u ?? s.x, y: s.v ?? s.y }, f), k = 1, a = 1; const z = 4 - hash(i, 31) * 7, spin = time * (.5 + hash(i, 32) * .4) + i * 1.9;
      const lit = i < litCount;
      if (s.t0 !== undefined) { // arriba volant des de baix
        const u = clamp((time - s.t0) / 1.7, 0, 1), e = ease(u);
        if (time < s.t0) { g.visible = false; return; }
        g.visible = true; const bx = W * .5, by = H * 1.02;
        x = bx + (x - bx) * e + Math.sin(e * Math.PI) * W * .16 * (x < bx ? 1 : -1); y = by + (y - by) * e; k = 2.5 - 1.5 * e;
        placeStar(g, x, y, z, s0 * k, f, spin); g.userData.mesh.rotation.y += (1 - e) * 9;
        if (!reduce) for (let q = 0; q < 2; q++) emit(g.position.x, g.position.y, z, (Math.random() - .5) * .7, (Math.random() - .5) * .7, 0, C(s.color), .9, .8);
        if (u >= 1) { delete s.t0; burst(g.position, [s.color, '#FFFFFF', '#F6C86B'], 70, 2.6); }
        g.userData.halo.material.opacity = .8; return;
      }
      if (!lit) a = .32;
      if (s.pop) { const u = clamp((time - s.pop) / .8, 0, 1); k = 1 + Math.sin(u * Math.PI) * .9; if (u >= 1) s.pop = 0; }
      placeStar(g, x, y + Math.sin(time * .7 + i) * 2.2 * unit(), z, s0 * k * (opened && lit ? 1.12 : 1), f, spin);
      g.userData.mat.opacity = a; g.userData.halo.material.opacity = a * (.36 + .16 * Math.sin(time * 1.3 + i * 2.1)) * (opened ? 1.35 : 1);
    });
    if (marker) { const [x, y] = spot(marker, f); placeStar(marker.g, x, y, 5, 18 * unit() * (1 + Math.sin(time * 3) * .05), f, time * 1.1); marker.g.userData.halo.material.opacity = .75; }
    for (let i = 0; i < P; i++) { if (pl[i] <= 0) { if (pc[i * 4 + 3]) pc[i * 4 + 3] = 0; continue; } pl[i] -= pd[i] * dt; const q = i * 3, dr = Math.pow(.32, dt); pv[q] *= dr; pv[q + 1] = pv[q + 1] * dr - pg[i] * dt; pv[q + 2] *= dr; pp[q] += pv[q] * dt; pp[q + 1] += pv[q + 1] * dt; pp[q + 2] += pv[q + 2] * dt; pc[i * 4 + 3] = Math.max(0, pl[i]); }
    pGeo.attributes.position.needsUpdate = pGeo.attributes.c.needsUpdate = true;
  }
  function draw() { frame(); cam.position.set(px * .55, CAM_Y + py * .25, CAM_Z); renderer.render(scene, cam); }
  function loop(now) {
    if (!running) return; requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || .016); 
    if (document.hidden || scrollY > innerHeight * 1.4) { last = now; return; }
    if (reduce && still && now - last < 400) return;
    last = now; time += reduce ? 0 : dt;
    const k = reduce ? 1 : 1 - Math.pow(.004, dt);
    for (const q in fr) fr[q] += (target[q] - fr[q]) * k;
    if (!reduce) { tx += (Math.sin(time * .13) * .35 - tx) * .002; px += (tx - px) * .05; py += (ty - py) * .05; }
    update(dt); draw(); still = true; if (!shown) { shown = true; canvas.classList.add('on'); }
    // Si el mòbil va just, baixem la resolució en lloc de perdre fluïdesa
    if (++frames > 40 && ratio > 1) { slow = slow * .95 + (dt > .03 ? .05 : 0); if (slow > .6) { ratio = Math.max(1, ratio - .5); renderer.setPixelRatio(ratio); slow = 0; frames = 0; } }
  }
  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; ratio = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); target = fit(VIEWS[name]); relax(wishes); still = false; }
  // Una foto de l'escena a la mida que calgui (stories, targeta, miniatures)
  function snapshot(w, h, viewName, { stars = true } = {}) {
    const keep = [W, H, ratio, { ...fr }, px, py, target, opened, litCount];
    W = w; H = h; target = fit(VIEWS[viewName]); Object.assign(fr, target); ratio = 1; px = py = 0; litCount = Infinity;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); relax(wishes);
    const vis = [main, ...wishes.map(s => s.g)].map(g => g && [g, g.visible]);     if (marker) marker.g.visible = false; parts.visible = false;
    const t0 = wishes.map(s => s.t0); wishes.forEach(s => delete s.t0);
    update(0); if (stars !== true) vis.forEach((q, i) => q && (i || stars !== 'main') && (q[0].visible = false)); draw();
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(canvas, 0, 0);
    vis.forEach(q => q && (q[0].visible = q[1])); wishes.forEach((s, i) => { if (t0[i] !== undefined) s.t0 = t0[i]; });
    if (marker) marker.g.visible = true; parts.visible = true;
    let f; [W, H, ratio, f, px, py, target, opened, litCount] = keep; Object.assign(fr, f);
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); relax(wishes); update(0); draw();
    return cv;
  }

  new ResizeObserver(() => { if (Math.abs(canvas.clientWidth - W) > 1 || Math.abs(canvas.clientHeight - H) > 1) resize(); }).observe(canvas);
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; ty = -(e.clientY / innerHeight - .5) * 2; }, { passive: true });
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma !== null) { tx = clamp(e.gamma / 28, -1, 1); ty = clamp((e.beta - 45) / 40, -1, 1); } });
  resize(); requestAnimationFrame(loop);

  const project = g => { tmp.copy(g.position).project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };
  const setMain = (kind, color) => { if (main) drop(main); main = makeStar(kind, color); scene.add(main); still = false; };
  return {
    look(color, kind) { setMain(kind, color); },
    view(v, own) { name = v; if (own) Object.assign(VIEWS[v], own); target = fit(VIEWS[v]); relax(wishes); still = false; if (reduce) Object.assign(fr, target); },
    setWishes(list, fresh = 0) {
      wishes.forEach(s => drop(s.g)); opened = false; litCount = Infinity;
      wishes = list.map((s, i) => ({ ...s, src: s, g: makeStar(s.shape || shapes[i % shapes.length], s.color) }));
      wishes.forEach((s, i) => { scene.add(s.g); if (!reduce && i >= list.length - fresh) { s.t0 = time + .9 + (i - list.length + fresh) * .55; s.g.visible = false; } }); relax(wishes); still = false;
    },
    addWish(s) { const w = { ...s, src: s, g: makeStar(s.shape, s.color) }; if (!reduce) { w.t0 = time + .15; w.g.visible = false; } wishes.push(w); scene.add(w.g); relax(wishes); },
    setMarker(m) { if (marker) { drop(marker.g); marker = null; } if (m) { marker = { ...m, g: makeStar(m.shape, m.color) }; scene.add(marker.g); } still = false; },
    sparkle() { if (marker) burst(marker.g.position, [marker.color, '#FFFFFF'], 40, 1.8); },
    hit(x, y) { let best = -1, bd = (26 * unit()) ** 2; wishes.forEach((s, i) => { const p = project(s.g), d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) wishes[best].pop = time || .001; return best >= 0 ? wishes[best].src : null; },
    place(x, y) { const [x0, x1] = band(), f = target; const u = (x - x0) / (x1 - x0), w = (y / H - f.y0) / (f.y1 - f.y0); return { x: clamp(u, .02, .98), y: clamp(w, .02, .98) }; },
    locate(i) { return wishes[i] ? project(wishes[i].g) : null; },
    fireworks(n = 6) { if (reduce) return; const pal = [['#F6C86B', '#FFF3D0'], ['#F28B6B', '#FFD9C9'], ['#A7B6E8', '#FFFFFF'], ['#7FE3C4', '#FFFFFF'], ['#F7A8D8', '#FFFFFF']]; for (let k = 0; k < n; k++) setTimeout(() => burst(toWorld(W * (.18 + Math.random() * .64), H * fr.y1 * (.3 + Math.random() * .6), -7, fr, new THREE.Vector3()), pal[k % pal.length], 110, 6 + Math.random() * 2.5), k * 420); },
    dim() { litCount = 0; opened = true; }, full() { litCount = Infinity; },
    reveal(done) { opened = true; litCount = 0; this.fireworks(9); const n = wishes.length, step = () => { if (wishes[litCount]) { wishes[litCount].pop = time; burst(wishes[litCount].g.position, [wishes[litCount].color, '#fff'], 26, 1.6); } litCount++; if (litCount < n) setTimeout(step, Math.max(70, 2600 / n)); else { litCount = Infinity; done && done(); } }; setTimeout(step, 900); },
    snapshot,
  };
}
window.Escena3D = { create };
