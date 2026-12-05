/*
 * Rudi Runs – zone 10/10 (ZN[9]): Kurfürstendamm – Gedächtniskirche and the Europa-Center.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
// the turning star on top of the Europa-Center
function drawStar(off) {
  nearEach(off, 0.12, 640, [[426]], (sx) => {
    const y = G - ((G * 0.62) | 0) - 9,
      a = Math.cos(t * 0.8);
    x.strokeStyle = '#e8ecff';
    x.lineWidth = 0.75;
    x.beginPath();
    x.ellipse(sx, y, Math.max(0.5, 5 * Math.abs(a)), 5, 0, 0, 7);
    x.stroke();
    for (let k = 0; k < 3; k++) {
      const b = -Math.PI / 2 + (k * Math.PI * 2) / 3;
      x.beginPath();
      x.moveTo(sx, y);
      x.lineTo(sx + Math.cos(b) * 5 * a, y + Math.sin(b) * 5);
      x.stroke();
    }
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.35;
    x.drawImage(glow, sx - 10, y - 10, 20, 20);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  });
}

function zKudamm(port) {
  const bl = [],
    wins = [],
    dyn = [],
    neon = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.12, G * 0.3, FC);
    // Zoofenster and Upper West
    for (const [tx, tw, th, sharp] of [
      [120, 24, 0.66, 0],
      [160, 22, 0.72, 1],
    ]) {
      const h_ = (G * th) | 0;
      g.fillStyle = '#2e3470';
      g.fillRect(tx, G - h_, tw, h_);
      if (sharp) for (let k = 0; k < 10; k++) g.fillRect(tx + k * 2, G - h_ - k, tw - k * 2, 1);
      for (let y = G - h_ + 4; y < G - 3; y += 3)
        for (let xx = tx + 2; xx < tx + tw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.3 ? '#9ad0ff' : '#3a4280';
          g.fillRect(xx, y, 2, 1.5);
        }
      bl.push([tx + tw / 2, G - h_ - (sharp ? 11 : 2)]);
    }
    // Europa-Center (the star turns in drawStar)
    const ex = 410,
      eh = (G * 0.62) | 0;
    g.fillStyle = '#34306c';
    g.fillRect(ex, G - eh, 32, eh);
    g.fillRect(ex - 30, G - eh * 0.25, 92, eh * 0.25);
    for (let y = G - eh + 4; y < G - eh * 0.25; y += 3)
      for (let xx = ex + 2; xx < ex + 30; xx += 3) {
        g.fillStyle = rnd() < 0.35 ? '#e0b060' : '#433e80';
        g.fillRect(xx, y, 2, 1.5);
      }
    g.fillStyle = '#34306c';
    g.fillRect(ex + 15.5, G - eh - 4, 1, 4);
    g.fillStyle = SN;
    g.fillRect(ex, G - eh - 1, 32, 1);
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const hp_ = Math.min(90, Math.max(58, G * 0.44)) | 0;
    const shops = (x0, w, names) => (top) => {
      let i = 0;
      for (let sx = x0 + 3; sx < x0 + w - 18; sx += 22) {
        const nm = names[i++ % names.length];
        g.fillStyle = '#1a1a3d';
        g.fillRect(sx, G - 13, 19, 13);
        g.fillStyle = '#ffe0a8';
        g.fillRect(sx + 1, G - 11, 17, 10);
        g.fillStyle = '#f0b060';
        g.fillRect(sx + 1, G - 3, 17, 2);
        for (let k = 0; k < 3; k++) {
          g.fillStyle = '#3a2a4a';
          g.fillRect(sx + 3 + k * 5, G - 9, 2, 6);
          g.fillRect(sx + 3.5 + k * 5, G - 10.5, 1, 1.5);
          g.fillStyle = ['#d8343a', '#1a1a1a', '#e9e3d3', '#2a6ab8'][(rnd() * 4) | 0];
          g.fillRect(sx + 2.5 + k * 5, G - 8, 3, 3.5);
        }
        g.fillStyle = '#14163a';
        g.fillRect(sx, G - 18, 19, 4.5);
        pxText(
          g,
          nm,
          sx + 9.5 - txtW(nm, 0.5) / 2,
          G - 17.2,
          '#ffd27a',
          0.5,
          'rgba(255,210,122,.25)',
        );
        neon.push([sx, G - 18, 19, 4.5]);
      }
    };
    palace(g, 0, 140, hp_, '#4e4270', wins, {
      lit: 0.5,
      roof: '#2a2450',
      shops: shops(0, 140, ['MODE', 'JUWELIER', 'SCHUHE', 'PARFUM', 'UHREN', 'MODE']),
    });
    // Gedächtniskirche: broken old tower, blue-glass bell tower and church
    const cx = 200,
      th = Math.min(G * 0.66, 118) | 0,
      tt = G - th;
    {
      const bx_ = 150,
        bh = Math.min(G * 0.5, 92) | 0;
      g.fillStyle = '#20244a';
      g.fillRect(bx_, G - bh, 18, bh);
      for (let y = G - bh + 2; y < G - 2; y += 2.5)
        for (let xx = bx_ + 1.5; xx < bx_ + 17; xx += 2.5) {
          const r = rnd();
          g.fillStyle =
            r < 0.7 ? '#2f4ab8' : r < 0.88 ? '#5a7adf' : r < 0.95 ? '#1c2c7a' : '#ffd25f';
          g.fillRect(xx, y, 2, 2);
        }
      g.fillStyle = '#c9ccd6';
      g.fillRect(bx_ + 8.5, G - bh - 7, 1, 7);
      g.fillRect(bx_ + 6.5, G - bh - 5, 5, 0.75);
      g.fillStyle = '#2a2e50';
      g.fillRect(bx_ - 1, G - bh - 1, 20, 1.5);
      snowLine(g, bx_ - 1, G - bh - 2, 20);
    }
    g.fillStyle = '#4a3e5a';
    g.fillRect(cx - 13, tt + 10, 26, th - 10);
    g.beginPath();
    g.moveTo(cx - 13, tt + 11);
    for (const [px, py] of [
      [-13, 2],
      [-11, -1],
      [-9, 4],
      [-7, -6],
      [-5, 1],
      [-2, -2],
      [0, 5],
      [3, -9],
      [5, 0],
      [8, -3],
      [10, 4],
      [13, 1],
      [13, 11],
    ])
      g.lineTo(cx + px, tt + py);
    g.fill();
    g.fillRect(cx + 2.5, tt - 14, 1, 6);
    g.fillRect(cx - 7.5, tt - 10, 1, 5);
    g.fillRect(cx - 7.5, tt - 10, 3, 0.75);
    g.fillStyle = '#14163a';
    g.fillRect(cx - 5, tt + 4, 10, 7);
    g.fillRect(cx - 2, tt + 2, 3, 2);
    g.fillStyle = 'rgba(255,200,120,.25)';
    g.fillRect(cx - 4, tt + 9, 8, 2);
    g.fillStyle = '#5a4e6a';
    for (let y = tt + 14; y < G - 4; y += 4) g.fillRect(cx - 13, y, 26, 0.5);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(cx + 7, tt + 10, 6, th - 10);
    g.fillStyle = '#e8ecff';
    g.beginPath();
    g.arc(cx - 1, tt + 26, 4.5, 0, 7);
    g.fill();
    g.fillStyle = '#14163a';
    g.fillRect(cx - 1.25, tt + 22.5, 0.5, 3.75);
    g.fillRect(cx - 1, tt + 25.75, 2.75, 0.5);
    g.fillStyle = '#c9a24a';
    g.beginPath();
    g.arc(cx - 1, tt + 26, 4.8, 0, 7);
    g.lineWidth = 0.5;
    g.strokeStyle = '#c9a24a';
    g.stroke();
    for (const wy of [tt + 36, tt + 52]) {
      for (const wx of [cx - 8, cx + 2]) {
        g.fillStyle = '#14163a';
        g.fillRect(wx, wy, 4, 9);
        g.beginPath();
        g.arc(wx + 2, wy, 2, Math.PI, 0);
        g.fill();
        g.fillStyle = 'rgba(255,200,120,.45)';
        g.fillRect(wx + 1, wy + 2, 2, 6);
      }
    }
    g.fillStyle = '#14163a';
    g.fillRect(cx - 6, G - 14, 12, 14);
    g.beginPath();
    g.arc(cx, G - 14, 6, Math.PI, 0);
    g.fill();
    for (let i = 0; i < 30; i++) {
      const a = Math.PI + rnd() * Math.PI,
        r = 1 + rnd() * 4.5;
      g.fillStyle = rnd() < 0.7 ? '#e8c060' : '#5a8aff';
      g.fillRect(cx + Math.cos(a) * r, G - 14 + Math.sin(a) * r, 0.75, 0.75);
    }
    g.fillStyle = '#ffcf8a';
    g.fillRect(cx - 4, G - 10, 8, 10);
    for (let k = 0; k < 14; k++) {
      g.fillStyle = SN;
      g.fillRect(cx - 13 + rnd() * 24, tt - 4 + rnd() * 12, 1.5, 0.6);
    }
    g.fillRect(cx - 13, tt + 9.4, 26, 0.6);
    bodyShade(g, cx - 13, tt + 10, 26, th - 10);
    {
      const ox = 222,
        oh = Math.min(G * 0.28, 52) | 0;
      g.fillStyle = '#20244a';
      g.fillRect(ox, G - oh, 44, oh);
      for (let y = G - oh + 2; y < G - 2; y += 2.5)
        for (let xx = ox + 1.5; xx < ox + 43; xx += 2.5) {
          const r = rnd();
          g.fillStyle =
            r < 0.7 ? '#2f4ab8' : r < 0.88 ? '#5a7adf' : r < 0.95 ? '#1c2c7a' : '#ff5f5f';
          g.fillRect(xx, y, 2, 2);
        }
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(ox + 14, G - oh, 0.75, oh);
      g.fillRect(ox + 30, G - oh, 0.75, oh);
      g.fillStyle = '#2a2e50';
      g.fillRect(ox - 1, G - oh - 1.5, 46, 2);
      snowLine(g, ox - 1, G - oh - 2.5, 46);
      const bg = g.createRadialGradient(ox + 22, G - oh / 2, 2, ox + 22, G - oh / 2, 50);
      bg.addColorStop(0, 'rgba(90,130,255,.22)');
      bg.addColorStop(1, 'rgba(90,130,255,0)');
      g.fillStyle = bg;
      g.fillRect(ox - 30, G - oh - 30, 104, oh + 30);
    }
    // corner café rotunda with striped canopy
    {
      const rx = 296,
        rw = 34,
        rh = 40;
      g.fillStyle = '#4a4070';
      g.fillRect(rx, G - rh, rw, rh);
      for (let wx = rx + 3; wx < rx + rw - 4; wx += 7) {
        g.fillStyle = '#1a1a3d';
        g.fillRect(wx, G - rh + 14, 5, 12);
        g.fillStyle = '#ffd27a';
        g.fillRect(wx + 0.5, G - rh + 14.5, 4, 11);
        g.fillStyle = '#7a4a2a';
        g.fillRect(wx + 1, G - rh + 22, 3, 3);
      }
      for (let i = 0; i < rw + 6; i += 2) {
        g.fillStyle = (i / 2) % 2 ? '#e9e3d3' : '#d8343a';
        g.fillRect(rx - 3 + i, G - rh - 3, 2, 5);
      }
      g.fillStyle = '#d8343a';
      g.beginPath();
      g.ellipse(rx + rw / 2, G - rh - 3, rw / 2 + 3, 9, 0, Math.PI, 0);
      g.fill();
      for (let i = -3; i <= 3; i++) {
        g.fillStyle = '#e9e3d3';
        g.beginPath();
        g.moveTo(rx + rw / 2, G - rh - 12);
        g.lineTo(rx + rw / 2 + i * 5.5 - 1, G - rh - 3);
        g.lineTo(rx + rw / 2 + i * 5.5 + 1, G - rh - 3);
        g.fill();
      }
      g.fillStyle = '#c9a24a';
      g.fillRect(rx + rw / 2 - 0.5, G - rh - 16, 1, 4);
      g.fillStyle = '#14163a';
      g.fillRect(rx + 6, G - rh + 4, rw - 12, 6);
      pxText(
        g,
        'CAFE',
        rx + rw / 2 - txtW('CAFE', 1) / 2,
        G - rh + 4.5,
        '#ff6aa8',
        1,
        'rgba(255,90,160,.35)',
      );
      neon.push([rx + 6, G - rh + 4, rw - 12, 6]);
      g.fillStyle = '#ffcf8a';
      g.fillRect(rx + 3, G - 10, rw - 6, 10);
      g.fillStyle = '#4a4070';
      for (let i = rx + 8; i < rx + rw - 3; i += 7) g.fillRect(i, G - 10, 1, 10);
      for (let i = 0; i < 12; i++) {
        g.fillStyle = SN;
        g.fillRect(rx + rw / 2 + (rnd() - 0.5) * (rw + 2), G - rh - 4 - rnd() * 7, 1.5, 0.6);
      }
      bodyShade(g, rx, G - rh, rw, rh);
    }
    palace(g, 340, 140, (hp_ * 0.94) | 0, '#463c6a', wins, {
      lit: 0.5,
      roof: '#2a2450',
      shops: shops(340, 140, ['KAUFHAUS', 'BUCH', 'MODE', 'KINO', 'BAR', 'KAFFEE']),
    });
  });
  const near = layer(384, H, (g) => {
    for (const p of [44, 236]) lampGlow(g, p, G - 46);
    for (const [tp, th] of [
      [100, 36],
      [170, 32],
      [290, 36],
      [350, 30],
    ]) {
      bareTree(g, tp, th);
      g.fillStyle = 'rgba(255,230,170,.25)';
      for (let y = G - th; y < G - 2; y += 2) g.fillRect(tp - 0.5, y, 4, 1);
      g.fillStyle = '#fff1c0';
      for (let y = G - th; y < G - 2; y += 2) g.fillRect(tp + ((y / 2) % 2 ? 0 : 2), y, 1, 1);
      const cy = G - th - th * 0.28;
      for (let i = 0; i < 80; i++) {
        const a = rnd() * 6.283,
          r = Math.sqrt(rnd()),
          lx = (tp + 1 + Math.cos(a) * r * th * 0.55) | 0,
          ly = (cy + Math.sin(a) * r * th * 0.4) | 0;
        g.fillStyle = 'rgba(255,220,150,.22)';
        g.fillRect(lx - 0.5, ly - 0.5, 2, 2);
        g.fillStyle = rnd() < 0.9 ? '#fff1c0' : '#ff8ab0';
        g.fillRect(lx, ly, 1, 1);
      }
    }
    // kiosk
    {
      const kx = 196;
      g.fillStyle = '#2a4a3e';
      g.fillRect(kx, G - 22, 26, 22);
      g.fillStyle = '#ffcf8a';
      g.fillRect(kx + 3, G - 18, 20, 9);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = ['#d8343a', '#5fd3ff', '#ffd25f', '#e9e3d3', '#ff5fa2', '#b6ff5f'][i];
        g.fillRect(kx + 4 + i * 3.2, G - 17 + (i % 2), 2.5, 3.5);
      }
      g.fillStyle = '#1a3a34';
      g.fillRect(kx - 2, G - 25, 30, 4);
      pxText(g, 'ZEITUNGEN', kx + 13 - txtW('ZEITUNGEN', 0.5) / 2, G - 24.3, '#e9e3d3', 0.5);
      g.fillStyle = '#5a3a2a';
      g.fillRect(kx + 2, G - 9, 22, 1.5);
      snowLine(g, kx - 2, G - 26, 30);
    }
    for (const p of [44, 236]) {
      const ly = G - 46;
      g.fillStyle = '#1d1c40';
      g.fillRect(p + 1, ly + 5, 2, 41);
      g.fillRect(p - 0.5, G - 4, 5, 4);
      g.fillRect(p - 5, ly + 4, 14, 1);
      for (const s_ of [-5, 7]) {
        g.fillRect(p + s_, ly - 1, 3, 1);
        g.fillStyle = '#ffe2a0';
        g.fillRect(p + s_, ly, 3, 4);
        g.fillStyle = '#1d1c40';
      }
      g.fillStyle = '#ffe2a0';
      g.fillRect(p, ly - 2, 4, 6);
      g.fillStyle = '#1d1c40';
      g.fillRect(p - 0.5, ly - 3, 5, 1);
      g.fillRect(p + 1.5, ly - 5, 1, 2);
      g.fillStyle = SN;
      g.fillRect(p - 0.5, ly - 3.6, 5, 0.6);
      g.fillRect(p - 5, ly - 1.6, 3, 0.6);
      g.fillRect(p + 7, ly - 1.6, 3, 0.6);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#4a4c6c';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    mosaic(g, w, 2, sw - 1);
    g.fillStyle = '#2e3050';
    for (let xx = 8; xx < w; xx += 32) {
      for (let k = 0; k < 6; k++) {
        g.fillRect(xx + k, 4 + k, 1, 1);
        g.fillRect(xx + 10 - k, 4 + k, 1, 1);
      }
    }
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.55) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.25) g.fillRect(i, 2 + ((rnd() * 4) | 0), 1, 1);
    }
    if (port) gndRoad(g, w, h, sw);
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [44, 236],
    lampY: G - 46,
    dFar: drawStar,
    wins,
    dyn,
    neon,
    walk: 8,
  };
}
