/*
 * Rudi Runs – shared drawing helpers for the zone backgrounds (js/zones/*.js).
 * Loaded before the zone files; js/scenery.js lists all zones in ZN.
 */
/* ---------- shared scenery helpers ---------- */
function haze(g, w) {
  const hz = g.createLinearGradient(0, G - G * 0.25, 0, G);
  hz.addColorStop(0, 'rgba(242,162,110,0)');
  hz.addColorStop(1, 'rgba(242,162,110,.22)');
  g.fillStyle = hz;
  g.fillRect(0, G - G * 0.25, w, G * 0.25);
}
function skyline(g, w, base, h0, h1, col) {
  let px = 0;
  while (px < w) {
    const bw = (12 + rnd() * 26) | 0,
      bh = (h0 + rnd() * (h1 - h0)) | 0;
    g.fillStyle = col;
    g.fillRect(px, base - bh, bw, bh);
    if (rnd() < 0.3) g.fillRect(px + 3, base - bh - 6, 1, 6);
    g.fillStyle = '#57509a';
    for (let i = 0; i < 4; i++)
      g.fillRect((px + 2 + rnd() * (bw - 4)) | 0, (base - bh + 3 + rnd() * (bh - 5)) | 0, 1, 1);
    px += bw;
  }
}
function tower(g, tx, th, col, base) {
  base = base || G;
  const t0 = base - th,
    by = (base - th * 0.72) | 0,
    br = Math.max(7, th * 0.065) | 0;
  g.fillStyle = col;
  g.fillRect(tx - 4, base - th * 0.2, 9, th * 0.2);
  g.fillRect(tx - 2, by, 5, base - by);
  g.beginPath();
  g.arc(tx + 0.5, by, br, 0, 7);
  g.fill();
  g.fillRect(tx - br + 2, by + br - 1, 2 * br - 3, 2);
  g.fillRect(tx - 1, t0 + th * 0.1, 3, by - t0 - th * 0.1);
  for (let y = t0; y < t0 + th * 0.1; y += 3) {
    g.fillStyle = (((y - t0) / 3) | 0) % 2 ? '#e9e3d3' : '#c84a4a';
    g.fillRect(tx, y, 1, 3);
  }
  g.fillStyle = '#5b52a0';
  g.fillRect(tx - br + 2, by - br + 3, 2, br);
  g.fillStyle = '#ffd27a';
  for (let i = -br + 3; i < br - 2; i += 3) g.fillRect(tx + i, by, 1, 1);
  return [tx, t0 - 2];
}
function crane(g, cx, cy, col) {
  g.fillStyle = col;
  g.fillRect(cx, cy, 1, G - cy);
  g.fillRect(cx + 4, cy, 1, G - cy);
  for (let y = cy; y < G; y += 4) for (let k = 0; k < 4; k++) g.fillRect(cx + k, y + k, 1, 1);
  g.fillRect(cx - 34, cy, 52, 2);
  for (let i = -34; i < 18; i += 3) g.fillRect(cx + i, cy + 2, 1, 1);
  g.fillRect(cx - 30, cy + 2, 6, 4);
  g.fillRect(cx + 12, cy + 2, 1, 16);
  g.fillRect(cx + 11, cy + 18, 3, 2);
  return [cx + 2, cy - 3];
}
function lampGlow(g, p, ly) {
  const rg = g.createRadialGradient(p + 2, ly + 3, 2, p + 2, ly + 3, 30);
  rg.addColorStop(0, 'rgba(255,205,130,.32)');
  rg.addColorStop(1, 'rgba(255,205,130,0)');
  g.fillStyle = rg;
  g.fillRect(p - 28, ly - 27, 60, 60);
  g.fillStyle = 'rgba(255,215,150,.07)';
  for (let k = 0; k < G - ly - 3; k++)
    g.fillRect((p + 2 - k * 0.3) | 0, ly + 3 + k, ((k * 0.6) | 0) + 4, 1);
}
function bareTree(g, p, h) {
  g.fillStyle = '#2a2038';
  g.fillRect(p, G - h, 3, h);
  const br = (x0, y0, a, l, d) => {
    if (d > 3 || l < 3) return;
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
  br(p + 1, G - h, -Math.PI / 2 - 0.3, h * 0.45, 0);
  br(p + 1, G - h, -Math.PI / 2 + 0.35, h * 0.4, 0);
}

function relief(g, x0, top, w, h, cols, rows, ww, wh, lit) {
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(x0, top + 1, w, 1.5);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x0, top, 0.5, h);
  const gr = g.createLinearGradient(x0 + w - 5, 0, x0 + w, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = gr;
  g.fillRect(x0 + w - 5, top, 5, h);
  const cw = (w - 4) / cols,
    rh = (h - 6) / rows;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const wx = x0 + 2 + c * cw + (cw - ww) / 2,
        wy = top + 4 + r * rh,
        on = rnd() < lit;
      g.fillStyle = '#1a1a3d';
      g.fillRect(wx - 0.5, wy - 0.5, ww + 1, wh + 1);
      g.fillStyle = on ? (rnd() < 0.7 ? '#ffd27a' : '#bcd4ff') : '#3b3b78';
      g.fillRect(wx, wy, ww, wh);
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(wx, wy, ww, 0.5);
      g.fillRect(wx, wy, 0.5, wh);
      if (!on) {
        g.fillStyle = '#6a6ab8';
        g.fillRect(wx + 0.5, wy + 0.5, 0.5, 0.5);
      }
      g.fillStyle = 'rgba(232,236,255,.8)';
      g.fillRect(wx - 0.5, wy + wh, ww + 1, 0.5);
    }
  g.fillStyle = SN;
  g.fillRect(x0 - 0.5, top - 0.5, w + 1, 0.5);
}

/* ---------- palace, lamp and tree helpers (mostly zones 5–10) ---------- */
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
