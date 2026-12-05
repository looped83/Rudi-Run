/*
 * Rudi Runs – zone 4/10 (ZN[3]): Alexanderplatz – Christmas market under the TV tower.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zAlex(port) {
  let bl = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.12, G * 0.3, FC);
    const ph = (G * 0.55) | 0;
    g.fillStyle = '#34306c';
    g.fillRect(330, G - ph, 28, ph);
    for (let y = G - ph + 3; y < G - 3; y += 3)
      for (let xx = 332; xx < 356; xx += 2) {
        g.fillStyle = rnd() < 0.18 ? '#c9a860' : '#4a4390';
        g.fillRect(xx, y, 1, 1);
      }
    bl.push([344, G - ph - 3]);
    const rh = (G * 0.32) | 0;
    g.fillStyle = '#43305a';
    g.fillRect(470, G - rh, 10, rh);
    g.fillRect(450, G - rh * 0.42, 50, rh * 0.42);
    g.fillRect(474, G - rh - 6, 2, 6);
    g.fillStyle = '#ffd27a';
    g.fillRect(473, G - rh + 4, 4, 3);
    for (let i = 452; i < 498; i += 4) {
      g.fillStyle = rnd() < 0.4 ? '#c9a860' : '#5a4070';
      g.fillRect(i, G - rh * 0.42 + 3, 2, 3);
    }
    bl.push(tower(g, 200, (G * 0.93) | 0, '#3d3678'));
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const lc = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'];
    const HS = ['GLÜHWEIN', 'CREPES', 'MANDELN', 'PUNSCH', 'LEBKUCHEN', 'KARTOFFEL', 'WAFFELN'];
    let hi_ = 0;
    for (let p = 6; p < 480; p += 44) {
      if (p > 340 && p < 430) continue;
      g.fillStyle = '#3e2618';
      g.beginPath();
      g.moveTo(p + 32, G - 18);
      g.lineTo(p + 36, G - 20);
      g.lineTo(p + 36, G - 1);
      g.lineTo(p + 32, G);
      g.fill();
      g.fillStyle = '#5a3a2a';
      g.fillRect(p, G - 18, 32, 18);
      g.fillStyle = '#4a2e22';
      for (let i = p + 3; i < p + 32; i += 4) g.fillRect(i, G - 18, 1, 18);
      g.fillStyle = '#2a1a20';
      for (let k = 0; k < 9; k++) g.fillRect(p + 16 - k * 2 - 2, G - 27 + k, k * 4 + 4, 1);
      g.fillStyle = SN;
      for (let k = 0; k < 9; k++) {
        g.fillRect(p + 16 - k * 2 - 2, G - 27 + k, 2, 1);
        g.fillRect(p + 16 + k * 2, G - 27 + k, 2, 1);
      }
      g.fillRect(p + 14, G - 28, 4, 1);
      g.fillStyle = '#ffd27a';
      g.fillRect(p + 4, G - 13, 24, 7);
      g.fillStyle = '#f6b955';
      g.fillRect(p + 4, G - 8, 24, 2);
      for (let i = p + 6; i < p + 27; i += 4) {
        g.fillStyle = lc[((i / 4) | 0) % 4];
        g.fillRect(i, G - 11, 2, 3);
      }
      for (let i = 0; i < 26; i += 2) {
        g.fillStyle = (i / 2) % 2 ? '#fff' : '#d8343a';
        g.fillRect(p + 3 + i, G - 15, 2, 2);
      }
      {
        const tx = HS[hi_++ % HS.length],
          tw = txtW(tx, 0.5),
          sw = tw + 3;
        g.fillStyle = '#8a1a1a';
        g.fillRect(p + 16 - sw / 2, G - 23, sw, 3.5);
        pxText(g, tx, p + 16 - tw / 2, G - 22.25, '#ffd27a', 0.5, 'rgba(255,210,122,.2)');
      }
      for (let k = 0; k < 9; k += 2) {
        g.fillStyle = lc[k % 4];
        g.fillRect(p + 16 - k * 2 - 2, G - 26 + k, 1, 1);
        g.fillStyle = lc[(k + 1) % 4];
        g.fillRect(p + 17 + k * 2, G - 26 + k, 1, 1);
      }
    }
    {
      const kx = 130,
        kw = 150,
        kh = Math.min(G * 0.42, 90) | 0,
        kt = G - 18 - kh;
      g.fillStyle = '#4a4070';
      g.fillRect(kx, kt, kw, kh + 18);
      relief(g, kx, kt, kw, kh, 14, Math.max(3, (kh / 11) | 0), 5, 4, 0.55);
      g.fillStyle = '#2a2450';
      g.fillRect(kx + kw / 2 - 22, kt - 7, 44, 7);
      pxText(
        g,
        'KAUFHAUS',
        kx + kw / 2 - txtW('KAUFHAUS', 0.75) / 2,
        kt - 5.6,
        '#ffffff',
        0.75,
        'rgba(180,220,255,.35)',
      );
      g.fillStyle = SN;
      g.fillRect(kx + kw / 2 - 22, kt - 7.5, 44, 0.6);
    }
    const tx = 385,
      th = Math.min(66, G * 0.42) | 0;
    g.fillStyle = '#3a2020';
    g.fillRect(tx - 2, G - 8, 4, 8);
    for (let r = 0; r < th - 8; r++) {
      const w = (((r + 1) / (th - 8)) * 26) | 0,
        y = G - th + r;
      g.fillStyle = r % 6 < 2 ? '#2a6a48' : '#1f5a3c';
      g.fillRect(tx - (w >> 1), y, w | 1, 1);
      if (rnd() < 0.35 && w > 3) {
        g.fillStyle = lc[(rnd() * 4) | 0];
        g.fillRect((tx - (w >> 1) + rnd() * w) | 0, y, 1, 1);
      }
      if (r % 6 === 0) {
        g.fillStyle = SN;
        g.fillRect(tx - (w >> 1), y, 2, 1);
        g.fillRect(tx + (w >> 1) - 1, y, 2, 1);
      }
    }
    g.fillStyle = '#ffd27a';
    g.fillRect(tx - 1, G - th - 3, 3, 3);
    g.fillRect(tx, G - th - 5, 1, 7);
    g.fillRect(tx - 3, G - th - 2, 7, 1);
  });
  const near = layer(384, H, (g) => {
    for (const p of [50, 242]) lampGlow(g, p, G - 46);
    const lc = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'];
    for (const [a, b] of [
      [52, 244],
      [244, 436],
    ])
      for (let i = 0; i <= 40; i++) {
        const xx = a + ((b - a) * i) / 40,
          yy = G - 44 + Math.sin((i / 40) * Math.PI) * 14;
        if (xx < 384) {
          g.fillStyle = i % 2 ? '#1d1c40' : lc[((i / 2) | 0) % 4];
          g.fillRect(xx | 0, yy | 0, 1, 1);
        }
      }
    for (let i = 0; i <= 40; i++) {
      const xx = -140 + (192 * i) / 40,
        yy = G - 44 + Math.sin((i / 40) * Math.PI) * 14;
      if (xx >= 0) {
        g.fillStyle = i % 2 ? '#1d1c40' : lc[((i / 2) | 0) % 4];
        g.fillRect(xx | 0, yy | 0, 1, 1);
      }
    }
    {
      const sx = 96;
      g.fillStyle = 'rgba(160,200,255,.28)';
      g.fillRect(sx, G - 17, 24, 15);
      g.fillStyle = '#3a3d4e';
      g.fillRect(sx - 1, G - 18, 26, 1.5);
      g.fillRect(sx, G - 17, 0.8, 17);
      g.fillRect(sx + 23.2, G - 17, 0.8, 17);
      g.fillStyle = '#f5c400';
      g.fillRect(sx + 4, G - 23, 7, 4);
      g.fillStyle = '#14163a';
      pxText(g, 'TRAM', sx + 4.6, G - 22.2, '#14163a', 0.5);
      g.fillStyle = '#6a5a7a';
      g.fillRect(sx + 3, G - 6, 18, 1.2);
      g.fillStyle = SN;
      g.fillRect(sx - 1, G - 18.6, 26, 0.7);
      g.fillStyle = 'rgba(255,240,200,.35)';
      g.fillRect(sx + 1, G - 16.5, 22, 0.8);
    }
    {
      const fx = 330;
      g.fillStyle = '#5a5c7a';
      g.beginPath();
      g.ellipse(fx, G - 2.5, 14, 3, 0, 0, 7);
      g.fill();
      g.fillStyle = '#c8d8f0';
      g.beginPath();
      g.ellipse(fx, G - 3.2, 12, 2, 0, 0, 7);
      g.fill();
      g.fillStyle = '#4a4c6a';
      g.fillRect(fx - 1.5, G - 14, 3, 11);
      g.fillStyle = '#8aa8d8';
      g.beginPath();
      g.ellipse(fx, G - 14, 6, 1.8, 0, 0, 7);
      g.fill();
      g.fillStyle = '#e8f4ff';
      for (let i = -5; i <= 5; i += 2) g.fillRect(fx + i, G - 13, 0.5, 2 + Math.abs(i) * 0.4);
      g.fillStyle = SN;
      g.beginPath();
      g.ellipse(fx, G - 14.8, 5.4, 1, 0, 0, 7);
      g.fill();
    }
    for (const p of [50, 242]) {
      g.fillStyle = '#2a2a50';
      g.fillRect(p + 1, G - 46, 2, 46);
      g.fillRect(p - 2, G - 48, 8, 2);
      g.fillRect(p, G - 3, 4, 3);
      g.fillStyle = '#ffe2a0';
      g.fillRect(p - 1, G - 46, 6, 1);
      g.fillStyle = SN;
      g.fillRect(p - 2, G - 49, 8, 1);
    }
    const wx = 150;
    g.fillStyle = '#3a3a60';
    g.fillRect(wx, G - 34, 3, 34);
    g.fillRect(wx - 6, G - 3, 15, 3);
    g.fillStyle = '#c9ccd6';
    g.fillRect(wx - 7, G - 44, 17, 9);
    for (let i = 0; i < 17; i += 2) {
      g.fillStyle = ['#5fd3ff', '#ffd27a', '#ff5fa2', '#b6ff5f'][((i / 2) | 0) % 4];
      g.fillRect(wx - 7 + i, G - 42, 1, 5);
    }
    g.fillStyle = SN;
    g.fillRect(wx - 7, G - 45, 17, 1);
    g.fillStyle = '#8a8cab';
    g.fillRect(wx + 1, G - 56, 1, 11);
    g.strokeStyle = '#ffd27a';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(wx + 1.5, G - 58, 6, 0, 7);
    g.stroke();
    g.beginPath();
    g.ellipse(wx + 1.5, G - 58, 6, 2, 0, 0, 7);
    g.stroke();
    for (const p of [300, 312, 324]) {
      g.fillStyle = '#2a2a50';
      g.fillRect(p, G - 6, 3, 6);
      g.fillStyle = SN;
      g.fillRect(p, G - 7, 3, 1);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 28 : h;
    g.fillStyle = '#55587c';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    g.fillStyle = '#3d3f5e';
    for (let xx = 0; xx < w; xx += 16) g.fillRect(xx, 2, 1, sw);
    for (let y = 2; y < sw; y += 10) g.fillRect(0, y, w, 1);
    g.fillStyle = '#6a6d92';
    for (let xx = 0; xx < w; xx++)
      g.fillRect(xx, (sw * 0.6 + Math.sin((xx / 64) * Math.PI * 2) * 3) | 0, 1, 1);
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.55) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.25) g.fillRect(i, 2 + ((rnd() * 4) | 0), 1, 1);
    }
    if (port) {
      g.fillStyle = '#8a8cab';
      g.fillRect(0, sw, w, 3);
      g.fillStyle = '#22233a';
      g.fillRect(0, sw + 3, w, h - sw - 3);
      g.fillStyle = '#7a7c9a';
      for (const y of [sw + 12, sw + 16, sw + 24, sw + 28]) g.fillRect(0, y, w, 1);
      g.fillStyle = '#2c2d48';
      for (let i = 0; i < 30; i++)
        g.fillRect((rnd() * w) | 0, (sw + 4 + rnd() * (h - sw - 5)) | 0, 1, 1);
      g.fillStyle = '#d6dcf0';
      for (let i = 0; i < w; i++) if (rnd() < 0.5) g.fillRect(i, sw + 3, 1, 1);
    }
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [50, 242],
    lampY: G - 47,
    dFar: drawWheel,
    dNear: drawTram,
    road: true,
    ppl: 0,
    walk: 7,
  };
}
