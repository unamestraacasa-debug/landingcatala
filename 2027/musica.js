/* Música de la nit: una caixeta de música original, feta amb el navegador (cap fitxer, cap dret d'autor).
   W27Musica.toggle() l'encén o l'apaga · .star() fa sonar les campanetes en posar una estrella · .reveal() en obrir els desitjos. */
window.W27Musica = (() => {
  const BEAT = .46, M = n => 440 * 2 ** ((n - 69) / 12);
  // Vals lent en re major. Cada compàs: [baix, arpegi, arpegi] i melodia [nota, temps, durada] (nota MIDI)
  const BARS = [
    { c: [50, 62, 66], m: [[81, 0], [78, 2]] }, { c: [47, 59, 62], m: [[74, 0], [78, 1], [81, 2]] },
    { c: [43, 59, 62], m: [[83, 0], [81, 2]] }, { c: [45, 57, 61], m: [[76, 0]] },
    { c: [50, 62, 66], m: [[78, 0], [81, 1], [86, 2]] }, { c: [47, 59, 62], m: [[85, 0], [81, 2]] },
    { c: [43, 59, 62], m: [[83, 0], [79, 1], [76, 2]] }, { c: [45, 57, 61], m: [[78, 0], [76, 2]] },
    { c: [43, 59, 62], m: [[79, 0], [83, 1], [86, 2]] }, { c: [45, 57, 64], m: [[85, 0], [81, 2]] },
    { c: [42, 57, 62], m: [[81, 0], [78, 1], [74, 2]] }, { c: [47, 59, 66], m: [[78, 0]] },
    { c: [43, 59, 62], m: [[74, 0], [76, 1], [79, 2]] }, { c: [45, 57, 61], m: [[78, 0], [76, 1], [73, 2]] },
    { c: [50, 62, 66], m: [[74, 0]] }, { c: [50, 57, 62], m: [[86, 1], [90, 2]] }
  ];
  let ctx = null, out = null, timer = 0, bar = 0, next = 0, on = false;

  function bus(c, level) { // sortida amb una mica d'eco de vall
    const master = c.createGain(), dry = c.createGain(), wet = c.createGain(), rev = c.createConvolver(), lp = c.createBiquadFilter();
    const len = Math.floor(c.sampleRate * 2.8), buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
    rev.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 5200; master.gain.value = level; dry.gain.value = .8; wet.gain.value = .34;
    const input = c.createGain(); input.connect(dry); input.connect(rev); rev.connect(wet); dry.connect(lp); wet.connect(lp); lp.connect(master); master.connect(c.destination);
    return { input, master };
  }
  function pling(c, to, midi, at, vol, len = 2.2) { // una làmina de caixa de música
    const f = M(midi);
    for (const [k, v, d] of [[1, 1, 1], [2, .22, .6], [4.02, .13, .3], [6.8, .05, .12]]) {
      if (f * k > 9000) continue; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * v, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + len * d);
      o.connect(g); g.connect(to); o.start(at); o.stop(at + len * d + .05);
    }
  }
  function writeBar(c, to, b, at) {
    const { c: [bass, a1, a2], m } = BARS[b % BARS.length], soft = b % 32 >= 16 ? .8 : 1;
    pling(c, to, bass, at, .3, 3); pling(c, to, a1, at + BEAT, .13); pling(c, to, a2, at + BEAT * 2, .13);
    m.forEach(([n, t]) => pling(c, to, n, at + t * BEAT + .012, .34 * soft, 2.6));
  }
  function schedule() { while (next < ctx.currentTime + 1.6) { writeBar(ctx, out.input, bar++, next); next += BEAT * 3; } }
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
  const run = (notes, gap, vol) => { if (on && ctx) notes.forEach((n, i) => pling(ctx, out.input, n, ctx.currentTime + .02 + i * gap, vol, 1.8)); };
  return {
    get on() { return on; },
    toggle() { if (on) stop(); else start(); return on; },
    star() { run([86, 90, 93], .07, .26); },
    reveal() { run([74, 78, 81, 86, 90, 93, 98], .13, .3); },
    async render(seconds) { // per escoltar-la com a fitxer
      const c = new OfflineAudioContext(2, 44100 * seconds, 44100), b = bus(c, .5); let t = .15, i = 0;
      while (t < seconds - 3.2) { writeBar(c, b.input, i++, t); t += BEAT * 3; } return c.startRendering();
    }
  };
})();
