/*
 * Rudi Runs – zone 5/10 (ZN[4]): Brandenburger Tor – Pariser Platz, Quadriga and searchlights.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
// searchlights that sweep the winter sky behind the Brandenburg Gate
function drawBeams(off) {
  x.save();
  x.imageSmoothingEnabled = true;
  x.globalCompositeOperation = 'lighter';
  nearEach(off, 0.12, 640, [[218], [262]], (sx, it) => {
    x.save();
    x.translate(sx, G - 30);
    x.rotate(Math.PI + Math.sin(t * 0.35 + it[0]) * 0.45);
    x.globalAlpha = 0.22;
    x.drawImage(ray, -9, 0, 18, G * 1.1);
    x.restore();
  });
  x.restore();
}
function zTor(port) {
  const bl = [],
    wins = [],
    dyn = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.08, G * 0.22, FC);
    const rw = 128,
      rx = 40,
      rh = (G * 0.17) | 0,
      rt = G - rh;
    g.fillStyle = '#3e3678';
    g.fillRect(rx, rt, rw, rh);
    for (const tx of [rx - 4, rx + rw - 10]) g.fillRect(tx, rt - 7, 14, rh + 7);
    g.fillStyle = '#463e86';
    g.fillRect(rx + 44, rt - 5, 40, rh + 5);
    for (let k = 0; k < 7; k++) g.fillRect(rx + 46 + k * 2.5, rt - 6 - k, 36 - k * 5, 1);
    g.fillStyle = '#2c2662';
    for (let c = rx + 47; c < rx + 82; c += 5) g.fillRect(c + 2, rt - 2, 1.5, rh - 2);
    relief(g, rx + 4, rt + 2, 38, rh - 4, 6, 2, 3, 2, 0.35);
    relief(g, rx + 86, rt + 2, 38, rh - 4, 6, 2, 3, 2, 0.35);
    const dx = rx + rw / 2,
      dy = rt - 12,
      dr = 13;
    const dg = g.createRadialGradient(dx, dy, 1, dx, dy, dr + 10);
    dg.addColorStop(0, 'rgba(255,220,160,.45)');
    dg.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = dg;
    g.fillRect(dx - 24, dy - 24, 48, 34);
    g.fillStyle = 'rgba(150,190,255,.55)';
    g.beginPath();
    g.arc(dx, dy, dr, Math.PI, 0);
    g.fill();
    g.fillStyle = '#ffe2a0';
    g.fillRect(dx - 3, dy - 6, 6, 6);
    g.fillStyle = '#d8e4ff';
    for (let k = 1; k < 5; k++) {
      const yy = dy - (dr * k) / 5,
        hw = Math.sqrt(dr * dr - (dy - yy) * (dy - yy));
      g.fillRect(dx - hw, yy, hw * 2, 0.5);
    }
    for (let k = -3; k <= 3; k++)
      g.fillRect(
        dx + k * 3.5,
        dy - Math.sqrt(dr * dr - k * k * 12.25),
        0.5,
        Math.sqrt(dr * dr - k * k * 12.25),
      );
    g.fillStyle = '#463e86';
    g.fillRect(dx - dr - 1, dy, dr * 2 + 2, 2);
    g.fillStyle = SN;
    g.fillRect(rx - 4, rt - 8, rw + 8, 1);
    g.fillRect(dx - dr, dy - 1, dr * 2, 0.6);
    // Siegessäule behind the gate
    const sh = (G * 0.5) | 0;
    g.fillStyle = FC;
    g.fillRect(320, G - 10, 16, 10);
    g.fillRect(323, G - 16, 10, 6);
    g.fillRect(326, G - sh, 4, sh);
    for (let y = G - sh + 8; y < G - 18; y += 9) g.fillRect(325, y, 6, 1.5);
    g.fillStyle = '#e8c060';
    g.fillRect(326.5, G - sh - 6, 3, 6);
    g.fillRect(325, G - sh - 5, 6, 1);
    g.fillRect(324, G - sh - 6, 2, 1);
    g.fillRect(330, G - sh - 6, 2, 1);
    g.fillRect(327.5, G - sh - 8, 1, 2);
    bl.push([328, G - sh - 10]);
    bl.push(tower(g, 540, (G * 0.66) | 0, FC));
    bl.push(crane(g, 220, (G - G * 0.32) | 0, '#352f6c'));
    haze(g, 640);
  });
  const mid = layer(480, H, (g) => {
    const hp_ = Math.min(96, Math.max(60, G * 0.48)) | 0;
    // Hotel and embassies around Pariser Platz
    palace(g, 0, 118, hp_, '#4a4070', wins, { lit: 0.55, roof: '#2a2450' });
    for (const fx of [20, 58, 96]) {
      g.fillStyle = '#c9ccd6';
      g.fillRect(fx, G - hp_ - 22, 0.5, 13);
      dyn.push([
        'flag',
        fx,
        G - hp_ - 22,
        0,
        fx === 58 ? ['#d8343a', '#f2f2f2', '#d8343a'] : ['#1a1a1a', '#d8343a', '#ffcc00'],
      ]);
    }
    g.fillStyle = '#ffcf8a';
    g.fillRect(40, G - 16, 38, 2);
    pxText(g, 'HOTEL', 49, G - 21, '#ffd27a', 0.75, 'rgba(255,210,122,.3)');
    palace(g, 362, 118, (hp_ * 0.92) | 0, '#3e3a6a', wins, { lit: 0.45, cool: 1 });
    // glass academy facade
    {
      const ax = 395,
        at = G - ((hp_ * 0.92) | 0) + 10;
      g.fillStyle = '#20284e';
      g.fillRect(ax, at, 40, G - at - 14);
      for (let y = at + 2; y < G - 16; y += 4)
        for (let xx = ax + 2; xx < ax + 38; xx += 4) {
          g.fillStyle = rnd() < 0.35 ? '#9ab8ff' : '#2e3a6a';
          g.fillRect(xx, y, 3, 3);
        }
    }
    // the gate
    const gx = 175,
      gw = 150,
      gh = Math.min(84, Math.max(58, G * 0.42)) | 0,
      ch = (gh * 0.56) | 0,
      ct = G - 5 - ch,
      warm = (y0, y1) => {
        const gr = g.createLinearGradient(0, y0, 0, y1);
        gr.addColorStop(0, '#c8b496');
        gr.addColorStop(0.5, '#a08a86');
        gr.addColorStop(1, '#6e5a6e');
        return gr;
      };
    for (const wx of [gx - 34, gx + gw + 2]) {
      const wt = G - ((gh * 0.42) | 0);
      g.fillStyle = '#a07a5a';
      g.fillRect(wx, wt, 32, G - wt);
      g.fillStyle = warm(wt, G);
      for (let c = 3; c < 30; c += 9) g.fillRect(wx + c, wt + 4, 4, G - wt - 4);
      g.fillStyle = '#5a3e3a';
      for (let c = 7; c < 28; c += 9) g.fillRect(wx + c, wt + 5, 5, G - wt - 6);
      g.fillStyle = '#c9a070';
      g.fillRect(wx - 1, wt, 34, 4);
      for (let k = 0; k < 5; k++) g.fillRect(wx + 3 + k * 3, wt - 1 - k, 26 - k * 6, 1);
      snowLine(g, wx - 1, wt - 1, 34);
    }
    g.fillStyle = '#5a4050';
    g.fillRect(gx - 2, G - 5, gw + 4, 5);
    g.fillStyle = '#7a5a5a';
    g.fillRect(gx - 2, G - 5, gw + 4, 1);
    const cols = [6, 30, 54, 88, 112, 136];
    for (let i = 0; i < 5; i++) {
      const a = gx + cols[i] + 8,
        b = gx + cols[i + 1];
      g.fillStyle = '#1c1838';
      g.fillRect(a, ct, b - a, G - 5 - ct);
      g.fillStyle = '#2a2448';
      g.fillRect(a + 3, ct + 2, b - a - 6, G - 5 - ct - 2);
      const pg = g.createLinearGradient(0, ct, 0, G - 5);
      pg.addColorStop(0, 'rgba(255,200,130,0)');
      pg.addColorStop(1, 'rgba(255,190,120,.3)');
      g.fillStyle = pg;
      g.fillRect(a, ct, b - a, G - 5 - ct);
      g.fillStyle = '#3e2e40';
      g.fillRect(a + 3, ct + 2, 2, G - 5 - ct - 2);
      g.fillRect(b - 5, ct + 2, 2, G - 5 - ct - 2);
    }
    for (const c of cols) {
      const cx = gx + c;
      g.fillStyle = warm(ct, G - 5);
      g.fillRect(cx, ct + 3, 8, ch - 4);
      g.fillStyle = 'rgba(120,70,40,.35)';
      for (let k = 1; k < 8; k += 1.5) g.fillRect(cx + k, ct + 4, 0.5, ch - 6);
      g.fillStyle = 'rgba(255,240,200,.22)';
      g.fillRect(cx + 1, ct + 4, 0.75, ch - 6);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(cx + 6.5, ct + 4, 1.5, ch - 6);
      g.fillStyle = '#cdb898';
      g.fillRect(cx - 1, ct, 10, 1.5);
      g.fillRect(cx - 0.5, ct + 1.5, 9, 1.5);
      g.fillStyle = '#b08058';
      g.fillRect(cx - 1, G - 7, 10, 2);
    }
    const et = ct - 11;
    g.fillStyle = warm(et, ct);
    g.fillRect(gx - 2, et, gw + 4, 11);
    g.fillStyle = '#b08058';
    g.fillRect(gx - 2, et + 4, gw + 4, 0.5);
    g.fillStyle = 'rgba(90,50,40,.5)';
    for (let i = gx + 1; i < gx + gw; i += 5) g.fillRect(i, et + 5, 1.5, 4);
    g.fillStyle = '#d2c0a2';
    g.fillRect(gx - 3, et - 1, gw + 6, 1.5);
    const at = et - ((gh * 0.16) | 0) - 2,
      aw = 100;
    g.fillStyle = warm(at, et);
    g.fillRect(gx + (gw - aw) / 2, at + 4, aw, et - at - 4);
    for (let k = 0; k < 4; k++) g.fillRect(gx + gw / 2 - 30 + k * 5, at + 3 - k, 60 - k * 10, 1);
    g.fillStyle = 'rgba(110,70,50,.45)';
    g.fillRect(gx + (gw - aw) / 2 + 6, at + 6, aw - 12, et - at - 9);
    g.fillStyle = 'rgba(255,230,180,.4)';
    for (let i = 0; i < 26; i++)
      g.fillRect(gx + (gw - aw) / 2 + 8 + i * 3.4, at + 7 + (i % 3), 1.5, et - at - 12 - (i % 3));
    snowLine(g, gx - 3, et - 2, gw + 6);
    snowLine(g, gx + (gw - aw) / 2, at + 3, aw);
    // Quadriga
    const qx = gx + gw / 2,
      qy = at;
    const cu = '#3f8a74',
      cd = '#2a6656',
      ch_ = '#8ad0b0';
    g.fillStyle = '#c9a070';
    g.fillRect(qx - 18, qy - 2, 36, 2);
    for (let h = 0; h < 4; h++) {
      const hx = qx - 16 + h * 2,
        hy = qy - 3 - (h % 2) * 0.5;
      g.fillStyle = h % 2 ? cd : cu;
      g.fillRect(hx, hy - 4, 9, 3.5);
      g.fillRect(hx - 2, hy - 8, 3, 5);
      g.fillRect(hx - 4, hy - 9, 4, 2);
      g.fillRect(hx - 1, hy - 10, 1, 1.5);
      g.fillRect(hx - 2.5 - (h % 2), hy - 4, 1, 3.5);
      g.fillRect(hx - 1.5, hy - 3.5, 1, 1.5);
      g.fillRect(hx + 1, hy - 1, 1, 1.5);
      g.fillRect(hx + 7, hy - 1, 1, 1.5);
      g.fillRect(hx + 9, hy - 4, 1.5, 3);
      g.fillStyle = ch_;
      g.fillRect(hx, hy - 4, 7, 0.5);
      g.fillRect(hx - 4, hy - 9, 3, 0.5);
    }
    g.fillStyle = cu;
    g.fillRect(qx - 2, qy - 9, 8, 6);
    g.fillStyle = cd;
    g.fillRect(qx - 2, qy - 4, 8, 1);
    g.fillStyle = cu;
    g.fillRect(qx + 2, qy - 18, 2.5, 9);
    g.fillRect(qx + 1, qy - 20, 2, 2);
    g.fillRect(qx + 4, qy - 16, 3, 1);
    g.fillRect(qx + 4.5, qy - 17, 1.5, 3);
    g.fillStyle = cd;
    g.fillRect(qx + 0, qy - 17, 1.5, 6);
    g.fillStyle = ch_;
    g.fillRect(qx + 1, qy - 20, 1, 0.5);
    g.fillRect(qx + 6.5, qy - 30, 0.75, 14);
    g.strokeStyle = '#c9b060';
    g.lineWidth = 0.75;
    g.beginPath();
    g.arc(qx + 6.9, qy - 31.5, 2.2, 0, 7);
    g.stroke();
    g.fillStyle = '#c9b060';
    g.fillRect(qx + 5.5, qy - 32.5, 3, 2);
    g.fillRect(qx + 6.4, qy - 35, 1, 1.5);
    g.fillStyle = SN;
    for (let h = 0; h < 4; h++) g.fillRect(qx - 15.5 + h * 2, qy - 7.5, 5, 0.5);
    dyn.push(['glint', qx + 7, qy - 31.5]);
    // floodlight wash
    const fl = g.createRadialGradient(gx + gw / 2, G, 4, gx + gw / 2, G, gw * 0.75);
    fl.addColorStop(0, 'rgba(255,200,120,.1)');
    fl.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = fl;
    g.fillRect(gx - 40, G - gh - 30, gw + 80, gh + 30);
  });
  const near = layer(384, H, (g) => {
    for (const p of [56, 248]) lampGlow(g, p, G - 44);
    lightTree(g, 110, 34, 70);
    lightTree(g, 310, 30, 60);
    // Buddy Bear
    {
      const bx_ = 170,
        by = G - 4,
        cs = ['#d8343a', '#ffd25f', '#5fd3ff', '#ff5fa2', '#b6ff5f', '#ffffff'];
      g.fillStyle = '#6a6c8a';
      g.fillRect(bx_ - 8, by, 18, 4);
      g.fillStyle = '#8a8cab';
      g.fillRect(bx_ - 8, by, 18, 0.75);
      g.fillStyle = '#2a6ab8';
      g.fillRect(bx_ - 4, by - 8, 4, 8);
      g.fillRect(bx_ + 2, by - 8, 4, 8);
      g.beginPath();
      g.ellipse(bx_ + 1, by - 15, 6.5, 8, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(bx_ + 1, by - 25, 4.5, 0, 7);
      g.fill();
      g.fillRect(bx_ - 4, by - 30, 3, 3);
      g.fillRect(bx_ + 3, by - 30, 3, 3);
      g.save();
      g.translate(bx_ - 5, by - 19);
      g.rotate(-0.8);
      g.fillRect(-2, -9, 3.5, 10);
      g.restore();
      g.save();
      g.translate(bx_ + 7, by - 19);
      g.rotate(0.8);
      g.fillRect(-1.5, -9, 3.5, 10);
      g.restore();
      for (let i = 0; i < 26; i++) {
        g.fillStyle = cs[i % 6];
        const a = rnd() * 6.283,
          r = Math.sqrt(rnd());
        g.fillRect(bx_ + 1 + Math.cos(a) * r * 5, by - 15 + Math.sin(a) * r * 6.5, 1.5, 1.5);
      }
      g.fillStyle = '#ffd25f';
      for (let k = 0; k < 5; k++) g.fillRect(bx_ - 4 + k * 2.2, by - 7, 1, 1);
      g.fillStyle = '#f2f2f2';
      g.fillRect(bx_ - 1.5, by - 26, 1.5, 1.5);
      g.fillRect(bx_ + 2.5, by - 26, 1.5, 1.5);
      g.fillStyle = '#111';
      g.fillRect(bx_ - 1, by - 25.5, 0.75, 0.75);
      g.fillRect(bx_ + 3, by - 25.5, 0.75, 0.75);
      g.fillRect(bx_ + 0.5, by - 23, 1.5, 1);
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(bx_ - 3, by - 22, 1, 12);
      g.fillStyle = SN;
      g.fillRect(bx_ - 2, by - 30.5, 6, 0.6);
      g.fillRect(bx_ - 4, by - 31, 3, 0.6);
      g.fillRect(bx_ + 3, by - 31, 3, 0.6);
    }
    // barrier fence
    for (let k = 0; k < 2; k++) {
      const fx = 200 + k * 17;
      g.fillStyle = '#9a9cbc';
      g.fillRect(fx, G - 11, 16, 1);
      g.fillRect(fx, G - 3, 16, 0.75);
      for (let i = 0; i <= 16; i += 2) g.fillRect(fx + i, G - 11, 0.5, 8);
      g.fillStyle = '#5a5c7a';
      g.fillRect(fx - 1, G - 2, 3, 2);
      g.fillRect(fx + 14, G - 2, 3, 2);
      g.fillStyle = SN;
      g.fillRect(fx, G - 11.6, 16, 0.6);
    }
    // info stele
    g.fillStyle = '#2a2a50';
    g.fillRect(274, G - 22, 12, 22);
    g.fillStyle = '#e8ecff';
    g.fillRect(275, G - 21, 10, 8);
    pxText(g, 'PARISER', 275.5, G - 20, '#1f3a6a', 0.33);
    pxText(g, 'PLATZ', 276.5, G - 17.5, '#1f3a6a', 0.33);
    g.fillStyle = '#d8343a';
    g.fillRect(275, G - 15, 10, 1);
    g.fillStyle = SN;
    g.fillRect(273.5, G - 22.6, 13, 0.7);
    for (const p of [56, 248]) gasLamp(g, p, G - 44);
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#5e5a7c';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 8) {
      const o = (((y / 8) | 0) % 2) * 8;
      g.fillStyle = '#46425e';
      g.fillRect(0, y, w, 0.75);
      for (let xx = o; xx < w; xx += 16) g.fillRect(xx, y, 0.75, 8);
      g.fillStyle = '#6e6a8c';
      for (let xx = o + 1; xx < w; xx += 16) g.fillRect(xx, y + 1, 14, 0.5);
    }
    g.fillStyle = '#c9a24a';
    g.fillRect(24, 11, 16, 0.75);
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
    lamps: [56, 248],
    lampY: G - 44,
    dFar: drawBeams,
    wins,
    dyn,
    walk: 7,
  };
}
