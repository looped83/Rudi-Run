/*
 * Rudi Runs – zone 6/10 (ZN[5]): Museumsinsel – Berliner Dom and Lustgarten in the snow.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zDom(port) {
  const bl = [],
    wins = [],
    dyn = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.1, G * 0.26, FC);
    bl.push(tower(g, 470, (G * 0.88) | 0, FC));
    const rx = 560,
      rh = (G * 0.42) | 0;
    g.fillStyle = '#4a2e48';
    g.fillRect(rx - 30, G - rh * 0.4, 70, rh * 0.4);
    g.fillRect(rx, G - rh, 12, rh);
    g.fillRect(rx - 2, G - rh + 8, 16, 3);
    g.fillRect(rx + 3, G - rh - 6, 6, 6);
    g.fillRect(rx + 5.5, G - rh - 10, 1, 4);
    g.fillStyle = '#e8ecff';
    g.beginPath();
    g.arc(rx + 6, G - rh + 18, 3, 0, 7);
    g.fill();
    g.fillStyle = '#4a2e48';
    g.fillRect(rx + 5.5, G - rh + 16, 0.75, 2.5);
    g.fillRect(rx + 6, G - rh + 18, 2, 0.75);
    for (let y = G - rh * 0.4 + 3; y < G - 3; y += 4)
      for (let xx = rx - 28; xx < rx + 38; xx += 4) {
        g.fillStyle = rnd() < 0.35 ? '#e0b060' : '#5a3a5a';
        g.fillRect(xx, y, 2, 2);
      }
    bl.push([rx + 6, G - rh - 11]);
    g.fillStyle = SN;
    g.fillRect(rx - 30, G - rh * 0.4 - 1, 70, 1);
    g.fillRect(rx + 3, G - rh - 6.5, 6, 0.75);
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const st1 = '#5e5276',
      cu = '#3a7a6c',
      cd = '#24544c',
      cl = '#7ac0a8';
    // Humboldt Forum (Stadtschloss)
    const hh = Math.min(70, Math.max(48, G * 0.36)) | 0;
    palace(g, 0, 140, hh, '#5a4c6e', wins, { lit: 0.35, ped: 1 });
    {
      const px = 52,
        pt = G - hh - 10;
      g.fillStyle = '#665a7e';
      g.fillRect(px, pt, 36, hh + 10);
      g.fillStyle = '#3a3058';
      g.beginPath();
      g.arc(px + 18, G - 4, 9, Math.PI, 0);
      g.fill();
      g.fillRect(px + 9, G - 4, 18, 4);
      g.fillStyle = '#ffcf8a';
      g.fillRect(px + 11, G - 8, 14, 8);
      for (const c of [2, 8, 26, 32]) {
        g.fillStyle = '#8a7c9e';
        g.fillRect(px + c, pt + 6, 3, hh + 2);
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(px + c + 2, pt + 6, 1, hh + 2);
      }
      g.fillStyle = '#7a6c8e';
      g.fillRect(px - 2, pt - 2, 40, 3);
      const dx = px + 18,
        dy = pt - 8;
      g.fillStyle = '#5a4c6e';
      g.fillRect(dx - 9, dy, 18, 7);
      for (let k = -7; k <= 7; k += 4) win47(g, dx + k - 1, dy + 1, rnd() < 0.5, null);
      g.fillStyle = cu;
      g.beginPath();
      g.ellipse(dx, dy, 10, 9, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = cd;
      for (let k = -8; k <= 8; k += 4)
        g.fillRect(dx + k * 0.9, dy - 8 + Math.abs(k) * 0.6, 0.75, 8 - Math.abs(k) * 0.6);
      g.fillStyle = cl;
      g.fillRect(dx - 6, dy - 7, 3, 0.75);
      g.fillStyle = cu;
      g.fillRect(dx - 2, dy - 13, 4, 4);
      g.fillStyle = '#ffd27a';
      g.fillRect(dx - 0.5, dy - 19, 1, 6);
      g.fillRect(dx - 2, dy - 17, 4, 1);
      g.fillRect(dx - 1, dy - 13, 2, 1);
      snowLine(g, dx - 9, dy - 9, 18);
      snowLine(g, px - 2, pt - 3, 40);
      dyn.push(['glint', dx, dy - 19]);
    }
    // Berliner Dom
    const dx0 = 150,
      dw = 160,
      dh = Math.min(76, Math.max(52, G * 0.38)) | 0,
      dt = G - dh,
      cx = dx0 + dw / 2;
    const flood = (y0, y1) => {
      const gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, '#9a86a6');
      gr.addColorStop(0.6, '#8a7096');
      gr.addColorStop(1, '#b08a7a');
      return gr;
    };
    g.fillStyle = flood(dt, G);
    g.fillRect(dx0, dt, dw, dh);
    bodyShade(g, dx0, dt, dw, dh);
    for (let i = dx0 + 6; i < dx0 + dw - 6; i += 11) {
      if (Math.abs(i + 2 - cx) < 22) continue;
      g.fillStyle = '#2e2850';
      g.fillRect(i, dt + 10, 5, 12);
      g.beginPath();
      g.arc(i + 2.5, dt + 10, 2.5, Math.PI, 0);
      g.fill();
      g.fillStyle = rnd() < 0.5 ? '#ffcf8a' : '#3e3a6a';
      g.fillRect(i + 1, dt + 12, 3, 9);
      g.fillStyle = '#c8b0b8';
      g.fillRect(i - 1, dt + 23, 7, 1);
      g.fillStyle = '#2e2850';
      g.fillRect(i + 1, dt + 28, 3, dh - 34);
      g.fillStyle = 'rgba(255,220,160,.35)';
      g.fillRect(i + 1, G - 8, 3, 2);
    }
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.fillRect(dx0, dt + 25, dw, 1);
    g.fillStyle = '#c8b0b8';
    g.fillRect(dx0 - 2, dt - 2, dw + 4, 3);
    g.fillStyle = '#6a5878';
    for (let i = dx0; i < dx0 + dw; i += 3) g.fillRect(i, dt - 5, 1.5, 3);
    g.fillRect(dx0, dt - 6, dw, 1);
    // portal with gold mosaic
    g.fillStyle = flood(dt - 12, G);
    g.fillRect(cx - 20, dt - 12, 40, dh + 12);
    for (let k = 0; k < 8; k++) g.fillRect(cx - 20 + k * 2.5, dt - 13 - k, 40 - k * 5, 1);
    g.fillStyle = '#2a2448';
    g.beginPath();
    g.arc(cx, dt + 12, 12, Math.PI, 0);
    g.fill();
    g.fillRect(cx - 12, dt + 12, 24, dh - 12);
    for (let i = 0; i < 70; i++) {
      const a = Math.PI + rnd() * Math.PI,
        r = 3 + rnd() * 8;
      g.fillStyle = rnd() < 0.7 ? '#e8c060' : '#5a8aff';
      g.fillRect(cx + Math.cos(a) * r, dt + 12 + Math.sin(a) * r, 1, 1);
    }
    g.fillStyle = '#ffcf8a';
    g.fillRect(cx - 8, G - 14, 16, 14);
    g.fillStyle = '#6a4a30';
    g.fillRect(cx - 0.25, G - 14, 0.5, 14);
    for (const c of [-19, -15, 13, 17]) {
      g.fillStyle = '#c8b0b8';
      g.fillRect(cx + c, dt - 4, 2.5, dh + 4);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(cx + c + 1.75, dt - 4, 0.75, dh + 4);
    }
    // central dome
    const dr = Math.min(34, dw * 0.22),
      dby = dt - 16;
    g.fillStyle = '#7a6890';
    g.fillRect(cx - dr + 3, dby - 4, dr * 2 - 6, 14);
    for (let k = -dr + 5; k < dr - 5; k += 4.5) {
      g.fillStyle = '#c8b0b8';
      g.fillRect(cx + k, dby - 4, 1.5, 14);
      g.fillStyle = rnd() < 0.6 ? '#ffd27a' : '#2e2850';
      g.fillRect(cx + k + 2, dby - 1, 2, 6);
    }
    g.fillStyle = cu;
    g.beginPath();
    g.ellipse(cx, dby - 4, dr - 2, dr * 0.95, 0, Math.PI, 0);
    g.fill();
    const dg = g.createLinearGradient(cx - dr, 0, cx + dr, 0);
    dg.addColorStop(0, 'rgba(255,255,255,.12)');
    dg.addColorStop(0.35, 'rgba(255,255,255,0)');
    dg.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = dg;
    g.beginPath();
    g.ellipse(cx, dby - 4, dr - 2, dr * 0.95, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = cd;
    for (let k = -4; k <= 4; k++) {
      const a = (k / 5) * (Math.PI / 2);
      g.save();
      g.beginPath();
      g.ellipse(cx, dby - 4, Math.abs(Math.sin(a)) * (dr - 2) + 0.5, dr * 0.95, 0, Math.PI, 0);
      g.strokeStyle = cd;
      g.lineWidth = 0.6;
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#e8c060';
    for (let k = -dr + 6; k < dr - 6; k += 5) g.fillRect(cx + k, dby - 6, 1, 1);
    g.fillStyle = cl;
    g.fillRect(cx - dr * 0.6, dby - dr * 0.7, dr * 0.35, 0.75);
    g.fillStyle = '#7a6890';
    g.fillRect(cx - 4, dby - dr - 9, 8, 8);
    g.fillStyle = '#ffd27a';
    g.fillRect(cx - 2.5, dby - dr - 7, 1.5, 4);
    g.fillRect(cx + 1, dby - dr - 7, 1.5, 4);
    g.fillStyle = cu;
    g.beginPath();
    g.ellipse(cx, dby - dr - 9, 4.5, 4, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = '#ffd27a';
    g.fillRect(cx - 0.5, dby - dr - 20, 1, 8);
    g.fillRect(cx - 2, dby - dr - 17.5, 4, 1);
    g.fillRect(cx - 1, dby - dr - 13, 2, 1);
    bl.push([cx, dby - dr - 22]);
    dyn.push(['glint', cx, dby - dr - 18]);
    snowLine(g, cx - dr + 2, dby - 5, dr * 2 - 4);
    for (let k = 0; k < 8; k++) {
      g.fillStyle = SN;
      g.fillRect(
        cx - dr * 0.7 + k * dr * 0.18,
        dby - 4 - dr * (0.55 + 0.35 * Math.sin((k / 7) * Math.PI)),
        2,
        0.75,
      );
    }
    // corner towers
    for (const tx of [dx0 + 6, dx0 + dw - 22]) {
      const tt = dt - 18;
      g.fillStyle = flood(tt, G);
      g.fillRect(tx, tt, 16, G - tt);
      bodyShade(g, tx, tt, 16, G - tt);
      g.fillStyle = '#2e2850';
      g.fillRect(tx + 5, tt + 4, 6, 9);
      g.fillStyle = '#ffcf8a';
      g.fillRect(tx + 6, tt + 6, 4, 6);
      g.fillStyle = '#c8b0b8';
      g.fillRect(tx - 1, tt - 1, 18, 2);
      g.fillStyle = cu;
      g.beginPath();
      g.ellipse(tx + 8, tt - 1, 7, 9, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = cd;
      g.fillRect(tx + 10, tt - 9, 2, 8);
      g.fillStyle = cl;
      g.fillRect(tx + 4, tt - 7, 2, 0.75);
      g.fillStyle = '#7a6890';
      g.fillRect(tx + 6, tt - 13, 4, 4);
      g.fillStyle = '#ffd27a';
      g.fillRect(tx + 7.5, tt - 19, 1, 6);
      g.fillRect(tx + 6.5, tt - 17, 3, 0.75);
      snowLine(g, tx + 2, tt - 8, 12);
    }
    snowLine(g, dx0 - 2, dt - 7, dw + 4);
    const fl = g.createRadialGradient(cx, G, 4, cx, G, dw * 0.7);
    fl.addColorStop(0, 'rgba(255,200,130,.2)');
    fl.addColorStop(1, 'rgba(255,200,130,0)');
    g.fillStyle = fl;
    g.fillRect(dx0 - 30, dt - 70, dw + 60, dh + 70);
    // Altes Museum colonnade
    const mx = 330,
      mw = 150,
      mh = Math.min(48, Math.max(36, G * 0.26)) | 0,
      mt = G - mh;
    g.fillStyle = '#6a5a7e';
    g.fillRect(mx, mt, mw, mh);
    g.fillStyle = '#2a2448';
    g.fillRect(mx + 4, mt + 7, mw - 8, mh - 13);
    g.fillStyle = '#4a3e66';
    for (let i = mx + 10; i < mx + mw - 10; i += 14) {
      g.fillRect(i, mt + 12, 6, 12);
      g.fillStyle = rnd() < 0.5 ? '#ffcf8a' : '#4a3e66';
      g.fillRect(i + 1, mt + 13, 4, 10);
      g.fillStyle = '#4a3e66';
    }
    for (let i = mx + 5; i < mx + mw - 5; i += 8) {
      g.fillStyle = '#c8b8c8';
      g.fillRect(i, mt + 7, 3.5, mh - 13);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(i + 2.5, mt + 7, 1, mh - 13);
      g.fillStyle = '#e0d0d8';
      g.fillRect(i - 0.5, mt + 6, 4.5, 1.5);
    }
    g.fillStyle = '#8a7a9a';
    g.fillRect(mx - 2, mt, mw + 4, 6);
    pxText(g, 'MUSEUM', mx + mw / 2 - txtW('MUSEUM', 0.75) / 2, mt + 1.6, '#e8c060', 0.75);
    g.fillStyle = '#7a6a8e';
    g.fillRect(mx + mw / 2 - 26, mt - 12, 52, 12);
    g.fillStyle = '#5a4c70';
    g.fillRect(mx + mw / 2 - 26, mt - 4, 52, 1);
    for (const ex of [mx + 2, mx + mw - 10]) {
      g.fillStyle = '#2e3a50';
      g.fillRect(ex + 2, mt - 6, 4, 6);
      g.fillRect(ex, mt - 9, 8, 3);
      g.fillRect(ex + 3, mt - 11, 2, 2);
    }
    g.fillStyle = '#6a5a7e';
    g.fillRect(mx - 2, G - 6, mw + 4, 6);
    for (let k = 0; k < 3; k++) {
      g.fillStyle = k % 2 ? '#7a6a8e' : '#8a7a9a';
      g.fillRect(mx + 8 - k * 2, G - 6 + k * 2, mw - 16 + k * 4, 2);
    }
    snowLine(g, mx - 2, mt - 1, mw + 4);
    snowLine(g, mx + mw / 2 - 26, mt - 13, 52);
    bodyShade(g, mx, mt, mw, mh);
  });
  const near = layer(384, H, (g) => {
    for (const p of [40, 232]) lampGlow(g, p, G - 42);
    bareTree(g, 96, 34);
    bareTree(g, 300, 28);
    lightTree(g, 350, 24, 30, '#bcd4ff');
    // granite bowl in the Lustgarten
    {
      const bx_ = 168;
      g.fillStyle = '#5a5c7a';
      g.fillRect(bx_ - 4, G - 10, 8, 10);
      g.fillRect(bx_ - 8, G - 3, 16, 3);
      g.fillStyle = '#7a7c9c';
      g.beginPath();
      g.ellipse(bx_, G - 12, 24, 4, 0, 0, Math.PI);
      g.fill();
      g.fillStyle = '#9a9cbc';
      g.beginPath();
      g.ellipse(bx_, G - 12, 24, 2, 0, 0, 7);
      g.fill();
      g.fillStyle = '#e8ecff';
      g.beginPath();
      g.ellipse(bx_, G - 12.4, 21, 1.4, 0, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(bx_ - 18, G - 10.5, 10, 0.5);
    }
    // statue on pedestal
    {
      const sx = 262;
      g.fillStyle = '#4a4c6a';
      g.fillRect(sx - 6, G - 16, 12, 16);
      g.fillStyle = '#6a6c8a';
      g.fillRect(sx - 7, G - 17, 14, 2);
      g.fillRect(sx - 7, G - 2, 14, 2);
      g.fillStyle = '#2e4a46';
      g.fillRect(sx - 2, G - 27, 4, 10);
      g.fillRect(sx - 1.5, G - 30, 3, 3);
      g.fillRect(sx + 2, G - 26, 4, 1.5);
      g.fillRect(sx - 3, G - 20, 6, 3);
      g.fillStyle = '#5a8a7a';
      g.fillRect(sx - 1.5, G - 30, 1, 3);
      g.fillStyle = SN;
      g.fillRect(sx - 7, G - 17.6, 14, 0.7);
      g.fillRect(sx - 1.5, G - 30.5, 3, 0.6);
    }
    // hedges and benches
    for (const hx of [0, 120, 200, 320]) {
      g.fillStyle = '#1d3a32';
      g.fillRect(hx, G - 5, 34, 5);
      g.fillStyle = '#25594a';
      for (let i = 0; i < 34; i += 2) g.fillRect(hx + i, G - 5 - (i % 4 ? 0 : 1), 1.5, 1);
      snowLine(g, hx, G - 6, 34);
    }
    for (const bp of [60, 296]) {
      g.fillStyle = '#5a3a2a';
      g.fillRect(bp, G - 6, 16, 1.5);
      g.fillRect(bp, G - 10, 16, 1.5);
      g.fillStyle = '#2a2a3a';
      g.fillRect(bp + 1, G - 4.5, 1.5, 4.5);
      g.fillRect(bp + 13.5, G - 4.5, 1.5, 4.5);
      g.fillStyle = SN;
      g.fillRect(bp, G - 6.6, 16, 0.7);
      g.fillRect(bp, G - 10.6, 16, 0.7);
    }
    for (const p of [40, 232]) gasLamp(g, p, G - 42);
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#6a6488';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 6) {
      const o = (((y / 6) | 0) % 2) * 6;
      g.fillStyle = '#4e4a6a';
      g.fillRect(0, y, w, 0.75);
      for (let xx = o; xx < w; xx += 12) g.fillRect(xx, y, 0.75, 6);
      g.fillStyle = '#7a74a0';
      for (let xx = o + 1; xx < w; xx += 12) g.fillRect(xx, y + 1, 10, 0.5);
    }
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.6) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.3) g.fillRect(i, 2 + ((rnd() * 5) | 0), 1, 1);
    }
    if (port) gndRoad(g, w, h, sw);
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [40, 232],
    lampY: G - 42,
    wins,
    dyn,
    walk: 6,
  };
}
