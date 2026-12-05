/*
 * Rudi-Run – zones 4–9: Brandenburger Tor, Museumsinsel, East Side Gallery, Mauerpark,
 * Potsdamer Platz and Kurfürstendamm. Same layer model as js/scenery.js (far 640, mid 480,
 * near 384, ground tile 64). Loaded before scenery.js, which lists all zones in ZN.
 */
/* ---------- helpers for zones 4–9 ---------- */
function snowLine(g, x0, y, w) {
  g.fillStyle = SN;
  g.fillRect(x0, y, w, 1);
  for (let i = 0; i < w; i++) if (rnd() < 0.35) g.fillRect(x0 + i, y + 1, 1, 0.5);
}
function bodyShade(g, x0, top, w, h) {
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x0, top + 1, w, 1.5);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x0, top, 0.5, h);
  const gr = g.createLinearGradient(x0 + w - 6, 0, x0 + w, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = gr;
  g.fillRect(x0 + w - 6, top, 6, h);
}
// one 4×7 window in the Kreuzberg style; pushed to `wins` so drawLife can animate it
function win47(g, wx, wy, lit, wins, cool) {
  if (wins) wins.push([wx, wy, lit]);
  g.fillStyle = '#1a1a3d';
  g.fillRect(wx - 1, wy - 1, 6, 9);
  g.fillStyle = lit ? (cool ? '#bcd4ff' : '#ffd27a') : '#3b3b78';
  g.fillRect(wx, wy, 4, 7);
  if (lit) {
    g.fillStyle = cool ? '#8aa8e8' : '#f0a84a';
    g.fillRect(wx, wy, 4, 1);
    const r = rnd();
    if (r < 0.3) {
      g.fillStyle = cool ? '#6a88c8' : '#d9803a';
      g.fillRect(wx, wy, 1, 7);
      g.fillRect(wx + 3, wy, 1, 7);
    } else if (r < 0.42) {
      g.fillStyle = '#7a4a2a';
      g.fillRect(wx + 1, wy + 2, 2, 2);
      g.fillRect(wx, wy + 4, 4, 3);
    } else if (r < 0.52) {
      g.fillStyle = '#fff3a0';
      g.fillRect(wx + 1, wy + 2, 2, 3);
      g.fillRect(wx, wy + 3, 4, 1);
    }
    g.fillStyle = 'rgba(140,80,30,.55)';
  } else {
    g.fillStyle = '#4f4f94';
    g.fillRect(wx, wy, 1, 1);
    g.fillRect(wx + 1, wy + 1, 1, 1);
    g.fillStyle = '#24244e';
  }
  g.fillRect(wx + 1.75, wy, 0.5, 7);
  g.fillRect(wx, wy + 2.5, 4, 0.5);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(wx, wy, 4, 0.5);
  g.fillRect(wx, wy, 0.5, 7);
  g.fillStyle = 'rgba(232,236,255,.85)';
  g.fillRect(wx - 1, wy + 7, 6, 0.5);
}
// classical Berlin building: rusticated ground floor, window rows, cornice, mansard roof
function palace(g, x0, w, h, col, wins, o) {
  o = o || {};
  const top = G - h,
    gf = 14;
  g.fillStyle = col;
  g.fillRect(x0, top, w, h);
  g.fillStyle = 'rgba(0,0,0,.16)';
  for (let y = G - gf; y < G; y += 2.5) g.fillRect(x0, y, w, 0.5);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.fillRect(x0, G - gf - 1, w, 1);
  const fl = Math.max(1, ((h - gf - 8) / 13) | 0);
  for (let f = 0; f < fl; f++) {
    const wy = top + 6 + f * 13;
    g.fillStyle = 'rgba(255,255,255,.06)';
    g.fillRect(x0, wy + 10, w, 1);
    for (let wx = x0 + 5; wx <= x0 + w - 9; wx += 9) {
      win47(g, wx, wy, rnd() < (o.lit || 0.4), wins, o.cool && rnd() < 0.5);
      if (f === fl - 1 || o.ped) {
        g.fillStyle = 'rgba(255,255,255,.16)';
        g.fillRect(wx - 1, wy - 2.5, 6, 0.5);
        g.fillRect(wx, wy - 3, 4, 0.5);
        g.fillRect(wx + 1, wy - 3.5, 2, 0.5);
      }
    }
  }
  if (o.shops) o.shops(top);
  else
    for (let wx = x0 + 4; wx <= x0 + w - 10; wx += 9) {
      const lit = rnd() < 0.45;
      g.fillStyle = '#1a1a3d';
      g.fillRect(wx, G - gf + 4, 6, gf - 4);
      g.beginPath();
      g.arc(wx + 3, G - gf + 4, 3, Math.PI, 0);
      g.fill();
      g.fillStyle = lit ? '#ffcf8a' : '#2e2e66';
      g.fillRect(wx + 1, G - gf + 4.5, 4, gf - 5);
      g.beginPath();
      g.arc(wx + 3, G - gf + 4.5, 2, Math.PI, 0);
      g.fill();
      if (lit) {
        g.fillStyle = '#e8a050';
        g.fillRect(wx + 1, G - 3, 4, 2);
      }
    }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0 - 1, top - 2, w + 2, 3);
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = x0; i < x0 + w; i += 3) g.fillRect(i, top + 1, 1.5, 1);
  if (o.roof) {
    g.fillStyle = o.roof;
    for (let k = 0; k < 6; k++) g.fillRect(x0 + 2 + k, top - 3 - k, w - 4 - k * 2, 1);
    for (let wx = x0 + 8; wx < x0 + w - 10; wx += 14) {
      g.fillRect(wx, top - 9, 5, 6);
      g.fillStyle = rnd() < 0.4 ? '#ffd27a' : '#2e2e66';
      g.fillRect(wx + 1, top - 7, 3, 3);
      g.fillStyle = o.roof;
      snowLine(g, wx - 0.5, top - 10, 6);
      g.fillStyle = o.roof;
    }
    snowLine(g, x0 + 7, top - 9.5, w - 14);
  }
  snowLine(g, x0 - 1, top - 3, w + 2);
  bodyShade(g, x0, top, w, h);
  return top;
}
function gasLamp(g, p, ly) {
  g.fillStyle = '#1d1c40';
  g.fillRect(p + 1, ly + 5, 2, G - ly - 5);
  g.fillRect(p, G - 5, 4, 5);
  g.fillRect(p - 0.5, G - 2, 5, 2);
  g.fillRect(p + 0.5, ly + 12, 3, 1);
  g.fillRect(p - 1, ly + 5, 6, 1);
  g.fillRect(p - 1, ly - 1, 6, 1);
  g.fillRect(p, ly - 2, 4, 1);
  g.fillRect(p + 1.5, ly - 4, 1, 2);
  g.fillStyle = '#ffe2a0';
  g.fillRect(p - 0.5, ly, 5, 4);
  g.fillStyle = '#fff6e0';
  g.fillRect(p + 0.5, ly + 1, 1, 2);
  g.fillStyle = '#1d1c40';
  g.fillRect(p + 1.75, ly, 0.5, 4);
  g.fillRect(p, ly + 4, 4, 1);
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(p + 1, ly + 6, 0.5, G - ly - 8);
  g.fillStyle = SN;
  g.fillRect(p - 1, ly - 2, 6, 0.6);
  g.fillRect(p, ly - 3, 4, 0.5);
}
// bare tree with a crown of fairy lights
function lightTree(g, p, h, dens, col) {
  bareTree(g, p, h);
  const cy = G - h - h * 0.28,
    rx = h * 0.5,
    ry = h * 0.36;
  for (let i = 0; i < dens; i++) {
    const a = rnd() * 6.283,
      r = Math.sqrt(rnd()),
      lx = (p + 1 + Math.cos(a) * r * rx) | 0,
      ly = (cy + Math.sin(a) * r * ry) | 0;
    g.fillStyle = 'rgba(255,220,150,.22)';
    g.fillRect(lx - 0.5, ly - 0.5, 2, 2);
    g.fillStyle = col || (rnd() < 0.85 ? '#fff1c0' : '#ffd27a');
    g.fillRect(lx, ly, 1, 1);
  }
}
function hillTree(g, p, by, h) {
  g.fillStyle = '#2a2038';
  g.fillRect(p, by - h, 2, h + 2);
  const br = (x0, y0, a, l, d) => {
    if (d > 3 || l < 2) return;
    let xx = x0,
      yy = y0;
    for (let i = 0; i < l; i++) {
      xx += Math.cos(a);
      yy += Math.sin(a);
      g.fillStyle = '#2a2038';
      g.fillRect(xx | 0, yy | 0, 1, 1);
      if (i % 3 === 0 && rnd() < 0.5) {
        g.fillStyle = SN;
        g.fillRect(xx | 0, (yy | 0) - 1, 1, 1);
      }
    }
    br(xx, yy, a - 0.5, l * 0.65, d + 1);
    br(xx, yy, a + 0.45, l * 0.6, d + 1);
  };
  br(p + 1, by - h, -Math.PI / 2 - 0.3, h * 0.45, 0);
  br(p + 1, by - h, -Math.PI / 2 + 0.35, h * 0.4, 0);
}
// portrait mode: the road below the pavement
function gndRoad(g, w, h, sw, bike) {
  g.fillStyle = '#8a8cab';
  g.fillRect(0, sw, w, 3);
  g.fillStyle = SN;
  for (let i = 0; i < w; i++) if (rnd() < 0.6) g.fillRect(i, sw, 1, 1);
  g.fillStyle = '#6a6c8a';
  g.fillRect(0, sw + 2, w, 1);
  g.fillStyle = '#22233a';
  g.fillRect(0, sw + 3, w, h - sw - 3);
  if (bike) {
    g.fillStyle = '#5a2a3a';
    g.fillRect(0, sw + 4, w, 7);
    g.fillStyle = '#e8ecff';
    g.fillRect(0, sw + 11, w, 0.5);
    g.fillRect(20, sw + 6, 6, 0.5);
    g.fillRect(22, sw + 5, 0.5, 3);
  }
  g.fillStyle = '#2c2d48';
  for (let i = 0; i < 40; i++)
    g.fillRect((rnd() * w) | 0, (sw + 12 + rnd() * (h - sw - 13)) | 0, 1, 1);
  g.fillStyle = '#d8d4c4';
  g.fillRect(8, sw + 20, 24, 1.5);
  g.fillStyle = '#d6dcf0';
  for (let i = 0; i < w; i++) if (rnd() < 0.4) g.fillRect(i, sw + 3, 1, 1);
}
// x-positions of an object in a tiled layer that scrolls at off*k with period p
function nearEach(off, k, p, list, fn) {
  const o = -((off * k) % p);
  for (const c of [o, o + p])
    for (const it of list) {
      const sx = c + it[0];
      if (sx > -40 && sx < W + 40) fn(sx, it);
    }
}
// animated details on the mid layer; entries in Z.dyn are [kind, x, y, ...]
const DYN = {
  flag(sx, y, d) {
    const cs = d[4];
    for (let i = 0; i < 9; i++) {
      const wv = Math.sin(t * 5 - i * 0.8) * 0.6 * (i / 8);
      for (let r = 0; r < 3; r++) {
        x.fillStyle = cs[r];
        x.fillRect(sx + 1 + i * 0.75, y + r * 1.5 + wv, 0.75, 1.5);
      }
    }
  },
  led(sx, y, d) {
    const w = d[3],
      h = d[4],
      ph = t * 0.6;
    for (let i = 0; i < w; i += 2) {
      const v = Math.sin(i * 0.12 + ph * 3) + Math.sin(i * 0.05 - ph * 2);
      x.fillStyle = ['#ff3aa8', '#7a3aff', '#3ac8ff', '#ff3aa8'][((v + 2) * 0.99) | 0];
      x.globalAlpha = 0.75;
      x.fillRect(sx + i, y, 1.5, h);
    }
    x.globalAlpha = 1;
  },
  tl(sx, y) {
    const ph = (t * 0.5) % 4,
      c = ph < 1.6 ? 0 : ph < 2 ? 1 : ph < 3.6 ? 2 : 1;
    for (let k = 0; k < 3; k++) {
      x.fillStyle = k === c ? ['#ff4a3a', '#ffb02a', '#3aff7a'][k] : '#1a1a2a';
      x.fillRect(sx, y + k * 2, 1.5, 1.5);
    }
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.5;
    x.drawImage(glow, sx - 4, y + c * 2 - 4, 10, 10);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
  tent(sx, y, d) {
    const w = d[3],
      ph = t * 0.35,
      cs = ['#ff3aa8', '#9a4aff', '#3a7aff', '#3ad8ff', '#9a4aff'];
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const a = i / 11,
        px = sx - w / 2 + a * w;
      x.globalAlpha = 0.28 + 0.14 * Math.sin(ph * 4 + i * 0.7);
      x.fillStyle = cs[((ph + a * 2) | 0) % 5];
      x.beginPath();
      x.moveTo(sx, y);
      x.lineTo(px, y + d[4]);
      x.lineTo(px + w / 11, y + d[4]);
      x.fill();
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
  swing(sx, y, d) {
    for (let k = 0; k < 2; k++) {
      const a = Math.sin(t * 1.9 + k * 2.1) * 0.7,
        L = d[3],
        bx_ = sx + k * 8 + Math.sin(a) * L,
        by = y + Math.cos(a) * L;
      x.strokeStyle = '#8a8cab';
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(sx + k * 8, y);
      x.lineTo(bx_, by);
      x.stroke();
      rect(bx_ - 1.5, by, 3, 0.75, '#5a3a2a');
      rect(bx_ - 1, by - 4, 2, 4, ['#d8343a', '#2f8f7a'][k]);
      rect(bx_ - 1, by - 5.5, 2, 1.5, '#e8b177');
      rect(bx_ - 1, by - 6, 2, 0.75, ['#ffd25f', '#5fd3ff'][k]);
    }
  },
  glint(sx, y) {
    if (((t * 2) | 0) % 3) return;
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.6;
    x.drawImage(glow, sx - 5, y - 5, 10, 10);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
};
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

/* ---------- Zone 4: Brandenburger Tor ---------- */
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

/* ---------- Zone 5: Museumsinsel ---------- */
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

/* ---------- Zone 6: East Side Gallery ---------- */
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

/* ---------- Zone 7: Mauerpark ---------- */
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
/* ---------- Zone 8: Potsdamer Platz ---------- */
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

/* ---------- Zone 9: Kurfürstendamm ---------- */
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
