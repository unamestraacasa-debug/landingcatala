/* So de les estrelles: espurnes i campanetes sobre un fons suau, fet amb el navegador (cap fitxer, cap dret d'autor).
   W27Musica.toggle() l'encén o l'apaga · .star() fa sonar les campanetes en posar una estrella · .reveal() en obrir els desitjos. */
window.W27Musica = (() => {
  const M = n => 440 * 2 ** ((n - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
  // Fons molt suau que canvia cada 9 segons; a sobre, espurnes de vidre repartides per tot el cel
  const LEN = 9, PADS = [[50, 57, 64, 66], [47, 54, 62, 66], [43, 50, 59, 66], [45, 52, 59, 64]];
  const HIGH = [86, 88, 90, 93, 95, 98, 100, 102, 105]; // pentatònica de re: qualsevol combinació sona bé
  let ctx = null, out = null, timer = 0, bar = 0, next = 0, on = false;

  function bus(c, level) { // sortida amb una mica d'eco de vall
    const master = c.createGain(), dry = c.createGain(), wet = c.createGain(), rev = c.createConvolver(), lp = c.createBiquadFilter();
    const len = Math.floor(c.sampleRate * 3.6), buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
    rev.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 11000; master.gain.value = level; dry.gain.value = .8; wet.gain.value = .6;
    const input = c.createGain(); input.connect(dry); input.connect(rev); rev.connect(wet); dry.connect(lp); wet.connect(lp); lp.connect(master); master.connect(c.destination);
    return { input, master };
  }
  function pling(c, to, midi, at, vol, len = 1.8, pan = 0) { // una espurna de vidre
    const f = M(midi), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = pan; p.connect(to);
    for (const [k, v, d] of [[1, 1, 1], [2.756, .28, .45], [5.404, .1, .2]]) {
      if (f * k > 13000) continue; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * v, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + len * d);
      o.connect(g); g.connect(p); o.start(at); o.stop(at + len * d + .05);
    }
  }
  function pad(c, to, notes, at) {
    for (const n of notes) for (const det of [-4, 4]) {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = M(n); o.detune.value = det; o.type = 'sine';
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.032, at + 4); g.gain.linearRampToValueAtTime(.026, at + LEN - 1); g.gain.linearRampToValueAtTime(0, at + LEN + 4);
      o.connect(g); g.connect(to); o.start(at); o.stop(at + LEN + 4.1);
    }
  }
  function shower(c, to, at, up = Math.random() < .6, vol = .06) { // una estrella fugaç: cortina de campanetes
    const n = Math.round(rnd(11, 17)), dir = pick([-1, 1]);
    for (let i = 0; i < n; i++) { const u = i / (n - 1), k = Math.round((up ? u : 1 - u) * (HIGH.length - 1)); pling(c, to, HIGH[k] + (i % 2 ? 0 : 12), at + i * rnd(.05, .075), vol * (.5 + .5 * Math.sin(Math.PI * u)), 1.5, dir * (u * 1.6 - .8)); }
  }
  function writeBar(c, to, b, at) {
    pad(c, to, PADS[b % PADS.length], at);
    for (let t = rnd(0, .4); t < LEN; t += rnd(.12, .75)) { // espurneig: unes a prop, altres lluny
      const near = Math.random() < .22; pling(c, to, pick(HIGH) + (near ? 0 : pick([0, 12])), at + t, near ? rnd(.09, .13) : rnd(.018, .05), near ? 2.6 : rnd(.5, 1.3), rnd(-.9, .9));
      if (near && Math.random() < .5) pling(c, to, pick(HIGH), at + t + rnd(.09, .16), .06, 2, rnd(-.9, .9));
    }
    shower(c, to, at + rnd(3, 6.5)); if (b === 0) shower(c, to, at + .1, true, .08);
  }
  function schedule() { while (next < ctx.currentTime + 2) { writeBar(ctx, out.input, bar++, next); next += LEN; } }
  function start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!ctx) { ctx = new AC(); out = bus(ctx, .5); }
    ctx.resume(); on = true; bar = 0; next = ctx.currentTime + .12;
    out.master.gain.cancelScheduledValues(ctx.currentTime); out.master.gain.setTargetAtTime(.5, ctx.currentTime, .1);
    schedule(); clearInterval(timer); timer = setInterval(schedule, 500); return true;
  }
  function stop() { on = false; clearInterval(timer); if (ctx) { out.master.gain.setTargetAtTime(0, ctx.currentTime, .12); const c = ctx; ctx = null; setTimeout(() => c.close(), 700); } }
  // En canviar d'app o de pestanya, la música calla i després continua
  document.addEventListener('visibilitychange', () => {
    if (!on || !ctx) return;
    if (document.hidden) { clearInterval(timer); ctx.suspend(); } else { ctx.resume(); next = Math.max(next, ctx.currentTime + .1); clearInterval(timer); timer = setInterval(schedule, 500); }
  });
  return {
    get on() { return on; },
    toggle() { if (on) stop(); else start(); return on; },
    star() { if (on && ctx) shower(ctx, out.input, ctx.currentTime + .02, true, .13); },
    reveal() { if (on && ctx) for (let i = 0; i < 6; i++) shower(ctx, out.input, ctx.currentTime + .05 + i * .55, i % 2 === 0, .11); },
    async render(seconds) { // per escoltar-la com a fitxer
      const c = new OfflineAudioContext(2, 44100 * seconds, 44100), b = bus(c, .5); let t = .15, i = 0;
      while (t < seconds) { writeBar(c, b.input, i++, t); t += LEN; } return c.startRendering();
    }
  };
})();
