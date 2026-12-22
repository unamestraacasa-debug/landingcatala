/* Formes de les estrelles (puntes fines, cap cercle). Les comparteixen l'escena 3D i les imatges.
   outline(kind) torna el contorn com a punts [x, y] amb la y cap amunt i radi 1. */
window.W27Formes = (() => {
  const rays8 = (diag, hor = 1) => [[90, 1], [45, diag], [0, hor], [-45, diag], [-90, 1], [-135, diag], [180, hor], [135, diag]];
  const x4 = [[135, 1], [45, 1], [-45, 1], [-135, 1]];
  // v: radi de la vall entre raigs · corba: costats enfonsats cap al centre
  const DEF = {
    brillant: { rays: rays8(.8), v: .15 },
    fina: { rays: rays8(.48), v: .12 },
    rosa: { rays: rays8(.6), v: .22 },
    creu: { rays: x4, v: .22 },
    estel8: { rays: rays8(.88), v: .2 },
    espurna: { rays: x4, corba: .16 },
    guspira: { rays: [[90, 1], [54, .6], [18, .95], [-18, .55], [-54, .92], [-90, .6], [-126, .92], [-162, .55], [162, .95], [126, .6]], v: .2 },
    estel: { rays: [[90, 1], [0, .74], [-90, 1], [180, .74]], corba: .05 },
    compas: { rays: rays8(.48, .86), v: .24 }
  };
  const pt = (a, r) => [Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r];
  const cache = {};
  function outline(kind) {
    if (!DEF[kind]) kind = 'brillant';
    if (cache[kind]) return cache[kind];
    const { rays, v, corba } = DEF[kind], out = [], n = rays.length;
    rays.forEach(([a, r], i) => {
      const [a2, r2] = rays[(i + 1) % n];
      let d = a2 - a; while (d > 0) d -= 360; while (d < -360) d += 360;
      const A = pt(a, r), mid = a + d / 2;
      out.push(A);
      if (corba) {
        const B = pt(a2, r2), K = pt(mid, corba);
        for (let k = 1; k < 6; k++) { const u = k / 6, w = 1 - u; out.push([w * w * A[0] + 2 * w * u * K[0] + u * u * B[0], w * w * A[1] + 2 * w * u * K[1] + u * u * B[1]]); }
      } else out.push(pt(mid, v));
    });
    return (cache[kind] = out);
  }
  return { list: Object.keys(DEF), outline };
})();
