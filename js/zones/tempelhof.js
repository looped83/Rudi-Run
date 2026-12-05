/*
 * Rudi Runs – zone 3/10 (ZN[2]): Tempelhofer Feld – kites, skaters and the old airport.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zFeld(port) {
  const hz = G - 24;
  let bl = [];
  const far = layer(640, H, (g) => {
    bl.push(tower(g, 600, (G * 0.42) | 0, '#2d2a60', hz));
    g.fillStyle = '#262e50';
    for (let p = 0; p < 640; p += 3) {
      const th = (3 + Math.sin(p * 0.07) * 3 + rnd() * 4) | 0;
      g.fillRect(p, hz - th, 3, th);
    }
    g.fillStyle = FC;
    g.fillRect(40, hz - 14, 320, 14);
    g.fillRect(170, hz - 24, 60, 24);
    g.fillRect(185, hz - 30, 30, 6);
    relief(g, 40, hz - 14, 130, 14, 20, 2, 3, 2, 0.3);
    relief(g, 230, hz - 14, 130, 14, 20, 2, 3, 2, 0.3);
    relief(g, 170, hz - 24, 60, 24, 8, 3, 4, 3, 0.35);
    for (let p = 44; p < 356; p += 5) {
      g.fillStyle = rnd() < 0.3 ? '#c9a860' : '#4a4390';
      g.fillRect(p, hz - 10, 3, 0.5);
    }
    g.fillStyle = '#4a4390';
    for (let p = 174; p < 226; p += 4) g.fillRect(p, hz - 20, 2, 3);
    g.fillStyle = SN;
    g.fillRect(40, hz - 15, 320, 1);
    g.fillRect(170, hz - 25, 60, 1);
    g.fillRect(185, hz - 31, 30, 1);
    g.fillStyle = FC;
    g.fillRect(430, hz - 34, 6, 34);
    g.fillStyle = '#b8b4d8';
    g.beginPath();
    g.arc(433, hz - 40, 7, 0, 7);
    g.fill();
    g.fillStyle = '#e8ecff';
    g.fillRect(429, hz - 45, 4, 2);
    bl.push([433, hz - 49]);
    g.fillStyle = FC;
    g.fillRect(433, hz - 49, 1, 3);
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const fg = g.createLinearGradient(0, hz, 0, G);
    fg.addColorStop(0, '#6a72a0');
    fg.addColorStop(1, '#8a92bc');
    g.fillStyle = fg;
    g.fillRect(0, hz, 480, G - hz);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = rnd() < 0.5 ? '#4d5684' : '#c8cee8';
      g.fillRect((rnd() * 480) | 0, (hz + 1 + rnd() * (G - hz - 2)) | 0, 1, rnd() < 0.5 ? 2 : 1);
    }
    g.fillStyle = '#3a3c58';
    g.fillRect(0, G - 13, 480, 4);
    g.fillStyle = '#e8ecff';
    for (let i = 0; i < 480; i += 16) g.fillRect(i, G - 11, 7, 1);
    g.fillStyle = '#c9ccd6';
    g.fillRect(300, hz - 22, 1, 24);
    const ws = ['#d8343a', '#fff', '#d8343a', '#fff'];
    for (let i = 0; i < 4; i++) {
      g.fillStyle = ws[i];
      g.fillRect(301 + i * 3, hz - 22 + (i >> 1), 3, 3 - (i >> 1));
    }
    for (let i = 0; i < 6; i++) {
      const px = (40 + rnd() * 400) | 0,
        py = (hz + 3 + rnd() * 6) | 0;
      g.fillStyle = '#2a2a50';
      g.fillRect(px, py, 1, 3);
      g.fillRect(px, py - 1, 1, 1);
    }
  });
  const near = layer(384, H, (g) => {
    for (const p of [60, 250]) {
      g.fillStyle = '#6a4a3a';
      g.fillRect(p, G - 8, 22, 8);
      g.fillStyle = '#4a3020';
      g.fillRect(p, G - 5, 22, 1);
      g.fillRect(p + 7, G - 8, 1, 8);
      g.fillRect(p + 14, G - 8, 1, 8);
      g.fillStyle = '#3a4a3a';
      for (let i = 2; i < 20; i += 3) g.fillRect(p + i, G - 12 + (i % 2), 1, 4);
      g.fillStyle = SN;
      g.fillRect(p, G - 9, 22, 1);
    }
    for (let i = 0; i < 30; i++) {
      const px = (rnd() * 384) | 0;
      g.fillStyle = '#5a6684';
      g.fillRect(px, G - 3, 1, 3);
      g.fillRect(px + 1, G - 2, 1, 2);
      g.fillStyle = '#c8cee8';
      g.fillRect(px, G - 4, 1, 1);
    }
    g.fillStyle = '#5d6a5a';
    g.fillRect(160, G - 9, 6, 9);
    g.fillStyle = SN;
    g.fillRect(159, G - 10, 8, 1);
    bareTree(g, 330, 26);
    {
      const tx = 196,
        tt = G - 18;
      g.fillStyle = '#2a8a8a';
      if (g.roundRect) {
        g.beginPath();
        g.roundRect(tx, tt, 34, 15, 2.5);
        g.fill();
      } else g.fillRect(tx, tt, 34, 15);
      g.fillStyle = '#1f6a6a';
      g.fillRect(tx, tt + 11, 34, 4);
      g.fillStyle = '#ffcf8a';
      g.fillRect(tx + 6, tt + 3, 18, 6);
      g.fillStyle = '#e8a050';
      g.fillRect(tx + 6, tt + 7.5, 18, 1.5);
      g.fillStyle = '#f2f2f2';
      g.fillRect(tx + 4, tt + 2, 22, 0.8);
      for (let i = 0; i < 11; i++) {
        g.fillStyle = i % 2 ? '#f2f2f2' : '#d8343a';
        g.fillRect(tx + 4 + i * 2, tt + 0.8, 2, 1.4);
      }
      g.fillStyle = '#14163a';
      g.fillRect(tx + 26, tt + 3, 6, 7);
      g.fillStyle = '#9ad0ff';
      g.fillRect(tx + 27, tt + 4, 4, 3);
      g.fillStyle = '#111';
      for (const wx of [tx + 7, tx + 26]) {
        g.beginPath();
        g.arc(wx, G - 1.4, 2.4, 0, 7);
        g.fill();
      }
      g.fillStyle = '#8a8cab';
      for (const wx of [tx + 7, tx + 26]) {
        g.beginPath();
        g.arc(wx, G - 1.4, 0.9, 0, 7);
        g.fill();
      }
      g.fillStyle = '#1a3a3a';
      g.fillRect(tx + 7, tt - 4.5, 20, 4);
      pxText(g, 'WAFFELN', tx + 10, tt - 3.6, '#ffd27a', 0.5, 'rgba(255,210,122,.25)');
      g.fillStyle = SN;
      g.fillRect(tx - 0.5, tt - 0.6, 35, 0.8);
      g.fillRect(tx + 7, tt - 5, 20, 0.6);
    }
    {
      const bx = 120;
      g.fillStyle = '#3a3d4e';
      g.fillRect(bx + 1, G - 14, 1, 14);
      g.fillRect(bx + 12, G - 14, 1, 14);
      g.fillStyle = '#1f3a6a';
      g.fillRect(bx, G - 15, 14, 8);
      g.fillStyle = '#e8ecff';
      g.fillRect(bx + 1, G - 14, 12, 6);
      g.fillStyle = '#7ab890';
      g.fillRect(bx + 2, G - 13, 5, 4);
      g.fillStyle = '#9aa0b6';
      g.fillRect(bx + 8, G - 13, 4, 1.5);
      g.fillRect(bx + 8, G - 11, 3, 0.5);
      g.fillRect(bx + 8, G - 10, 4, 0.5);
      g.fillStyle = SN;
      g.fillRect(bx - 0.5, G - 15.5, 15, 0.6);
    }
    {
      const px_ = 290;
      g.fillStyle = '#6a4a3a';
      g.fillRect(px_, G - 6, 16, 1.6);
      g.fillRect(px_ - 2, G - 3.4, 20, 1);
      g.fillStyle = '#4a3020';
      g.fillRect(px_ + 2, G - 4.4, 1, 4.4);
      g.fillRect(px_ + 13, G - 4.4, 1, 4.4);
      g.fillStyle = SN;
      g.fillRect(px_, G - 6.6, 16, 0.7);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 28 : h;
    g.fillStyle = '#3a3c56';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#4a4c68';
    for (let i = 0; i < 40; i++) g.fillRect((rnd() * w) | 0, (rnd() * sw) | 0, 2, 1);
    g.fillStyle = '#c9a24a';
    g.fillRect(0, Math.min(10, sw - 4), w, 1);
    g.fillStyle = '#e8ecff';
    g.fillRect(4, Math.min(16, sw - 2), 14, 1);
    g.fillStyle = '#2c2e46';
    g.fillRect(30, 5, 1, 4);
    g.fillRect(31, 8, 3, 1);
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.5) g.fillRect(i, 0, 1, 1);
      if (rnd() < 0.2) g.fillRect(i, 1 + ((rnd() * 2) | 0), 1, 1);
    }
    if (port) {
      const fg = g.createLinearGradient(0, sw, 0, h);
      fg.addColorStop(0, '#8a92bc');
      fg.addColorStop(1, '#6a72a0');
      g.fillStyle = fg;
      g.fillRect(0, sw, w, h - sw);
      for (let i = 0; i < 50; i++) {
        g.fillStyle = rnd() < 0.5 ? '#4d5684' : '#d6dcf0';
        g.fillRect((rnd() * w) | 0, (sw + 1 + rnd() * (h - sw - 2)) | 0, 1, 2);
      }
    }
  });
  return { far, mid, near, gnd, blinks: bl, lamps: [], dFar: drawKites, walk: 3, runway: 1 };
}
