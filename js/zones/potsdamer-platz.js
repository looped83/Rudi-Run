/*
 * Rudi Runs – zone 9/10 (ZN[8]): Potsdamer Platz – glass towers and the traffic-light tower.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zPots(port) {
  const bl = [],
    wins = [],
    dyn = [],
    neon = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.14, G * 0.34, FC);
    // Philharmonie tent roof
    g.fillStyle = '#8a6a3a';
    g.beginPath();
    g.moveTo(20, G);
    g.lineTo(34, G - G * 0.2);
    g.lineTo(60, G - G * 0.14);
    g.lineTo(82, G - G * 0.24);
    g.lineTo(108, G - G * 0.12);
    g.lineTo(118, G);
    g.fill();
    g.fillStyle = '#c9a24a';
    for (let i = 24; i < 114; i += 3) g.fillRect(i, G - G * 0.12 + Math.sin(i * 0.3) * 2, 1.5, 1);
    for (const [tx, tw, th] of [
      [170, 26, 0.7],
      [230, 20, 0.58],
      [480, 30, 0.66],
      [560, 22, 0.52],
    ]) {
      const h_ = (G * th) | 0;
      g.fillStyle = '#2e3470';
      g.fillRect(tx, G - h_, tw, h_);
      for (let y = G - h_ + 3; y < G - 3; y += 3)
        for (let xx = tx + 2; xx < tx + tw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.3 ? '#9ad0ff' : '#3a4280';
          g.fillRect(xx, y, 2, 1.5);
        }
      g.fillStyle = SN;
      g.fillRect(tx, G - h_ - 1, tw, 1);
      bl.push([tx + tw / 2, G - h_ - 3]);
    }
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    // Kollhoff tower
    {
      const kx = 8,
        kw = 56,
        kh = Math.min(G * 0.66, 132) | 0,
        kt = G - kh;
      g.fillStyle = '#5a2e3a';
      g.fillRect(kx, kt + 18, kw, kh - 18);
      g.fillRect(kx + 6, kt + 8, kw - 12, 12);
      g.fillRect(kx + 14, kt, kw - 28, 10);
      g.fillStyle = '#4a2430';
      for (let i = kx + 2; i < kx + kw; i += 6) g.fillRect(i, kt + 18, 1.5, kh - 18);
      for (let i = kx + 8; i < kx + kw - 6; i += 6) g.fillRect(i, kt + 8, 1.5, 10);
      for (let wy = kt + 22; wy < G - 16; wy += 9)
        for (let wx = kx + 4; wx < kx + kw - 4; wx += 6) {
          const lit = rnd() < 0.4;
          g.fillStyle = '#1a1030';
          g.fillRect(wx - 0.5, wy - 0.5, 3, 6);
          g.fillStyle = lit ? (rnd() < 0.7 ? '#ffd27a' : '#bcd4ff') : '#3a2a50';
          g.fillRect(wx, wy, 2, 5);
          g.fillStyle = 'rgba(232,236,255,.6)';
          g.fillRect(wx - 0.5, wy + 5, 3, 0.5);
        }
      g.fillStyle = '#c9a24a';
      g.fillRect(kx + 14, kt - 1, kw - 28, 1.5);
      g.fillRect(kx + 6, kt + 7, kw - 12, 1);
      g.fillRect(kx, kt + 17, kw, 1);
      g.fillStyle = '#ffcf8a';
      g.fillRect(kx + 10, G - 12, kw - 20, 10);
      g.fillStyle = '#5a2e3a';
      for (let i = kx + 14; i < kx + kw - 10; i += 6) g.fillRect(i, G - 12, 1, 10);
      snowLine(g, kx + 14, kt - 2, kw - 28);
      snowLine(g, kx + 6, kt + 6, kw - 12);
      snowLine(g, kx, kt + 16, kw);
      bodyShade(g, kx, kt + 18, kw, kh - 18);
      bl.push([kx + kw / 2, kt - 3]);
    }
    // traffic-light tower
    {
      const tx = 84,
        th = Math.min(46, G * 0.3) | 0;
      g.fillStyle = '#2f5a4a';
      g.fillRect(tx - 1.5, G - th, 3, th);
      g.fillStyle = '#3a6a5a';
      g.fillRect(tx - 6, G - th - 10, 12, 10);
      g.fillStyle = '#244a3c';
      g.fillRect(tx + 2, G - th - 10, 4, 10);
      g.fillStyle = '#e8ecff';
      g.beginPath();
      g.arc(tx - 1, G - th - 13.5, 3, 0, 7);
      g.fill();
      g.fillStyle = '#14163a';
      g.fillRect(tx - 1.25, G - th - 15.5, 0.5, 2);
      g.fillRect(tx - 1, G - th - 13.75, 1.75, 0.5);
      g.fillStyle = '#3a6a5a';
      g.fillRect(tx - 6, G - th - 18, 12, 1.5);
      g.fillRect(tx - 1, G - th - 21, 2, 3);
      g.fillStyle = '#14163a';
      g.fillRect(tx - 5, G - th - 8.5, 3, 7);
      g.fillRect(tx + 2.5, G - th - 8.5, 3, 7);
      dyn.push(['tl', tx - 4.25, G - th - 8]);
      dyn.push(['tl', tx + 3.25, G - th - 8]);
      g.fillStyle = '#c9a24a';
      g.fillRect(tx - 6, G - 3, 12, 3);
      snowLine(g, tx - 6, G - th - 19, 12);
      snowLine(g, tx - 6, G - th - 11, 12);
    }
    // Sony Center under its tent roof
    {
      const sx = 120,
        sw = 170,
        sh = Math.min(G * 0.36, 70) | 0,
        st0 = G - sh;
      g.fillStyle = '#1e2448';
      g.fillRect(sx, st0, sw, sh);
      for (let y = st0 + 3; y < G - 14; y += 5)
        for (let xx = sx + 3; xx < sx + sw - 3; xx += 4) {
          const lit = rnd() < 0.45;
          g.fillStyle = lit ? (rnd() < 0.6 ? '#bcd4ff' : '#ffd27a') : '#2e3a6a';
          g.fillRect(xx, y, 3, 3.5);
          if (lit && rnd() < 0.2) wins.length;
        }
      g.fillStyle = 'rgba(255,255,255,.1)';
      for (let y = st0 + 2; y < G; y += 5) g.fillRect(sx, y, sw, 0.5);
      g.fillStyle = '#ffcf8a';
      g.fillRect(sx + 10, G - 12, sw - 20, 12);
      g.fillStyle = '#2e3a6a';
      for (let i = sx + 14; i < sx + sw - 10; i += 8) g.fillRect(i, G - 12, 1, 12);
      g.fillStyle = '#140818';
      g.fillRect(sx + sw / 2 - 16, G - 20, 32, 7);
      pxText(
        g,
        'KINO',
        sx + sw / 2 - txtW('KINO', 1) / 2,
        G - 19,
        '#5fd3ff',
        1,
        'rgba(95,211,255,.35)',
      );
      neon.push([sx + sw / 2 - 16, G - 20, 32, 7]);
      const cx = sx + sw / 2,
        rt = st0 - 22;
      g.strokeStyle = '#8a8cab';
      g.lineWidth = 0.6;
      g.fillStyle = 'rgba(150,140,220,.28)';
      g.beginPath();
      g.moveTo(sx - 4, st0 + 2);
      g.quadraticCurveTo(cx - 30, rt + 4, cx, rt);
      g.quadraticCurveTo(cx + 30, rt + 4, sx + sw + 4, st0 + 2);
      g.lineTo(sx - 4, st0 + 2);
      g.fill();
      for (let i = 0; i <= 14; i++) {
        const ex = sx - 4 + ((sw + 8) * i) / 14;
        g.beginPath();
        g.moveTo(cx, rt);
        g.lineTo(ex, st0 + 2);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(sx - 4, st0 + 2);
      g.quadraticCurveTo(cx - 30, rt + 4, cx, rt);
      g.quadraticCurveTo(cx + 30, rt + 4, sx + sw + 4, st0 + 2);
      g.stroke();
      g.fillStyle = '#c9ccd6';
      g.fillRect(cx - 0.75, rt - 22, 1.5, 24);
      g.strokeStyle = 'rgba(200,204,214,.6)';
      g.lineWidth = 0.4;
      for (const ex of [sx + 10, sx + 50, sx + sw - 50, sx + sw - 10]) {
        g.beginPath();
        g.moveTo(cx, rt - 20);
        g.lineTo(ex, st0 + 1);
        g.stroke();
      }
      bl.push([cx, rt - 24]);
      dyn.push(['tent', cx, rt, sw + 8, st0 + 2 - rt]);
      for (let i = 0; i < 30; i++) {
        g.fillStyle = SN;
        const ex = sx + rnd() * sw,
          f = Math.abs(ex - cx) / (sw / 2);
        g.fillRect(ex, rt + (st0 + 2 - rt) * f * f + 0.5, 1.5, 0.6);
      }
    }
    // DB tower: a glass cylinder
    {
      const dx = 300,
        dw = 40,
        dh = Math.min(G * 0.6, 118) | 0,
        dt0 = G - dh;
      const cg = g.createLinearGradient(dx, 0, dx + dw, 0);
      cg.addColorStop(0, '#2a3a70');
      cg.addColorStop(0.35, '#4a6aa8');
      cg.addColorStop(1, '#141a3a');
      g.fillStyle = cg;
      g.fillRect(dx, dt0, dw, dh);
      for (let y = dt0 + 3; y < G - 4; y += 4) {
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(dx, y, dw, 0.75);
        for (let xx = dx + 2; xx < dx + dw - 2; xx += 3)
          if (rnd() < 0.3) {
            g.fillStyle = rnd() < 0.6 ? 'rgba(220,235,255,.75)' : 'rgba(255,210,122,.75)';
            g.fillRect(xx, y + 1, 2, 2);
          }
      }
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(dx + 11, dt0, 1, dh);
      g.fillStyle = '#c9ccd6';
      g.fillRect(dx - 1, dt0 - 2, dw + 2, 2);
      g.fillRect(dx + dw / 2, dt0 - 10, 1, 8);
      bl.push([dx + dw / 2, dt0 - 11]);
      snowLine(g, dx - 1, dt0 - 3, dw + 2);
    }
    // glass tower with an LED billboard
    {
      const gx = 352,
        gw = 120,
        gh = Math.min(G * 0.5, 96) | 0,
        gt = G - gh;
      g.fillStyle = '#262c5a';
      g.fillRect(gx, gt, gw, gh);
      for (let wy = gt + 5; wy < G - 18; wy += 10)
        for (let wx = gx + 5; wx <= gx + gw - 9; wx += 8) {
          if (wx > gx + 60 && wx < gx + 108 && wy < gt + 34) continue;
          win47(g, wx, wy, rnd() < 0.35, wins, rnd() < 0.6);
        }
      g.fillStyle = '#0e1028';
      g.fillRect(gx + 58, gt + 4, 52, 28);
      dyn.push(['led', gx + 60, gt + 6, 48, 24]);
      g.fillStyle = '#c9ccd6';
      g.fillRect(gx + 58, gt + 3, 52, 1);
      g.fillStyle = '#ffcf8a';
      g.fillRect(gx + 6, G - 13, gw - 12, 11);
      g.fillStyle = '#262c5a';
      for (let i = gx + 10; i < gx + gw - 6; i += 9) g.fillRect(i, G - 13, 1, 11);
      snowLine(g, gx - 1, gt - 1, gw + 2);
      bodyShade(g, gx, gt, gw, gh);
    }
  });
  const near = layer(384, H, (g) => {
    for (const p of [60, 252]) lampGlow(g, p, G - 46);
    // Berlin Wall segments on display
    for (let k = 0; k < 3; k++) {
      const wx = 120 + k * 13,
        wt = G - 30;
      g.fillStyle = '#9a98b0';
      g.fillRect(wx, wt, 12, 30);
      g.fillStyle = '#b8b6c8';
      g.fillRect(wx, wt, 12, 2);
      g.fillStyle = '#7a7890';
      g.fillRect(wx + 10, wt + 2, 2, 28);
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = ['#ff5fa2', '#5fd3ff', '#ffd25f', '#b6ff5f', '#d8343a'][(rnd() * 5) | 0];
        g.lineWidth = 1.2;
        g.beginPath();
        const ty = wt + 6 + rnd() * 18;
        g.moveTo(wx + 1, ty);
        for (let q = 1; q < 5; q++)
          g.lineTo(wx + 1 + q * 2.2, ty + Math.sin(q * 1.9 + i + k) * 2.5);
        g.stroke();
      }
      g.fillStyle = '#e9e3d3';
      g.fillRect(wx + 2, wt + 4, 7, 5);
      g.fillStyle = '#14163a';
      g.fillRect(wx + 3, wt + 5, 5, 0.6);
      g.fillRect(wx + 3, wt + 6.5, 4, 0.5);
      g.fillRect(wx + 3, wt + 7.5, 5, 0.5);
      g.fillStyle = SN;
      g.fillRect(wx, wt - 0.6, 12, 0.8);
    }
    // Winterwelt toboggan run
    {
      const rx = 236,
        rw = 120,
        rt = G - 26;
      g.fillStyle = '#c8cee8';
      g.beginPath();
      g.moveTo(rx, G);
      g.lineTo(rx + 20, rt);
      g.lineTo(rx + 34, rt);
      g.quadraticCurveTo(rx + 70, rt + 2, rx + rw, G);
      g.fill();
      g.fillStyle = '#eef2ff';
      g.beginPath();
      g.moveTo(rx + 34, rt);
      g.quadraticCurveTo(rx + 70, rt + 2, rx + rw, G);
      g.lineTo(rx + rw - 8, G);
      g.quadraticCurveTo(rx + 66, rt + 6, rx + 34, rt + 3);
      g.fill();
      g.fillStyle = '#5a3a2a';
      for (let i = 0; i < 8; i++) {
        const px = rx + 36 + i * 11,
          f = (px - rx - 34) / (rw - 34),
          py = rt + (G - rt) * f * f;
        g.fillRect(px, py - 4, 1, 4);
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4];
        g.fillRect(px - 0.25, py - 5, 1.5, 1.5);
        g.fillStyle = '#5a3a2a';
      }
      g.fillStyle = '#3a2a2a';
      g.fillRect(rx + 20, rt, 14, 2);
      g.fillRect(rx + 22, rt + 2, 2, G - rt - 2);
      g.fillRect(rx + 30, rt + 2, 2, G - rt - 2);
      g.fillStyle = '#8a1a1a';
      g.fillRect(rx + 12, rt - 12, 30, 7);
      pxText(
        g,
        'WINTERWELT',
        rx + 27 - txtW('WINTERWELT', 0.5) / 2,
        rt - 10.3,
        '#ffd27a',
        0.5,
        'rgba(255,210,122,.3)',
      );
      g.fillStyle = SN;
      g.fillRect(rx + 12, rt - 12.6, 30, 0.7);
      g.fillStyle = '#d8343a';
      g.fillRect(rx + 60, rt + 4, 5, 1.5);
      g.fillStyle = '#2a6ab8';
      g.fillRect(rx + 61, rt + 1, 3, 3);
      g.fillStyle = '#e8b177';
      g.fillRect(rx + 61.5, rt - 0.5, 2, 1.5);
    }
    bareTree(g, 30, 30);
    lightTree(g, 205, 26, 40, '#bcd4ff');
    for (const p of [60, 252]) {
      const ly = G - 46;
      g.fillStyle = '#3a3d4e';
      g.fillRect(p + 1, ly + 2, 1.5, 44);
      g.fillRect(p, G - 3, 3.5, 3);
      g.fillRect(p - 3, ly, 10, 2);
      g.fillStyle = '#f4f8ff';
      g.fillRect(p - 2, ly + 2, 8, 0.75);
      g.fillStyle = SN;
      g.fillRect(p - 3, ly - 0.6, 10, 0.7);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#3e4064';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 10) {
      g.fillStyle = '#2e3050';
      g.fillRect(0, y, w, 0.5);
      for (let xx = 0; xx < w; xx += 32) g.fillRect(xx, y, 0.5, 10);
      g.fillStyle = 'rgba(160,180,255,.18)';
      g.fillRect(4, y + 2, 20, 0.5);
      g.fillRect(36, y + 5, 14, 0.5);
    }
    g.fillStyle = '#c9a24a';
    g.fillRect(0, Math.min(7, sw - 3), w, 0.5);
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.55) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.2) g.fillRect(i, 2 + ((rnd() * 4) | 0), 1, 1);
    }
    if (port) gndRoad(g, w, h, sw);
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [60, 252],
    lampY: G - 46,
    wins,
    dyn,
    neon,
    walk: 7,
  };
}
