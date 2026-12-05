/*
 * Rudi Runs – zone 8/10 (ZN[7]): Mauerpark – hill, swings and the flea market.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zMauer(port) {
  const bl = [],
    dyn = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.12, G * 0.3, FC);
    bl.push(tower(g, 560, (G * 0.72) | 0, FC));
    for (const mx of [70, 250]) {
      const mh = (G * 0.62) | 0,
        top = G - mh;
      g.fillStyle = '#2e2a62';
      g.fillRect(mx, top, 1, mh);
      g.fillRect(mx + 4, top, 1, mh);
      for (let y = top; y < G; y += 4) for (let k = 0; k < 4; k++) g.fillRect(mx + k, y + k, 1, 1);
      g.fillStyle = '#3a3474';
      g.fillRect(mx - 6, top - 9, 17, 9);
      const lg = g.createRadialGradient(mx + 2.5, top - 4, 1, mx + 2.5, top - 4, 22);
      lg.addColorStop(0, 'rgba(230,240,255,.5)');
      lg.addColorStop(1, 'rgba(230,240,255,0)');
      g.fillStyle = lg;
      g.fillRect(mx - 20, top - 26, 45, 44);
      g.fillStyle = '#f4f8ff';
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 5; c++) g.fillRect(mx - 5 + c * 3.2, top - 8 + r * 2.8, 2.2, 1.8);
      bl.push([mx + 2, top - 11]);
    }
    // Gethsemanekirche
    const kx = 410,
      kh = (G * 0.5) | 0;
    g.fillStyle = '#4a2e48';
    g.fillRect(kx - 20, G - kh * 0.35, 52, kh * 0.35);
    g.fillRect(kx, G - kh * 0.75, 12, kh * 0.75);
    for (let k = 0; k < kh * 0.25; k++)
      g.fillRect(
        kx + 6 - 6 * (1 - k / (kh * 0.25)),
        G - kh * 0.75 - kh * 0.25 + k,
        12 * (1 - (1 - k / (kh * 0.25))),
        1,
      );
    g.fillStyle = '#e0b060';
    g.fillRect(kx + 4, G - kh * 0.6, 4, 6);
    g.fillRect(kx - 12, G - kh * 0.25, 3, 5);
    g.fillRect(kx + 22, G - kh * 0.25, 3, 5);
    bl.push([kx + 6, G - kh - 2]);
    haze(g, 640);
  });
  const hh = Math.min(G * 0.25, 54),
    hy = (xx) => G - 6 - hh * Math.pow(Math.max(0, Math.sin((xx / 480) * Math.PI)), 1.3);
  const mid = layer(480, H, (g) => {
    const sg = g.createLinearGradient(0, G - 6 - hh, 0, G);
    sg.addColorStop(0, '#aab2d8');
    sg.addColorStop(0.5, '#7a82b0');
    sg.addColorStop(1, '#4e5486');
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(0, G);
    for (let xx = 0; xx <= 480; xx += 2) g.lineTo(xx, hy(xx));
    g.lineTo(480, G);
    g.fill();
    g.fillStyle = '#e8ecff';
    for (let xx = 0; xx < 480; xx++) if (rnd() < 0.7) g.fillRect(xx, hy(xx), 1, 0.75);
    for (let i = 0; i < 300; i++) {
      const xx = rnd() * 480,
        yy = hy(xx) + 2 + rnd() * (G - hy(xx));
      g.fillStyle = rnd() < 0.5 ? '#6a72a0' : '#eef2ff';
      g.fillRect(xx | 0, yy | 0, 1, 0.5);
    }
    g.strokeStyle = 'rgba(90,90,140,.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(150, G);
    g.quadraticCurveTo(200, hy(220) + 12, 240, hy(240) + 2);
    g.stroke();
    // path lanterns and sledges on the slope
    for (const lx of [170, 205, 275, 310]) {
      const ly = hy(lx) + 3;
      const lg = g.createRadialGradient(lx, ly - 6, 0.5, lx, ly - 6, 12);
      lg.addColorStop(0, 'rgba(255,205,130,.45)');
      lg.addColorStop(1, 'rgba(255,205,130,0)');
      g.fillStyle = lg;
      g.fillRect(lx - 12, ly - 18, 24, 24);
      g.fillStyle = '#1d1c40';
      g.fillRect(lx - 0.5, ly - 6, 1, 7);
      g.fillStyle = '#ffe2a0';
      g.fillRect(lx - 1, ly - 7.5, 2, 2);
      g.fillStyle = SN;
      g.fillRect(lx - 1, ly - 8, 2, 0.5);
    }
    for (const [sx, c] of [
      [190, '#d8343a'],
      [292, '#2a6ab8'],
      [440, '#2f8f7a'],
    ]) {
      const sy = hy(sx) + 4,
        dir = sx < 240 ? -1 : 1;
      g.save();
      g.translate(sx, sy);
      g.rotate(dir * 0.35);
      g.fillStyle = '#7a4a2a';
      g.fillRect(-4, 0, 8, 1);
      g.fillRect(-4, -1, 1, 1);
      g.fillStyle = c;
      g.fillRect(-1.5, -4, 3, 4);
      g.fillStyle = '#e8b177';
      g.fillRect(-1, -5.5, 2, 1.5);
      g.fillStyle = '#ffd25f';
      g.fillRect(-1, -6, 2, 0.75);
      g.restore();
    }
    // flea market tents at the foot of the hill
    for (let k = 0; k < 4; k++) {
      const tx = 6 + k * 28,
        tt = G - 18,
        cs = [
          ['#e9e3d3', '#d8343a'],
          ['#e9e3d3', '#2f8f7a'],
          ['#e9e3d3', '#2a6ab8'],
          ['#e9e3d3', '#f07f1d'],
        ][k];
      g.fillStyle = '#3a3a5a';
      g.fillRect(tx + 1, tt, 1, 18);
      g.fillRect(tx + 24, tt, 1, 18);
      for (let i = 0; i < 26; i += 2) {
        g.fillStyle = cs[(i / 2) % 2];
        g.fillRect(tx + i, tt - 4 + Math.abs(i - 13) * 0.2, 2, 4);
      }
      g.fillStyle = '#ffcf8a';
      g.fillRect(tx + 3, tt + 8, 20, 6);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = ['#5fd3ff', '#ffd25f', '#ff5fa2', '#b6ff5f', '#a07fc0', '#e9e3d3'][
          (rnd() * 6) | 0
        ];
        g.fillRect(tx + 4 + i * 2.4, tt + 10 - (i % 2), 1.6, 2 + (i % 2));
      }
      g.fillStyle = '#5a3a2a';
      g.fillRect(tx + 2, tt + 14, 22, 1.5);
      snowLine(g, tx, tt - 5, 26);
      for (let i = 0; i <= 8; i++) {
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][(i + k) % 4];
        g.fillRect(tx + i * 3.2, tt + 1 + Math.sin((i / 8) * Math.PI) * 1.5, 0.8, 0.8);
      }
    }
    // the big swing on top of the hill
    {
      const sx = 236,
        sy = hy(240),
        fh = Math.min(32, hh * 0.7);
      g.strokeStyle = '#3a2a2a';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(sx - 4, sy + 1);
      g.lineTo(sx + 1, sy - fh);
      g.lineTo(sx + 5, sy + 1);
      g.moveTo(sx + 12, sy + 1);
      g.lineTo(sx + 17, sy - fh);
      g.lineTo(sx + 21, sy + 1);
      g.stroke();
      g.fillStyle = '#5a3a2a';
      g.fillRect(sx - 1, sy - fh - 1, 20, 2);
      g.fillStyle = SN;
      g.fillRect(sx - 1, sy - fh - 1.6, 20, 0.7);
      dyn.push(['swing', sx + 5, sy - fh + 1, fh - 6]);
    }
    for (const tp of [70, 130, 180, 300, 330, 420]) hillTree(g, tp, hy(tp) + 2, 14 + rnd() * 10);
    // fairy lights strung between the trees on the ridge
    for (const [a0, a1] of [
      [130, 180],
      [300, 330],
      [330, 420],
    ]) {
      const y0 = hy(a0) - 12,
        y1 = hy(a1) - 12;
      for (let i = 0; i <= 24; i++) {
        const f = i / 24,
          lx = a0 + (a1 - a0) * f,
          ly = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 5;
        g.fillStyle = 'rgba(255,210,140,.25)';
        g.fillRect(lx - 0.5, ly - 0.5, 2, 2);
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f', '#fff1c0'][i % 5];
        g.fillRect(lx, ly, 1, 1);
      }
    }
    // Bearpit amphitheatre
    {
      const ax = 350,
        ay = hy(380) + 4;
      for (let k = 0; k < 6; k++) {
        const w = 70 - k * 8,
          y = ay + k * 3.2;
        g.fillStyle = k % 2 ? '#8a8cab' : '#6a6c8a';
        g.fillRect(ax + 35 - w / 2, y, w, 3);
        g.fillStyle = '#e8ecff';
        g.fillRect(ax + 35 - w / 2, y, w, 0.6);
        for (let i = 0; i < w / 7; i++)
          if (rnd() < 0.55) {
            const px = ax + 35 - w / 2 + 2 + rnd() * (w - 4);
            g.fillStyle = ['#2a2a50', '#5a2a3a', '#2f5a46', '#1f3a6a'][(rnd() * 4) | 0];
            g.fillRect(px, y - 2.5, 1.5, 2.5);
            g.fillStyle = '#e8b177';
            g.fillRect(px + 0.25, y - 3.5, 1, 1);
          }
      }
      const by = ay + 19;
      g.fillStyle = '#3a3a5a';
      g.fillRect(ax + 26, by, 18, 3);
      g.fillStyle = '#14163a';
      g.fillRect(ax + 28, by - 5, 3, 5);
      g.fillRect(ax + 39, by - 5, 3, 5);
      g.fillStyle = '#d8343a';
      g.fillRect(ax + 34.5, by - 4, 1.5, 4);
      g.fillStyle = '#ffd25f';
      g.fillRect(ax + 34.5, by - 5.5, 1.5, 1.5);
      for (let i = 0; i <= 14; i++) {
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4];
        g.fillRect(ax + 14 + i * 3, by - 10 + Math.sin((i / 14) * Math.PI) * 2.5, 0.8, 0.8);
      }
    }
  });
  const near = layer(384, H, (g) => {
    for (const p of [40, 330]) lampGlow(g, p, G - 40);
    // graffiti-covered Hinterlandmauer
    {
      const wx = 110,
        ww = 150,
        wt = G - 16;
      g.fillStyle = '#8a889e';
      g.fillRect(wx, wt, ww, 16);
      for (let i = 0; i < 18; i++) {
        const tx = wx + rnd() * (ww - 20),
          ty = wt + 3 + rnd() * 9,
          c1 = ['#ff5fa2', '#5fd3ff', '#b6ff5f', '#ffd25f', '#a07fc0', '#f07f1d', '#d8343a'][
            (rnd() * 7) | 0
          ];
        g.strokeStyle = '#14163a';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(tx, ty);
        for (let q = 1; q < 8; q++) g.lineTo(tx + q * 2.2, ty + Math.sin(q * 1.6 + i) * 3);
        g.stroke();
        g.strokeStyle = c1;
        g.lineWidth = 1.1;
        g.stroke();
      }
      pxText(g, 'MAUERPARK', wx + 40, wt + 5, '#ffffff', 0.75, 'rgba(20,22,58,.8)');
      g.fillStyle = 'rgba(0,0,0,.3)';
      for (let i = wx; i < wx + ww; i += 12) g.fillRect(i, wt + 1, 0.75, 15);
      g.fillStyle = '#6a6c8a';
      g.fillRect(wx - 1, wt - 1, ww + 2, 2);
      snowLine(g, wx - 1, wt - 2, ww + 2);
    }
    // fire barrel and karaoke sign
    {
      const fx = 282;
      g.fillStyle = '#3a3040';
      g.fillRect(fx, G - 10, 9, 10);
      g.fillStyle = '#5a4a50';
      g.fillRect(fx, G - 8, 9, 0.75);
      g.fillRect(fx, G - 3, 9, 0.75);
      g.fillStyle = '#ff7a2a';
      g.fillRect(fx + 1, G - 10.5, 7, 1);
      const fg = g.createRadialGradient(fx + 4.5, G - 12, 1, fx + 4.5, G - 12, 26);
      fg.addColorStop(0, 'rgba(255,150,60,.6)');
      fg.addColorStop(1, 'rgba(255,150,60,0)');
      g.fillStyle = fg;
      g.fillRect(fx - 22, G - 38, 54, 38);
    }
    {
      const kx = 72;
      g.fillStyle = '#2a2a50';
      g.fillRect(kx + 8, G - 22, 1.5, 22);
      g.fillStyle = '#140818';
      g.fillRect(kx, G - 30, 26, 8);
      pxText(
        g,
        'KARAOKE',
        kx + 13 - txtW('KARAOKE', 0.5) / 2,
        G - 28.2,
        '#5fd3ff',
        0.5,
        'rgba(95,211,255,.3)',
      );
      g.fillStyle = '#ff5fa2';
      g.fillRect(kx + 2, G - 24.5, 22, 0.6);
      g.fillStyle = SN;
      g.fillRect(kx, G - 30.6, 26, 0.7);
    }
    bareTree(g, 20, 30);
    bareTree(g, 352, 34);
    g.fillStyle = '#5a3a2a';
    g.fillRect(300, G - 6, 18, 1.5);
    g.fillRect(300, G - 10, 18, 1.5);
    g.fillStyle = '#2a2a3a';
    g.fillRect(301, G - 4.5, 1.5, 4.5);
    g.fillRect(315.5, G - 4.5, 1.5, 4.5);
    g.fillStyle = SN;
    g.fillRect(300, G - 6.6, 18, 0.7);
    g.fillRect(300, G - 10.6, 18, 0.7);
    for (const p of [40, 330]) gasLamp(g, p, G - 40);
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 26 : h;
    g.fillStyle = '#5a5470';
    g.fillRect(0, 0, w, sw);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = ['#6e6884', '#46425c', '#7a7490'][i % 3];
      g.fillRect((rnd() * w) | 0, (rnd() * sw) | 0, rnd() < 0.5 ? 1 : 0.5, 0.5);
    }
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.75) g.fillRect(i, 0, 1, 1);
      if (rnd() < 0.35) g.fillRect(i, 1 + ((rnd() * 3) | 0), 1, 1);
      if (rnd() < 0.2) g.fillRect(i, sw - 1 - ((rnd() * 2) | 0), 1, 1);
    }
    g.fillStyle = 'rgba(30,30,60,.4)';
    g.fillRect(12, Math.min(9, sw - 4), 6, 1);
    g.fillRect(14, Math.min(10, sw - 3), 3, 1);
    if (port) {
      const fg = g.createLinearGradient(0, sw, 0, h);
      fg.addColorStop(0, '#c8cee8');
      fg.addColorStop(1, '#8a92bc');
      g.fillStyle = fg;
      g.fillRect(0, sw, w, h - sw);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = rnd() < 0.5 ? '#6a72a0' : '#eef2ff';
        g.fillRect((rnd() * w) | 0, (sw + 1 + rnd() * (h - sw - 2)) | 0, 1, rnd() < 0.5 ? 2 : 1);
      }
    }
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [40, 330],
    lampY: G - 40,
    dNear: (off) =>
      nearEach(off, 0.6, 384, [[286.5]], (sx) => {
        for (let i = 0; i < 7; i++) {
          const a = (t * 1.6 + i / 7) % 1,
            fx = sx + Math.sin(i * 2.3 + t * 7) * 2.2 * (1 - a);
          x.globalAlpha = 1 - a;
          rect(fx - 1, G - 11 - a * 9, 2 * (1 - a) + 0.5, 2, a < 0.4 ? '#ffd25f' : '#ff6a2a');
        }
        x.globalAlpha = 1;
        if (((t * 9) | 0) % 5 === 0)
          rect(sx + Math.sin(t * 13) * 3, G - 22 - ((t * 20) % 8), 0.5, 0.5, '#ffd27a');
      }),
    dyn,
    walk: 5,
  };
}
