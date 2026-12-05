/*
 * Rudi Runs – zone 7/10 (ZN[6]): East Side Gallery – the painted wall along the Spree.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zEsg(port) {
  const bl = [],
    wins = [],
    dyn = [],
    neon = [],
    chim = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.1, G * 0.24, FC);
    bl.push(tower(g, 90, (G * 0.6) | 0, FC));
    // Treptowers
    const tx = 500,
      th = (G * 0.62) | 0;
    g.fillStyle = '#34306c';
    g.fillRect(tx, G - th, 22, th);
    g.fillRect(tx - 14, G - th * 0.45, 50, th * 0.45);
    for (let y = G - th + 4; y < G - 3; y += 3)
      for (let xx = tx + 2; xx < tx + 20; xx += 3) {
        g.fillStyle = rnd() < 0.3 ? '#9ad0ff' : '#433e80';
        g.fillRect(xx, y, 2, 1.5);
      }
    g.fillStyle = '#34306c';
    g.fillRect(tx + 10, G - th - 8, 1, 8);
    bl.push([tx + 10, G - th - 9]);
    g.fillStyle = SN;
    g.fillRect(tx, G - th - 1, 22, 1);
    // Molecule Man in the river
    const mx = 330,
      mh = (G * 0.36) | 0;
    for (let k = 0; k < 3; k++) {
      const fx = mx + k * 9 - 9,
        lean = (k - 1) * 3;
      g.fillStyle = '#8a8cb8';
      g.save();
      g.translate(fx, G);
      g.transform(1, 0, lean / mh, 1, 0, 0);
      g.fillRect(-3, -mh, 7, mh);
      g.beginPath();
      g.arc(0.5, -mh - 3, 3.5, 0, 7);
      g.fill();
      g.fillStyle = '#2e2a62';
      for (let i = 0; i < 6; i++) g.fillRect(-1.5 + (i % 2) * 2, -mh + 6 + i * 7, 2, 2.5);
      g.fillStyle = '#c8cce8';
      g.fillRect(-3, -mh, 1, mh);
      g.restore();
    }
    g.fillStyle = SN;
    g.fillRect(mx - 13, G - mh - 6.5, 3, 0.6);
    g.fillRect(mx - 4, G - mh - 6.5, 3, 0.6);
    g.fillRect(mx + 5, G - mh - 6.5, 3, 0.6);
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const wh = Math.min(34, Math.max(26, G * 0.2)) | 0,
      wt = G - wh;
    // behind the wall: towers, a club and the arena
    for (const [bx_, bw, bh] of [
      [6, 44, Math.min(G * 0.62, 120)],
      [56, 38, Math.min(G * 0.5, 96)],
    ]) {
      const top = (G - bh) | 0;
      g.fillStyle = '#2e2c60';
      g.fillRect(bx_, top, bw, bh);
      for (let wy = top + 5; wy < wt - 8; wy += 10)
        for (let wx = bx_ + 4; wx <= bx_ + bw - 8; wx += 8)
          win47(g, wx, wy, rnd() < 0.4, wins, rnd() < 0.4);
      snowLine(g, bx_ - 1, top - 1, bw + 2);
      bodyShade(g, bx_, top, bw, bh);
    }
    {
      const cx = 112,
        ct = (G - Math.min(G * 0.34, 64)) | 0;
      g.fillStyle = '#4a2a3a';
      g.fillRect(cx, ct, 64, G - ct);
      g.fillStyle = '#3a2030';
      for (let y = ct + 2; y < G; y += 3) g.fillRect(cx, y, 64, 0.5);
      for (let wx = cx + 5; wx < cx + 60; wx += 10) {
        g.fillStyle = '#1a1028';
        g.fillRect(wx, ct + 6, 6, 9);
        g.beginPath();
        g.arc(wx + 3, ct + 6, 3, Math.PI, 0);
        g.fill();
        g.fillStyle = rnd() < 0.5 ? '#ff6aa8' : '#2a1a3a';
        g.fillRect(wx + 1, ct + 7, 4, 7);
      }
      g.fillStyle = '#140818';
      g.fillRect(cx + 18, ct - 9, 28, 8);
      pxText(
        g,
        'CLUB',
        cx + 32 - txtW('CLUB', 1) / 2,
        ct - 7.5,
        '#ff6aa8',
        1,
        'rgba(255,90,160,.35)',
      );
      neon.push([cx + 18, ct - 9, 28, 8]);
      g.fillStyle = '#5a3a2a';
      g.fillRect(cx + 50, ct - 16, 5, 16);
      chim.push([cx + 52.5, ct - 16]);
      snowLine(g, cx - 1, ct - 1, 66);
      bodyShade(g, cx, ct, 64, G - ct);
    }
    {
      const ax = 300,
        aw = 172,
        at = (G - Math.min(G * 0.44, 84)) | 0;
      g.fillStyle = '#1c2046';
      g.fillRect(ax, at, aw, G - at);
      g.fillStyle = '#262c5a';
      for (let i = ax + 4; i < ax + aw; i += 8) g.fillRect(i, at + 12, 0.75, G - at - 12);
      for (let y = at + 16; y < G; y += 6) g.fillRect(ax, y, aw, 0.5);
      for (let y = at + 18; y < G - 4; y += 6)
        for (let xx = ax + 6; xx < ax + aw - 4; xx += 8)
          if (rnd() < 0.25) {
            g.fillStyle = 'rgba(160,200,255,.5)';
            g.fillRect(xx, y, 5, 3);
          }
      g.fillStyle = '#0e1028';
      g.fillRect(ax - 2, at, aw + 4, 12);
      dyn.push(['led', ax, at + 1, aw, 10]);
      g.fillStyle = '#e8ecff';
      g.fillRect(ax - 2, at - 1, aw + 4, 1);
      bodyShade(g, ax, at, aw, G - at);
    }
    for (const tp of [200, 250, 280]) hillTree(g, tp, wt, 18 + rnd() * 10);
    // the wall with its murals
    const murals = [
      (x0, w) => {
        for (let i = -wh; i < w; i += 2) {
          g.fillStyle = ['#d8343a', '#f07f1d', '#ffd25f', '#2f8f4a', '#2a6ab8', '#7a3ab8'][
            ((i + wh) / 2) % 6
          ];
          g.save();
          g.beginPath();
          g.rect(x0, wt, w, wh);
          g.clip();
          g.beginPath();
          g.moveTo(x0 + i, G);
          g.lineTo(x0 + i + wh, wt);
          g.lineTo(x0 + i + wh + 2, wt);
          g.lineTo(x0 + i + 2, G);
          g.fill();
          g.restore();
        }
      },
      (x0, w) => {
        g.fillStyle = '#5fd3ff';
        g.fillRect(x0, wt, w, wh);
        const cx = x0 + w / 2,
          cy = wt + wh / 2;
        g.fillStyle = '#ffd25f';
        g.beginPath();
        g.arc(cx, cy, wh * 0.36, 0, 7);
        g.fill();
        g.fillStyle = '#14163a';
        g.fillRect(cx - 4, cy - 3, 2, 3);
        g.fillRect(cx + 2, cy - 3, 2, 3);
        g.beginPath();
        g.arc(cx, cy + 1, 5, 0.2, Math.PI - 0.2);
        g.lineWidth = 1;
        g.strokeStyle = '#14163a';
        g.stroke();
        g.fillStyle = '#ff5fa2';
        g.fillRect(cx - 7, cy + 1, 2, 1.5);
        g.fillRect(cx + 5, cy + 1, 2, 1.5);
      },
      (x0, w) => {
        g.fillStyle = '#ff8ac0';
        g.fillRect(x0, wt, w, wh);
        for (let i = 0; i < 6; i++) {
          const hx = x0 + 4 + ((i * 13) % (w - 8)),
            hy = wt + 5 + ((i * 7) % (wh - 10));
          g.fillStyle = i % 2 ? '#d8343a' : '#ffffff';
          g.fillRect(hx, hy, 2, 2);
          g.fillRect(hx + 3, hy, 2, 2);
          g.fillRect(hx - 0.5, hy + 1, 6, 2);
          g.fillRect(hx + 0.5, hy + 3, 4, 1);
          g.fillRect(hx + 1.5, hy + 4, 2, 1);
        }
      },
      (x0, w) => {
        g.fillStyle = '#f2f2f2';
        g.fillRect(x0, wt, w, wh);
        const tx = ['FREIHEIT', 'BERLIN', 'LIEBE'][(rnd() * 3) | 0],
          p = Math.min(1.25, (w - 6) / (tx.length * 4));
        pxText(g, tx, x0 + (w - txtW(tx, p)) / 2, wt + wh / 2 - p * 2.5, '#d8343a', p);
        g.fillStyle = '#2a6ab8';
        g.fillRect(x0, G - 6, w, 2);
      },
      (x0, w) => {
        g.fillStyle = '#9ad0ff';
        g.fillRect(x0, wt, w, wh);
        g.fillStyle = '#e9e3d3';
        g.fillRect(x0, wt + wh * 0.55, w, wh * 0.45);
        const cx = x0 + w / 2,
          cy = wt + wh * 0.55;
        g.fillStyle = '#e9e3d3';
        g.beginPath();
        g.ellipse(cx, cy + 2, 13, 8, 0, Math.PI, 0);
        g.fill();
        g.fillStyle = '#c8c4bc';
        g.fillRect(cx - 13, cy + 2, 26, 6);
        g.fillStyle = '#5a8ab8';
        g.fillRect(cx - 8, cy - 4, 16, 4);
        g.fillStyle = '#ffd25f';
        g.fillRect(cx - 12, cy + 3, 4, 3);
        g.fillRect(cx + 8, cy + 3, 4, 3);
        g.fillStyle = '#3a3d4e';
        g.fillRect(cx - 6, cy + 3, 12, 3);
        g.fillStyle = '#14163a';
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * 6.283;
          g.fillRect(cx + Math.cos(a) * 16, cy + 2 + Math.sin(a) * 10, 2.5, 0.75);
        }
      },
      (x0, w) => {
        g.fillStyle = '#2a2a6a';
        g.fillRect(x0, wt, w, wh);
        for (let i = 0; i < w - 6; i += 9) {
          g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f', '#ff5fa2'][(i / 9) % 5];
          g.beginPath();
          g.arc(x0 + 6 + i, wt + wh * 0.42, 3.5, 0, 7);
          g.fill();
          g.fillRect(x0 + 4 + i, wt + wh * 0.42 + 2, 4.5, wh * 0.5);
          g.fillRect(x0 + 8.5 + i, wt + wh * 0.42 - 0.5, 1.5, 2);
        }
      },
      (x0, w) => {
        const sg = g.createLinearGradient(0, wt, 0, G);
        sg.addColorStop(0, '#ff9a5a');
        sg.addColorStop(1, '#7a3ab8');
        g.fillStyle = sg;
        g.fillRect(x0, wt, w, wh);
        g.fillStyle = '#ffd25f';
        g.beginPath();
        g.arc(x0 + w / 2, wt + wh * 0.6, wh * 0.3, Math.PI, 0);
        g.fill();
        for (let k = 0; k < 4; k++) {
          g.fillStyle = k % 2 ? '#2a6ab8' : '#5fd3ff';
          for (let i = 0; i < w; i += 1)
            g.fillRect(x0 + i, wt + wh * 0.62 + k * 3 + Math.sin(i * 0.5 + k) * 0.8, 1, 2);
        }
      },
      (x0, w) => {
        g.fillStyle = '#14163a';
        g.fillRect(x0, wt, w, wh);
        for (let r = 12; r > 0; r -= 3) {
          g.fillStyle = ['#ffd25f', '#ff5fa2', '#5fd3ff', '#b6ff5f'][(r / 3) % 4];
          g.beginPath();
          g.arc(x0 + w * 0.35, wt + wh / 2, r, 0, 7);
          g.fill();
        }
        g.fillStyle = '#f2f2f2';
        g.beginPath();
        g.moveTo(x0 + w * 0.6, G - 3);
        g.lineTo(x0 + w * 0.8, wt + 4);
        g.lineTo(x0 + w - 2, G - 3);
        g.fill();
      },
    ];
    let mx = 0,
      mi = (rnd() * 8) | 0;
    while (mx < 480) {
      const mw = Math.min(480 - mx, 40 + ((rnd() * 4) | 0) * 10);
      murals[mi++ % murals.length](mx, mw);
      mx += mw;
    }
    g.fillStyle = 'rgba(20,16,50,.28)';
    g.fillRect(0, wt, 480, wh);
    for (let i = 0; i < 26; i++) {
      const tx = rnd() * 470,
        ty = G - 4 - rnd() * 8;
      g.strokeStyle = ['#14163a', '#f2f2f2', '#ff5fa2'][(rnd() * 3) | 0];
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(tx, ty);
      for (let q = 1; q < 6; q++) g.lineTo(tx + q * 1.4, ty + Math.sin(q * 2.1 + i) * 1.6);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let i = 0; i < 480; i += 10) g.fillRect(i, wt + 2, 0.75, wh - 2);
    g.fillStyle = 'rgba(255,255,255,.1)';
    for (let i = 1; i < 480; i += 10) g.fillRect(i, wt + 2, 0.5, wh - 2);
    g.fillStyle = '#9a98b0';
    g.fillRect(0, wt - 2, 480, 3);
    g.fillStyle = '#c8c4d8';
    g.fillRect(0, wt - 2, 480, 1);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(0, wt + 1, 480, 1);
    snowLine(g, 0, wt - 3, 480);
  });
  const near = layer(384, H, (g) => {
    for (const p of [70, 262]) lampGlow(g, p, G - 42);
    // Currywurst truck
    {
      const tx = 130,
        tt = G - 20;
      g.fillStyle = '#e9e3d3';
      if (g.roundRect) {
        g.beginPath();
        g.roundRect(tx, tt, 44, 17, 3);
        g.fill();
      } else g.fillRect(tx, tt, 44, 17);
      g.fillStyle = '#d8343a';
      g.fillRect(tx, tt + 12, 44, 5);
      g.fillStyle = '#ffcf8a';
      g.fillRect(tx + 6, tt + 4, 26, 7);
      g.fillStyle = '#e8a050';
      g.fillRect(tx + 6, tt + 9, 26, 2);
      g.fillStyle = '#c8c4bc';
      g.fillRect(tx + 4, tt + 3, 30, 1);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#a04a2a';
        g.fillRect(tx + 9 + i * 6, tt + 7, 4, 1.5);
        g.fillStyle = '#d8343a';
        g.fillRect(tx + 9 + i * 6, tt + 6.5, 4, 0.75);
      }
      g.fillStyle = '#14163a';
      g.fillRect(tx + 35, tt + 3, 7, 8);
      g.fillStyle = '#9ad0ff';
      g.fillRect(tx + 36, tt + 4, 5, 4);
      g.fillStyle = '#5a3a2a';
      g.fillRect(tx + 38, tt - 6, 3, 6);
      g.fillStyle = '#111';
      for (const wx of [tx + 8, tx + 36]) {
        g.beginPath();
        g.arc(wx, G - 1.5, 2.6, 0, 7);
        g.fill();
      }
      g.fillStyle = '#8a8cab';
      for (const wx of [tx + 8, tx + 36]) {
        g.beginPath();
        g.arc(wx, G - 1.5, 1, 0, 7);
        g.fill();
      }
      g.fillStyle = '#ffd25f';
      g.fillRect(tx + 8, tt - 6, 26, 5);
      pxText(g, 'CURRY 36', tx + 21 - txtW('CURRY 36', 0.5) / 2, tt - 4.8, '#d8343a', 0.5);
      for (let i = 0; i <= 12; i++) {
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4];
        g.fillRect(tx + i * 3.6, tt - 0.5 + Math.sin((i / 12) * Math.PI) * 1.5, 0.8, 0.8);
      }
      snowLine(g, tx + 2, tt - 1, 40);
      snowLine(g, tx + 8, tt - 7, 26);
    }
    // bike rack with bikes
    for (let k = 0; k < 3; k++) {
      const bx_ = 196 + k * 12;
      g.strokeStyle = '#6a6c8a';
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(bx_ + 3, G, 4, Math.PI, 0);
      g.stroke();
      g.strokeStyle = '#14163a';
      for (const wx of [bx_, bx_ + 8]) {
        g.beginPath();
        g.arc(wx, G - 3, 3, 0, 7);
        g.stroke();
      }
      g.strokeStyle = ['#d8343a', '#2f8f7a', '#ffd25f'][k];
      g.beginPath();
      g.moveTo(bx_, G - 3);
      g.lineTo(bx_ + 3, G - 7);
      g.lineTo(bx_ + 7, G - 7);
      g.lineTo(bx_ + 8, G - 3);
      g.moveTo(bx_ + 3, G - 7);
      g.lineTo(bx_ + 4, G - 3);
      g.stroke();
      g.fillStyle = SN;
      g.fillRect(bx_ + 2, G - 8, 2, 0.6);
    }
    // Litfaßsäule with posters
    {
      const lx = 310;
      g.fillStyle = '#2a4a3e';
      g.fillRect(lx - 1, G - 30, 14, 3);
      g.fillRect(lx + 3, G - 33, 6, 3);
      g.fillRect(lx - 1, G - 2, 14, 2);
      for (let y = G - 27; y < G - 2; y += 5) {
        g.fillStyle = ['#ff5fa2', '#5fd3ff', '#ffd25f', '#e9e3d3', '#7a3ab8'][(rnd() * 5) | 0];
        g.fillRect(lx, y, 12, 5);
        g.fillStyle = 'rgba(20,22,58,.5)';
        g.fillRect(lx + 2, y + 1, 5, 1);
        g.fillRect(lx + 2, y + 3, 7, 0.5);
      }
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(lx + 8, G - 27, 4, 25);
      g.fillStyle = SN;
      g.fillRect(lx - 1, G - 31, 14, 1);
      g.fillRect(lx + 3, G - 34, 6, 1);
    }
    bareTree(g, 30, 32);
    bareTree(g, 350, 26);
    g.fillStyle = '#2a2a3a';
    g.fillRect(280, G - 9, 7, 9);
    g.fillStyle = '#f07f1d';
    g.fillRect(280, G - 7, 7, 1);
    g.fillStyle = SN;
    g.fillRect(279.5, G - 9.6, 8, 0.7);
    for (const p of [70, 262]) gasLamp(g, p, G - 42);
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#56587a';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 5) {
      g.fillStyle = '#44466a';
      g.fillRect(0, y, w, 0.5);
      for (let xx = ((y / 5) | 0) % 2 ? 5 : 0; xx < w; xx += 10) g.fillRect(xx, y, 0.5, 5);
    }
    const by = Math.min(12, sw - 6);
    g.fillStyle = '#6a3448';
    g.fillRect(0, by, w, 5);
    g.fillStyle = '#e8ecff';
    g.fillRect(0, by, w, 0.5);
    g.fillRect(0, by + 4.5, w, 0.5);
    g.fillRect(40, by + 2, 6, 0.5);
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.6) g.fillRect(i, 1, 1, 1);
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
    lamps: [70, 262],
    lampY: G - 42,
    dNear: (off) =>
      nearEach(off, 0.6, 384, [[169.5, G - 26]], (sx, it) => {
        for (let i = 0; i < 4; i++) {
          const a = (t * 0.6 + i / 4) % 1;
          x.globalAlpha = 0.4 * (1 - a);
          x.fillStyle = '#c9ccd6';
          x.beginPath();
          x.ellipse(sx - a * (4 + wind * 0.06), it[1] - a * 12, 1 + a * 3, 1 + a * 2, 0, 0, 7);
          x.fill();
        }
        x.globalAlpha = 1;
      }),
    wins,
    dyn,
    neon,
    chim,
    walk: 6,
  };
}
