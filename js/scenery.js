/*
 * Rudi-Run – scenery: the first four Berlin zones (zones 4–9 in zones-more.js), parallax layers, zone transitions and sky/effects.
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
/* ---------- Zone 0: Kreuzberg ---------- */
function zKreuz(port) {
  let bl = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, G, G * 0.1, G * 0.3, FC);
    bl.push(tower(g, 120, (G * 0.74) | 0, FC));
    bl.push(crane(g, 470, (G - G * 0.46) | 0, FC));
    haze(g, 640);
  });
  const maxH = Math.min(Math.max(G * 0.45, 84), 170),
    minH = maxH * 0.55,
    wins = [],
    neon = [],
    blds = [],
    dyn = [],
    chim = [];
  const mid = layer(480, H, (g) => {
    const pal = ['#2c2a5e', '#33305f', '#2a3160', '#3a2f5c'];
    let px = 0;
    while (px < 480) {
      let bw = (36 + rnd() * 28) | 0;
      if (px + bw > 456) bw = 480 - px;
      const bh = (minH + rnd() * (maxH - minH)) | 0,
        top = G - bh;
      g.fillStyle = pal[(rnd() * 4) | 0];
      g.fillRect(px, top, bw, bh);
      blds.push([px, top, bw, bh]);
      if (bw < 24) {
        px += bw + 1;
        continue;
      }
      if (rnd() < 0.14) {
        g.fillStyle = '#4e3248';
        g.fillRect(px, top, bw, bh);
        g.fillStyle = '#43293e';
        for (let y = top + 1; y < G; y += 3) {
          g.fillRect(px, y, bw, 1);
          for (let xx = px + (((y / 3) | 0) % 2 ? 2 : 0); xx < px + bw; xx += 5)
            g.fillRect(xx, y - 2, 1, 2);
        }
        const mx = px + 4,
          my = top + 8,
          mw = bw - 8,
          mh = Math.min(bh - 24, 48),
          mc = ['#f07f1d', '#ffd27a', '#2f8f7a', '#d8343a', '#5fd3ff'];
        for (let i = 0; i < mh; i++)
          for (let j = 0; j < mw; j += 2) {
            g.fillStyle = mc[(((i + j * 0.6) / 6) | 0) % 5];
            g.globalAlpha = 0.55;
            g.fillRect(mx + j, my + i, 2, 1);
          }
        g.globalAlpha = 0.6;
        g.fillStyle = '#14163a';
        g.beginPath();
        g.arc(mx + mw / 2, my + mh * 0.55, Math.min(mw, mh) * 0.28, 0, 7);
        g.fill();
        g.fillStyle = '#ffd27a';
        g.beginPath();
        g.arc(mx + mw / 2, my + mh * 0.55, Math.min(mw, mh) * 0.12, 0, 7);
        g.fill();
        g.globalAlpha = 1;
        g.fillStyle = '#e8ecff';
        g.fillRect(px, top - 1, bw, 1);
        px += bw + 1;
        continue;
      }
      g.fillStyle = 'rgba(0,0,0,.2)';
      g.fillRect(px + bw - 2, top, 2, bh);
      g.fillStyle = '#1e1d48';
      g.fillRect(px - 1, top - 2, bw + 2, 3);
      let ch = -1;
      if (rnd() < 0.6) {
        ch = (px + 4 + rnd() * (bw - 12)) | 0;
        g.fillRect(ch, top - 7, 5, 5);
        chim.push([ch + 2.5, top - 7]);
      }
      g.fillStyle = 'rgba(255,255,255,.07)';
      g.fillRect(px, top + 1, bw - 2, 2);
      if (rnd() < 0.5) {
        const ax = px + bw - 10;
        g.fillStyle = '#1e1d48';
        g.fillRect(ax, top - 12, 1, 10);
        g.fillRect(ax - 3, top - 10, 7, 1);
        g.fillRect(ax - 2, top - 7, 5, 1);
      }
      if (rnd() < 0.35) {
        const sx = px + 6;
        g.fillStyle = '#8a8cab';
        g.fillRect(sx, top - 5, 4, 3);
        g.fillRect(sx + 1, top - 6, 2, 1);
        g.fillStyle = '#1e1d48';
        g.fillRect(sx + 2, top - 2, 1, 1);
      }
      g.fillStyle = '#e8ecff';
      g.fillRect(px - 1, top - 3, bw + 2, 1);
      for (let i = 0; i < bw / 3; i++) g.fillRect((px + rnd() * bw) | 0, top - 2, 1, 1);
      if (ch >= 0) g.fillRect(ch, top - 8, 5, 1);
      const fl = Math.floor((bh - 20) / 13);
      for (let f = 0; f < fl; f++) {
        const wy = top + 6 + f * 13,
          bal = rnd() < 0.25;
        g.fillStyle = 'rgba(255,255,255,.05)';
        g.fillRect(px, wy + 10, bw - 2, 1);
        for (let wx = px + 5; wx <= px + bw - 9; wx += 9) {
          const lit = rnd() < 0.33;
          wins.push([wx, wy, lit]);
          g.fillStyle = '#1a1a3d';
          g.fillRect(wx - 1, wy - 1, 6, 9);
          g.fillStyle = lit ? '#ffd27a' : '#3b3b78';
          g.fillRect(wx, wy, 4, 7);
          if (lit) {
            g.fillStyle = '#f0a84a';
            g.fillRect(wx, wy, 4, 1);
            const r2 = rnd();
            if (r2 < 0.3) {
              g.fillStyle = '#d9803a';
              g.fillRect(wx, wy, 1, 7);
              g.fillRect(wx + 3, wy, 1, 7);
            } else if (r2 < 0.42) {
              g.fillStyle = '#7a4a2a';
              g.fillRect(wx + 1, wy + 2, 2, 2);
              g.fillRect(wx, wy + 4, 4, 3);
            } else if (r2 < 0.5) {
              g.fillStyle = '#7a4a2a';
              g.fillRect(wx, wy + 5, 2, 2);
              g.fillRect(wx, wy + 4, 1, 1);
              g.fillRect(wx + 2, wy + 6, 2, 1);
            } else if (r2 < 0.62) {
              g.fillStyle = '#fff3a0';
              g.fillRect(wx + 1, wy + 2, 2, 3);
              g.fillRect(wx, wy + 3, 4, 1);
              g.fillRect(wx + 1, wy + 1, 1, 1);
            }
          } else {
            g.fillStyle = '#4f4f94';
            g.fillRect(wx, wy, 1, 1);
            g.fillRect(wx + 1, wy + 1, 1, 1);
          }
          g.fillStyle = '#1a1a3d';
          g.fillRect(wx, wy, 1, 1);
          g.fillRect(wx + 3, wy, 1, 1);
          g.fillStyle = 'rgba(232,236,255,.55)';
          g.fillRect(wx - 1, wy + 7, 6, 1);
          if (rnd() < 0.12) {
            g.fillStyle = '#3f7a4a';
            g.fillRect(wx, wy + 5, 4, 2);
            g.fillStyle = '#5aa060';
            g.fillRect(wx + 1, wy + 4, 1, 1);
          }
        }
        if (bal) {
          g.fillStyle = '#17173a';
          g.fillRect(px + 3, wy + 8, bw - 6, 1);
          for (let r = px + 3; r < px + bw - 3; r += 2) g.fillRect(r, wy + 5, 1, 3);
          g.fillRect(px + 3, wy + 5, bw - 6, 1);
          g.fillStyle = '#e8ecff';
          g.fillRect(px + 3, wy + 4, bw - 6, 1);
          if (rnd() < 0.5) {
            const lc = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'];
            for (let r = px + 4; r < px + bw - 4; r += 3) {
              g.fillStyle = lc[((r / 3) | 0) % 4];
              g.fillRect(r, wy + 6 + (((r / 3) | 0) % 2), 1, 1);
            }
          }
        }
      }
      const gf = G - 12,
        kind = rnd(),
        sign = (txt, bg, fg, gl, p) => {
          p = p || 0.5;
          const tw = txtW(txt, p),
            sw = Math.max(tw + 3, Math.min(bw - 6, tw + 8)),
            sx = px + (bw - sw) / 2;
          g.fillStyle = bg;
          g.fillRect(sx, gf - 6, sw, 4.5);
          g.fillStyle = 'rgba(255,255,255,.15)';
          g.fillRect(sx, gf - 6, sw, 0.5);
          pxText(g, txt, sx + (sw - tw) / 2, gf - 5, fg, p, gl);
          g.fillStyle = SN;
          g.fillRect(sx, gf - 6.5, sw, 0.5);
          return [sx, gf - 6, sw, 4.5];
        };
      if (kind < 0.22) {
        g.fillStyle = '#ffd27a';
        g.fillRect(px + 4, gf + 1, bw - 15, 9);
        g.fillStyle = '#f6b955';
        g.fillRect(px + 4, gf + 8, bw - 15, 2);
        for (let i = px + 5; i < px + bw - 12; i += 1.5) {
          g.fillStyle = ['#2f8f4a', '#7a3b1f', '#3b5fa8', '#c84a4a', '#e8e0c0'][((i * 2) | 0) % 5];
          g.fillRect(i, gf + 3 + (((i * 2) | 0) % 3) * 0.5, 1, 3.5 - (((i * 2) | 0) % 2));
        }
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(px + 4, gf + 6.5, bw - 15, 0.5);
        neon.push([px + 3, gf - 8, bw - 13, 8]);
        g.fillStyle = '#2a1030';
        g.fillRect(px + 3, gf - 8, bw - 13, 8);
        const sx0 = px + 3 + ((bw - 13 - 19) >> 1);
        'SPÄTI'.split('').forEach((ch, i) =>
          FONT[ch].forEach((row, ry) => {
            for (let k = 0; k < 3; k++)
              if (row[k] === '1') {
                g.fillStyle = 'rgba(255,106,138,.35)';
                g.fillRect(sx0 + i * 4 + k - 1, gf - 7 + ry - 1, 3, 3);
              }
          }),
        );
        'SPÄTI'.split('').forEach((ch, i) =>
          FONT[ch].forEach((row, ry) => {
            for (let k = 0; k < 3; k++)
              if (row[k] === '1') {
                g.fillStyle = '#ffd0dc';
                g.fillRect(sx0 + i * 4 + k, gf - 7 + ry, 1, 1);
              }
          }),
        );
        g.fillStyle = '#e8ecff';
        g.fillRect(px + 3, gf - 9, bw - 13, 1);
        pxText(g, '24/7', px + 5, gf + 1.5, '#c84a4a', 0.5);
        g.fillStyle = '#ffe3a8';
        g.fillRect(px + bw - 9, gf, 5, 12);
        g.fillStyle = '#c98a3a';
        g.fillRect(px + bw - 6, gf + 6, 1, 1);
        g.fillStyle = '#5a3a2a';
        g.fillRect(px + bw - 11, G - 4, 3, 4);
        g.fillStyle = '#2f8f4a';
        g.fillRect(px + bw - 10.5, G - 5.5, 0.5, 1.5);
        g.fillRect(px + bw - 9.5, G - 5, 0.5, 1);
      } else if (kind < 0.34) {
        g.fillStyle = '#ffcf8a';
        g.fillRect(px + 4, gf + 1, bw - 14, 9);
        g.fillStyle = '#d8d4c4';
        g.fillRect(px + 4, gf + 7, bw - 14, 3);
        g.fillStyle = '#8a8cab';
        g.fillRect(px + 4, gf + 7, bw - 14, 0.5);
        sign('DÖNER', '#8a1a1a', '#ffd27a', 'rgba(255,200,100,.25)');
        dyn.push(['spit', px + 8, gf + 1.5]);
        g.fillStyle = '#3a2a20';
        g.fillRect(px + bw - 9, gf, 5, 12);
        g.fillStyle = '#ffcf8a';
        g.fillRect(px + bw - 8, gf + 1, 3, 5);
        for (let i = 0; i < 3; i++) {
          g.fillStyle = ['#2f8f4a', '#c84a4a', '#e8e0c0'][i];
          g.fillRect(px + 14 + i * 2.5, gf + 6, 2, 1);
        }
      } else if (kind < 0.44) {
        g.fillStyle = '#2a1430';
        g.fillRect(px + 4, gf + 1, bw - 14, 9);
        g.fillStyle = '#6a2a4a';
        for (let i = 0; i < 4; i++) g.fillRect(px + 6 + i * 4, gf + 3, 1.5, 6);
        g.fillStyle = 'rgba(255,140,90,.35)';
        g.fillRect(px + 4, gf + 1, bw - 14, 2);
        const r_ = sign('BAR', '#140818', '#ff6aa8', 'rgba(255,90,160,.35)', 0.75);
        neon.push(r_);
        g.fillStyle = '#1a0e14';
        g.fillRect(px + bw - 9, gf, 5, 12);
        g.fillStyle = '#ff6aa8';
        g.fillRect(px + bw - 7.5, gf + 2, 0.5, 0.5);
      } else if (kind < 0.52) {
        g.fillStyle = '#e8f0ff';
        g.fillRect(px + 4, gf + 1, bw - 16, 9);
        g.fillStyle = '#b8c8e8';
        g.fillRect(px + 6, gf + 3, 3, 5);
        g.fillStyle = '#3a3a5a';
        g.fillRect(px + 7, gf + 4, 1, 1.5);
        g.fillStyle = '#c8a070';
        g.fillRect(px + 12, gf + 3, 4, 0.5);
        sign('FRISEUR', '#1f3a6a', '#ffffff', 0);
        dyn.push(['pole', px + bw - 8, gf + 1]);
        g.fillStyle = '#2a2a4a';
        g.fillRect(px + bw - 11, gf, 2, 12);
      } else if (kind < 0.7) {
        const aw = bw - 8;
        for (let i = 0; i < aw; i += 4) {
          g.fillStyle = (i / 4) % 2 ? '#e9e3d3' : '#2f8f7a';
          g.fillRect(px + 4 + i, gf - 3, Math.min(4, aw - i), 4);
        }
        g.fillStyle = '#e8ecff';
        g.fillRect(px + 4, gf - 4, aw, 1);
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(px + 4, gf + 1, aw, 1);
        sign(
          ['KIOSK', 'BLUMEN', 'BIO', 'BÄCKER', 'BUCH', 'VINYL'][(rnd() * 6) | 0],
          '#1a3a34',
          '#e9e3d3',
          0,
        );
        if (rnd() < 0.6) {
          const bx = px + bw - 12;
          g.strokeStyle = '#14163a';
          g.lineWidth = 0.8;
          for (const wx of [bx, bx + 7]) {
            g.beginPath();
            g.arc(wx + 0.5, G - 3.5, 3, 0, 7);
            g.stroke();
          }
          g.fillStyle = '#14163a';
          g.fillRect(bx, G - 6, 8, 0.8);
          g.fillRect(bx + 3, G - 8, 0.8, 3);
          g.fillRect(bx + 6, G - 9, 2, 0.8);
        }
        g.fillStyle = '#22224a';
        g.fillRect(px + 5, gf + 2, aw - 2, 9);
        g.fillStyle = '#4a4a8c';
        g.fillRect(px + 6, gf + 3, 2, 2);
        for (let i = px + 7; i < px + aw; i += 3) {
          g.fillStyle = ['#ff7a8a', '#ffd25f', '#b6ff5f'][(i | 0) % 3];
          g.fillRect(i, gf + 8, 1.5, 1.5);
        }
      } else {
        const dx = px + (bw >> 1) - 4;
        g.fillStyle = '#1a1a3d';
        g.fillRect(dx, gf - 1, 8, 13);
        g.fillStyle = '#4a3020';
        g.fillRect(dx + 1, gf + 4, 6, 8);
        g.fillStyle = '#6a4a30';
        g.fillRect(dx + 1, gf + 4, 0.5, 8);
        g.fillRect(dx + 4, gf + 4, 0.5, 8);
        g.fillStyle = '#ffd27a';
        g.fillRect(dx + 1, gf, 6, 3);
        g.fillStyle = '#c9ccd6';
        g.fillRect(dx + 6.5, gf + 7, 0.5, 1);
        for (let k = 0; k < 2; k++) {
          const tx = px + 3 + rnd() * (bw - 16),
            ty = gf + 4 + rnd() * 3,
            c1 = ['#ff5fa2', '#5fd3ff', '#b6ff5f', '#ffd25f', '#a07fc0'][(rnd() * 5) | 0];
          g.strokeStyle = '#14163a';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(tx, ty + 2);
          for (let q = 1; q < 6; q++) g.lineTo(tx + q * 1.6, ty + 2 + Math.sin(q * 1.7 + k) * 2);
          g.stroke();
          g.strokeStyle = c1;
          g.lineWidth = 0.9;
          g.stroke();
        }
        if (rnd() < 0.7) {
          const pxx = px + bw - 12;
          g.fillStyle = ['#e9e3d3', '#ffd25f', '#5fd3ff'][(rnd() * 3) | 0];
          g.fillRect(pxx, gf + 1, 5, 7);
          g.fillStyle = '#14163a';
          g.fillRect(pxx + 0.5, gf + 2, 4, 1);
          g.fillRect(pxx + 0.5, gf + 4, 3, 0.5);
          g.fillRect(pxx + 0.5, gf + 5, 4, 0.5);
          g.fillStyle = '#c84a4a';
          g.fillRect(pxx + 0.5, gf + 6, 2, 1);
        }
        if (rnd() < 0.45) {
          g.fillStyle = '#ffffff';
          g.fillRect(px + 2, gf - 6, 12, 3);
          g.fillStyle = '#1f3a6a';
          g.fillRect(px + 2.25, gf - 5.75, 11.5, 2.5);
          pxText(
            g,
            ['ORANIEN', 'ADALBERT', 'SKALITZER', 'WRANGEL'][(rnd() * 4) | 0],
            px + 2.75,
            gf - 5.25,
            '#ffffff',
            0.5,
          );
        }
      }
      px += bw + 1;
    }
  });
  const near = layer(384, H, (g) => {
    const dy = G - 46;
    for (let p = 68; p < 384; p += 96) {
      const ly = G - 40,
        rg = g.createRadialGradient(p + 2, ly + 3, 2, p + 2, ly + 3, 30);
      rg.addColorStop(0, 'rgba(255,205,130,.32)');
      rg.addColorStop(1, 'rgba(255,205,130,0)');
      g.fillStyle = rg;
      g.fillRect(p - 28, ly - 27, 60, 60);
      g.fillStyle = 'rgba(255,215,150,.07)';
      for (let k = 0; k < 40; k++)
        g.fillRect((p + 2 - k * 0.3) | 0, ly + 3 + k, ((k * 0.6) | 0) + 4, 1);
    }
    for (let p = 44; p < 384; p += 192) {
      const ty = G - 36;
      g.fillStyle = '#2a2038';
      g.fillRect(p + 9, ty + 10, 3, 26);
      g.fillRect(p + 7, G - 2, 7, 2);
      const cs = ['#1d4638', '#25594a', '#2f6b55', '#3a7d60'];
      for (let i = 0; i < 90; i++) {
        const a = rnd() * 6.283,
          r = Math.sqrt(rnd());
        g.fillStyle = cs[Math.min(3, (r < 0.5 ? 2 : 0) + (rnd() < 0.5 ? 1 : 0))];
        g.fillRect((p + 10 + Math.cos(a) * r * 13) | 0, (ty + Math.sin(a) * r * 11) | 0, 2, 2);
      }
    }
    g.fillStyle = '#2c2a55';
    g.fillRect(0, dy, 384, 3);
    g.fillRect(0, dy + 9, 384, 2);
    for (let i = 0; i < 384; i += 6)
      for (let k = 0; k < 6; k++) {
        g.fillRect(i + k, dy + 3 + k, 1, 1);
        g.fillRect(i + 5 - k, dy + 3 + k, 1, 1);
      }
    g.fillStyle = '#4b4880';
    g.fillRect(0, dy - 1, 384, 1);
    g.fillStyle = '#3d3a70';
    for (let i = 2; i < 384; i += 8) g.fillRect(i, dy + 1, 1, 1);
    for (let p = 20; p < 384; p += 96) {
      g.fillStyle = '#2c2a55';
      g.fillRect(p, dy + 11, 4, G - dy - 11);
      g.fillRect(p - 2, dy + 11, 8, 2);
      g.fillRect(p - 1, G - 2, 6, 2);
      g.fillStyle = '#423f7a';
      g.fillRect(p, dy + 13, 1, G - dy - 15);
    }
    g.fillStyle = 'rgba(232,236,255,.8)';
    for (let i = 0; i < 384; i += 1) if (rnd() < 0.7) g.fillRect(i, dy - 2, 1, 1);
    {
      const p = 116;
      g.fillStyle = '#1f5bb5';
      g.fillRect(p - 2, dy + 18, 8, 8);
      g.fillStyle = '#fff';
      g.fillRect(p - 1, dy + 19, 1, 5);
      g.fillRect(p + 4, dy + 19, 1, 5);
      g.fillRect(p, dy + 24, 4, 1);
    }
    for (const p of [138, 330]) {
      const lt = G - 30;
      g.fillStyle = '#2a4a3e';
      g.fillRect(p - 1, lt - 3, 12, 3);
      g.fillRect(p + 3, lt - 6, 4, 3);
      g.fillRect(p - 1, G - 2, 12, 2);
      const pc = ['#f07f1d', '#e9e3d3', '#5fd3ff', '#ff5fa2', '#ffd27a', '#2f8f7a'];
      for (let y = lt; y < G - 2; y += 4) {
        g.fillStyle = pc[(rnd() * 6) | 0];
        g.fillRect(p, y, 10, 4);
        g.fillStyle = 'rgba(20,22,58,.45)';
        for (let i = 0; i < 3; i++)
          g.fillRect((p + 1 + rnd() * 7) | 0, (y + 1 + rnd() * 2) | 0, 2, 1);
      }
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(p + 7, lt, 3, G - 2 - lt);
      g.fillStyle = '#e8ecff';
      g.fillRect(p - 1, lt - 4, 12, 1);
      g.fillRect(p + 3, lt - 7, 4, 1);
    }
    for (let p = 68; p < 384; p += 96) {
      const ly = G - 40;
      g.fillStyle = '#1d1c40';
      g.fillRect(p + 1, ly, 2, 40);
      g.fillRect(p - 1, ly - 2, 6, 3);
      g.fillRect(p, G - 3, 4, 3);
      g.fillStyle = '#ffe2a0';
      g.fillRect(p, ly + 1, 4, 2);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 30 : h;
    g.fillStyle = '#4a4c6c';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    g.fillStyle = '#6e7092';
    g.fillRect(0, 1, w, 1);
    mosaic(g, w, 3, 7);
    const sy = 8,
      sh = port ? 14 : Math.max(6, sw - 12);
    g.fillStyle = '#5c5f82';
    g.fillRect(0, sy, w, sh);
    g.fillStyle = '#3a3c5a';
    for (let xx = 0; xx < w; xx += 16) g.fillRect(xx, sy, 1, sh);
    g.fillRect(0, sy + sh, w, 1);
    g.fillStyle = '#6a6d92';
    for (let xx = 1; xx < w; xx += 16) g.fillRect(xx, sy, 14, 1);
    g.fillStyle = '#53567a';
    for (let i = 0; i < 8; i++) g.fillRect((rnd() * w) | 0, (sy + 1 + rnd() * (sh - 2)) | 0, 1, 1);
    mosaic(g, w, sy + sh + 2, sw - 1);
    g.fillStyle = '#e8ecff';
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.55) g.fillRect(i, 2, 1, 1);
      if (rnd() < 0.3) g.fillRect(i, 3 + ((rnd() * 3) | 0), 1, 1);
    }
    for (let xx = 0; xx < w; xx += 16) if (rnd() < 0.6) g.fillRect(xx, sy + 1, 1, sh - 2);
    if (rnd() < 1) {
      g.fillStyle = '#c9a24a';
      g.fillRect(40, sy + sh + 3, 3, 3);
      g.fillStyle = '#e8c870';
      g.fillRect(40, sy + sh + 3, 3, 1);
    }
    if (port) {
      g.fillStyle = '#8a8cab';
      g.fillRect(0, sw, w, 3);
      g.fillStyle = '#6a6c8a';
      g.fillRect(0, sw + 2, w, 1);
      g.fillStyle = '#22233a';
      g.fillRect(0, sw + 3, w, h - sw - 3);
      g.fillStyle = '#d6dcf0';
      for (let i = 0; i < w; i++) if (rnd() < 0.6) g.fillRect(i, sw + 3 + ((rnd() * 2) | 0), 1, 1);
      g.fillStyle = '#2c2d48';
      for (let i = 0; i < 40; i++)
        g.fillRect((rnd() * w) | 0, (sw + 4 + rnd() * (h - sw - 5)) | 0, 1, 1);
      g.fillStyle = '#d8d4c4';
      g.fillRect(8, sw + 15, 24, 2);
      g.fillStyle = '#34354f';
      g.fillRect(46, sw + 8, 9, 3);
      g.fillStyle = '#1c1d30';
      g.fillRect(47, sw + 9, 7, 1);
    }
  });
  {
    const g = mid.getContext('2d');
    g.save();
    g.setTransform(S, 0, 0, S, 0, 0);
    for (const [bx_, bt, bw_, bh_] of blds) {
      if (bw_ < 24) continue;
      g.fillStyle = 'rgba(0,0,0,.32)';
      g.fillRect(bx_, bt + 1, bw_, 1.5);
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.fillRect(bx_, bt, 0.5, bh_);
      const gr = g.createLinearGradient(bx_ + bw_ - 5, 0, bx_ + bw_, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(1, 'rgba(0,0,0,.35)');
      g.fillStyle = gr;
      g.fillRect(bx_ + bw_ - 5, bt, 5, bh_);
      for (let wx = bx_ + 5; wx <= bx_ + bw_ - 9; wx += 9) {
        g.fillStyle = 'rgba(255,255,255,.07)';
        g.fillRect(wx - 3, bt + 3, 0.5, bh_ - 16);
        g.fillStyle = 'rgba(0,0,0,.18)';
        g.fillRect(wx - 2.5, bt + 3, 0.5, bh_ - 16);
      }
      for (let y = bt + 16; y < G - 14; y += 13) {
        g.fillStyle = 'rgba(255,255,255,.1)';
        g.fillRect(bx_, y, bw_, 0.5);
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(bx_, y + 0.5, bw_, 0.5);
      }
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(bx_ + 3, G - 13, bw_ - 6, 1);
    }
    for (const [wx, wy, lit] of wins) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(wx, wy, 4, 0.5);
      g.fillRect(wx, wy, 0.5, 7);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(wx - 1, wy + 7.5, 6, 1);
      g.fillStyle = lit ? 'rgba(140,80,30,.55)' : '#24244e';
      g.fillRect(wx + 1.75, wy, 0.5, 7);
      g.fillRect(wx, wy + 2.5, 4, 0.5);
      if (lit) {
        g.fillStyle = 'rgba(255,240,200,.6)';
        g.fillRect(wx + 0.5, wy + 3, 1, 0.5);
        g.fillStyle = 'rgba(200,110,40,.35)';
        g.fillRect(wx, wy + 5.5, 4, 1.5);
      } else {
        g.fillStyle = '#6a6ab8';
        g.fillRect(wx + 0.5, wy + 0.5, 0.5, 0.5);
        g.fillRect(wx + 1, wy + 1, 0.5, 0.5);
        g.fillRect(wx + 2.5, wy + 3.5, 0.5, 0.5);
        g.fillRect(wx + 3, wy + 4, 0.5, 0.5);
      }
      g.fillStyle = 'rgba(232,236,255,.9)';
      g.fillRect(wx - 1, wy + 7, 6, 0.5);
    }
    g.restore();
  }
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [68, 164, 260, 356],
    lampY: G - 40,
    dNear: drawTrain,
    road: true,
    wins,
    neon,
    dyn,
    chim,
    ppl: 0,
    walk: 6,
  };
}

/* ---------- Zone 1: Spreeufer ---------- */
function zSpree(port) {
  const B = G - 34;
  let bl = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, B, G * 0.08, G * 0.2, '#332e68');
    bl.push(tower(g, 560, (G * 0.55) | 0, '#332e68', B));
    for (let p = 10; p < 640; p += (60 + rnd() * 50) | 0) {
      if (p > 230 && p < 440) continue;
      const bw = (24 + rnd() * 22) | 0,
        bh = (G * 0.12 + rnd() * G * 0.14) | 0;
      g.fillStyle = '#2b2a5e';
      g.fillRect(p, B - bh, bw, bh);
      for (let y = B - bh + 3; y < B - 2; y += 3)
        for (let xx = p + 2; xx < p + bw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.25 ? '#9ad0ff' : '#3a3a74';
          g.fillRect(xx, y, 2, 1);
        }
      g.fillStyle = SN;
      g.fillRect(p, B - bh - 1, bw, 1);
    }
    const b0 = 250,
      bw = 180,
      dk = B - 13;
    g.fillStyle = '#6a3446';
    g.fillRect(b0, dk, bw, B - dk);
    g.globalCompositeOperation = 'destination-out';
    for (let a = b0 + 9; a < b0 + bw; a += 18) {
      g.beginPath();
      g.ellipse(a, B, a > b0 + 80 && a < b0 + 100 ? 9 : 7, 8, 0, Math.PI, 0);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#7c4054';
    g.fillRect(b0, dk, bw, 1);
    g.fillStyle = '#4e2434';
    for (let a = b0; a < b0 + bw; a += 4) g.fillRect(a, dk + 2, 2, 1);
    for (const tx of [b0 + 76, b0 + 98]) {
      g.fillStyle = '#6a3446';
      g.fillRect(tx, dk - 24, 9, 24);
      for (let k = 0; k < 6; k++)
        g.fillRect((tx + 4 - k * 0.8) | 0, dk - 30 + k, (k * 1.6 + 1) | 0, 1);
      g.fillRect(tx + 4, dk - 34, 1, 4);
      g.fillStyle = '#ffd27a';
      g.fillRect(tx + 3, dk - 18, 3, 3);
      g.fillRect(tx + 3, dk - 10, 3, 2);
      g.fillStyle = '#4e2434';
      for (let k = 0; k < 9; k += 2) g.fillRect(tx + k, dk - 25, 1, 1);
      g.fillStyle = SN;
      g.fillRect(tx + 2, dk - 28, 5, 1);
    }
    g.fillStyle = '#f2c200';
    g.fillRect(b0 + 14, dk - 4, 34, 3);
    g.fillStyle = '#fff3c4';
    for (let i = b0 + 16; i < b0 + 46; i += 5) g.fillRect(i, dk - 3, 3, 1);
    g.fillStyle = '#4e2434';
    g.fillRect(b0, dk - 6, bw, 1);
    for (let a = b0; a < b0 + bw; a += 6) g.fillRect(a, dk - 6, 1, 6);
    const wg = g.createLinearGradient(0, B, 0, G);
    wg.addColorStop(0, '#24306a');
    wg.addColorStop(1, '#11163a');
    g.fillStyle = wg;
    g.fillRect(0, B, 640, G - B);
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.15 + rnd() * 0.25;
      g.fillStyle = rnd() < 0.6 ? '#ffd27a' : '#9ad0ff';
      g.fillRect((rnd() * 640) | 0, (B + 1 + rnd() * (G - B - 2)) | 0, (1 + rnd() * 4) | 0, 1);
    }
    g.globalAlpha = 0.25;
    g.fillStyle = '#6a3446';
    for (let y = 0; y < 12; y += 2) g.fillRect(b0, B + 1 + y, bw, 1);
    g.globalAlpha = 1;
  });
  const mid = layer(480, H, (g) => {
    for (let i = 0; i < 16; i++) {
      const fx = (rnd() * 470) | 0,
        fy = (B + 4 + rnd() * (G - B - 20)) | 0,
        fw = (6 + rnd() * 14) | 0;
      g.fillStyle = 'rgba(232,236,255,.75)';
      g.fillRect(fx, fy, fw, 2);
      g.fillStyle = 'rgba(232,236,255,.3)';
      g.fillRect(fx + 1, fy + 2, fw - 2, 1);
    }
    const mx = 300,
      my = G - 16;
    g.fillStyle = '#e9e3d3';
    g.fillRect(mx, my - 6, 64, 6);
    g.fillStyle = '#2b2b3a';
    g.fillRect(mx, my, 64, 2);
    g.fillStyle = '#d8d4c4';
    g.fillRect(mx + 8, my - 12, 44, 6);
    g.fillStyle = '#ffd27a';
    for (let i = mx + 10; i < mx + 50; i += 4) g.fillRect(i, my - 10, 2, 2);
    g.fillStyle = SN;
    g.fillRect(mx + 8, my - 13, 44, 1);
    g.fillStyle = '#c84a4a';
    g.fillRect(mx, my - 4, 64, 1);
    g.globalAlpha = 0.25;
    g.fillStyle = '#e9e3d3';
    g.fillRect(mx, my + 3, 64, 4);
    g.globalAlpha = 1;
  });
  const near = layer(384, H, (g) => {
    for (const p of [40, 232]) lampGlow(g, p, G - 38);
    bareTree(g, 300, 30);
    for (let k = 0; k < 6; k++) {
      const wx = 70 + k * 10.5,
        wt = G - 19;
      g.fillStyle = '#c8c4bc';
      g.fillRect(wx, wt, 10, 19);
      const pc = ['#ff5fa2', '#5fd3ff', '#ffd25f', '#b6ff5f', '#a07fc0', '#f07f1d', '#2f8f7a'];
      for (let q = 0; q < 5; q++) {
        g.fillStyle = pc[(k * 3 + q) % 7];
        g.beginPath();
        g.ellipse(
          wx + 2 + rnd() * 6,
          wt + 3 + rnd() * 13,
          1.5 + rnd() * 3,
          1 + rnd() * 3,
          rnd() * 3,
          0,
          7,
        );
        g.fill();
      }
      g.strokeStyle = '#14163a';
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(wx + 1, wt + 14);
      for (let q = 1; q < 8; q++) g.lineTo(wx + 1 + q * 1.1, wt + 14 - Math.sin(q + k) * 3);
      g.stroke();
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(wx + 9.5, wt, 0.5, 19);
      g.fillStyle = SN;
      g.fillRect(wx, wt - 0.5, 10, 1);
    }
    g.fillStyle = '#1d1c40';
    for (let i = 0; i < 384; i += 8) g.fillRect(i, G - 13, 1, 13);
    g.fillRect(0, G - 13, 384, 1);
    g.fillRect(0, G - 7, 384, 1);
    g.fillStyle = SN;
    for (let i = 0; i < 384; i++) if (rnd() < 0.75) g.fillRect(i, G - 14, 1, 1);
    {
      const hx = 150,
        ht = G - 22;
      g.fillStyle = '#4a3020';
      g.fillRect(hx, ht, 26, 22);
      g.fillStyle = '#3a2418';
      for (let i = hx; i < hx + 26; i += 2) g.fillRect(i, ht, 0.5, 22);
      g.fillStyle = '#2a1a12';
      g.beginPath();
      g.moveTo(hx - 3, ht);
      g.lineTo(hx + 13, ht - 6);
      g.lineTo(hx + 29, ht);
      g.fill();
      g.fillStyle = SN;
      g.beginPath();
      g.moveTo(hx - 3, ht);
      g.lineTo(hx + 13, ht - 6);
      g.lineTo(hx + 29, ht);
      g.lineTo(hx + 28, ht + 0.8);
      g.lineTo(hx + 13, ht - 5);
      g.lineTo(hx - 2, ht + 0.8);
      g.fill();
      g.fillStyle = '#ffcf8a';
      g.fillRect(hx + 3, ht + 6, 20, 7);
      g.fillStyle = '#e8a050';
      g.fillRect(hx + 3, ht + 11, 20, 2);
      g.fillStyle = '#6a4a30';
      g.fillRect(hx + 2, ht + 13, 22, 1.5);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = ['#5fd3ff', '#ffd25f', '#ff5fa2', '#b6ff5f', '#ffffff'][i];
        g.fillRect(hx + 5 + i * 4, ht + 8, 1, 3);
      }
      g.fillStyle = '#1a3a5a';
      g.fillRect(hx + 3, ht + 1.5, 20, 3.5);
      pxText(g, 'STRANDBAR', hx + 4.4, ht + 2.2, '#ffd27a', 0.5, 'rgba(255,210,122,.25)');
      for (let i = 0; i <= 14; i++) {
        const lx = hx - 3 + i * 2.3,
          ly = ht + 0.6 + Math.sin((i / 14) * Math.PI) * 2.2;
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4];
        g.fillRect(lx, ly, 0.8, 0.8);
      }
    }
    for (const bp of [20, 110, 250, 360]) {
      g.fillStyle = '#2a2a3a';
      g.beginPath();
      if (g.roundRect) g.roundRect(bp, G - 5, 4, 5, 1.4);
      else g.rect(bp, G - 5, 4, 5);
      g.fill();
      g.fillRect(bp - 0.5, G - 5.5, 5, 1);
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.fillRect(bp + 0.5, G - 4.5, 0.5, 4);
      g.fillStyle = SN;
      g.fillRect(bp - 0.5, G - 6, 5, 0.6);
      g.strokeStyle = '#b89a6a';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(bp + 2, G - 3);
      g.quadraticCurveTo(bp + 8, G + 1, bp + 14, G - 1.5);
      g.stroke();
    }
    g.fillStyle = '#5a3a2a';
    g.fillRect(120, G - 6, 20, 2);
    g.fillRect(120, G - 11, 20, 2);
    g.fillStyle = '#2a2a3a';
    g.fillRect(121, G - 4, 2, 4);
    g.fillRect(137, G - 4, 2, 4);
    g.fillRect(121, G - 9, 1, 3);
    g.fillRect(138, G - 9, 1, 3);
    g.fillStyle = SN;
    g.fillRect(120, G - 7, 20, 1);
    g.fillRect(120, G - 12, 20, 1);
    g.fillStyle = '#1d1c40';
    g.fillRect(182, G - 24, 2, 24);
    g.strokeStyle = '#f07f1d';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(183, G - 26, 4, 0, 7);
    g.stroke();
    g.fillStyle = '#fff';
    g.fillRect(178, G - 27, 2, 2);
    g.fillRect(186, G - 27, 2, 2);
    g.fillRect(182, G - 31, 2, 2);
    for (const p of [40, 232]) {
      const ly = G - 38;
      g.fillStyle = '#1d1c40';
      g.fillRect(p + 1, ly + 4, 2, 34);
      g.fillRect(p - 1, ly - 1, 6, 6);
      g.fillRect(p, ly - 3, 4, 2);
      g.fillRect(p + 1, ly - 5, 2, 2);
      g.fillStyle = '#ffe2a0';
      g.fillRect(p, ly, 4, 4);
      g.fillStyle = SN;
      g.fillRect(p - 1, ly - 4, 6, 1);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 28 : h;
    g.fillStyle = '#5e6088';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 4) {
      const o = (((y / 4) | 0) % 2) * 4;
      g.fillStyle = '#45476a';
      g.fillRect(0, y, w, 1);
      for (let xx = o; xx < w; xx += 8) g.fillRect(xx, y, 1, 4);
    }
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.6) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.25) g.fillRect(i, 2 + ((rnd() * 4) | 0), 1, 1);
    }
    if (port) {
      g.fillStyle = '#8a8cab';
      g.fillRect(0, sw, w, 3);
      g.fillStyle = SN;
      g.fillRect(0, sw, w, 1);
      g.fillStyle = '#6a6c8a';
      g.fillRect(0, sw + 3, w, 4);
      const wg = g.createLinearGradient(0, sw + 7, 0, h);
      wg.addColorStop(0, '#1c2556');
      wg.addColorStop(1, '#0e1230');
      g.fillStyle = wg;
      g.fillRect(0, sw + 7, w, h - sw - 7);
      for (let i = 0; i < 30; i++) {
        g.fillStyle = rnd() < 0.5 ? '#2a3570' : '#3a4a8a';
        g.fillRect((rnd() * w) | 0, (sw + 9 + rnd() * (h - sw - 10)) | 0, (2 + rnd() * 4) | 0, 1);
      }
      g.fillStyle = 'rgba(232,236,255,.7)';
      g.fillRect(10, sw + 14, 8, 2);
      g.fillRect(40, sw + 22, 5, 1);
    }
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [40, 232],
    lampY: G - 38,
    dFar: drawSpree,
    walk: 4,
  };
}

/* ---------- Zone 2: Tempelhofer Feld ---------- */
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

/* ---------- Zone 3: Alexanderplatz ---------- */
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

const ZN = [
  {
    n: 'Kreuzberg',
    s: 'Unter der U1 – Tonnen, Scooter und Katzen',
    b: zKreuz,
    ob: { tonne: 3, poller: 2, scooter: 3, kiste: 2, bake: 2, taube: 2, katze: 2, rad: 2 },
  },
  {
    n: 'Spreeufer',
    s: 'Oberbaumbrücke, Eisschollen und Enten',
    b: zSpree,
    ob: { poller: 3, bank: 2, ente: 3, taube: 2, rad: 3, tonne: 2 },
  },
  {
    n: 'Tempelhofer Feld',
    s: 'Wind, Drachen, Skater und Kaninchen',
    b: zFeld,
    ob: { drachen: 3, skater: 2, kaninchen: 3, grill: 2, krahe: 2, rad: 2 },
  },
  {
    n: 'Alexanderplatz',
    s: 'Weihnachtsmarkt unterm Fernsehturm',
    b: zAlex,
    ob: { tourist: 3, baum: 3, becher: 2, taube: 3, tonne: 2, scooter: 2 },
  },
  {
    n: 'Brandenburger Tor',
    s: 'Pariser Platz, Quadriga und Lichterbäume',
    b: zTor,
    ob: { tourist: 3, taube: 3, poller: 2, becher: 2, scooter: 2, rad: 2 },
  },
  {
    n: 'Museumsinsel',
    s: 'Berliner Dom und Lustgarten im Schnee',
    b: zDom,
    ob: { tourist: 3, taube: 3, bank: 2, poller: 2, rad: 2, kiste: 1 },
  },
  {
    n: 'East Side Gallery',
    s: 'Bunte Mauer, Spree und Currywurst',
    b: zEsg,
    ob: { scooter: 3, rad: 3, tonne: 2, kiste: 2, taube: 2, bake: 2 },
  },
  {
    n: 'Mauerpark',
    s: 'Schaukel, Flohmarkt und Feuertonnen',
    b: zMauer,
    mf: 'hill',
    fg: 'grass',
    noCars: 1,
    ob: { kaninchen: 3, krahe: 2, skater: 2, rad: 2, grill: 2, tonne: 2 },
  },
  {
    n: 'Potsdamer Platz',
    s: 'Glastürme, Ampelturm und Winterwelt',
    b: zPots,
    ob: { scooter: 3, tourist: 2, bake: 2, poller: 2, becher: 2, taube: 2 },
  },
  {
    n: 'Kurfürstendamm',
    s: 'Gedächtniskirche und Lichterglanz',
    b: zKudamm,
    ob: { tourist: 3, scooter: 3, becher: 2, baum: 2, taube: 2, poller: 2 },
  },
];
const NZ = ZN.length;
const ZLEN = 4000;
function bloom(src) {
  const w = src.lw,
    h = src.lh,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0, w, h);
  const id = g.getImageData(0, 0, w, h),
    d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      gg = d[i + 1],
      b = d[i + 2],
      l = 0.3 * r + 0.59 * gg + 0.11 * b,
      sat = Math.max(r, gg, b) - Math.min(r, gg, b);
    d[i + 3] = d[i + 3] > 100 && l > 140 && sat > 38 ? Math.min(255, (l - 140) * 2.4) : 0;
  }
  g.putImageData(id, 0, 0);
  const s1 = document.createElement('canvas');
  s1.width = Math.max(1, (w / 5) | 0);
  s1.height = Math.max(1, (h / 5) | 0);
  const g1 = s1.getContext('2d');
  g1.drawImage(c, 0, 0, s1.width, s1.height);
  const s2 = document.createElement('canvas');
  s2.width = Math.max(1, (w / 2) | 0);
  s2.height = Math.max(1, (h / 2) | 0);
  const g2 = s2.getContext('2d');
  g2.drawImage(s1, 0, 0, s2.width, s2.height);
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const go = o.getContext('2d');
  go.drawImage(s2, 0, 0, w, h);
  go.globalAlpha = 0.5;
  go.drawImage(c, 0, 0);
  return o;
}
const GRADE = [
  '#ff9a5a',
  '#5a8aff',
  '#7aa8ff',
  '#ffb05a',
  '#6a9aff',
  '#5ae0c0',
  '#ff5ab0',
  '#ffa060',
  '#40d8ff',
  '#ff7090',
];
const FARY = [1, 0.78, 0.86, 1, 1, 1, 1, 0.9, 1, 1];
function blurLayer(c, f, keep) {
  const w = c.width,
    h = c.height,
    a = document.createElement('canvas');
  a.width = Math.max(1, (w / f) | 0);
  a.height = Math.max(1, (h / f) | 0);
  const ga = a.getContext('2d');
  ga.imageSmoothingEnabled = true;
  ga.imageSmoothingQuality = 'high';
  ga.drawImage(c, 0, 0, a.width, a.height);
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const go = o.getContext('2d');
  go.imageSmoothingEnabled = true;
  go.imageSmoothingQuality = 'high';
  go.drawImage(a, 0, 0, w, h);
  if (keep) {
    go.globalAlpha = keep;
    go.drawImage(c, 0, 0);
  }
  o.lw = c.lw;
  o.lh = c.lh;
  return o;
}
function midFar(z) {
  if (z === 1) return null;
  const hill = z === 2 || ZN[z].mf === 'hill',
    col = hill ? '#2b3458' : '#2e2a62';
  return layer(560, H, (g) => {
    if (hill) {
      const hz = G - 24;
      for (let p = 0; p < 560; p += 2) {
        const th = 5 + Math.sin(p * 0.05) * 3 + Math.sin(p * 0.17) * 2 + rnd() * 2;
        g.fillStyle = col;
        g.fillRect(p, hz - th + 2, 2, th);
      }
      return;
    }
    let px = 0;
    while (px < 560) {
      const bw = (16 + rnd() * 30) | 0,
        bh = (G * 0.22 + rnd() * G * 0.22) | 0,
        top = G - bh;
      g.fillStyle = col;
      g.fillRect(px, top, bw, bh);
      g.fillStyle = 'rgba(255,255,255,.06)';
      g.fillRect(px, top, 0.5, bh);
      if (rnd() < 0.4) {
        g.fillStyle = col;
        g.fillRect(px + 3, top - 4, 4, 4);
      }
      for (let y = top + 3; y < G - 6; y += 3.5)
        for (let xx = px + 2; xx < px + bw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.22 ? (rnd() < 0.7 ? '#e0b060' : '#8aa0e0') : '#383470';
          g.fillRect(xx, y, 1.5, 1.5);
        }
      g.fillStyle = '#e8ecff';
      g.fillRect(px, top - 0.5, bw, 0.5);
      px += bw + 2 + ((rnd() * 6) | 0);
    }
  });
}
function foreG(z) {
  return layer(512, H, (g) => {
    const base = H + 2,
      dk = '#0b0b22',
      md = '#16163a';
    for (let i = 0; i < 7; i++) {
      const p = (rnd() * 500) | 0,
        k = rnd();
      if (z === 2 || ZN[z].fg === 'grass') {
        for (let j = 0; j < 14; j++) {
          g.fillStyle = j % 2 ? dk : md;
          g.beginPath();
          g.moveTo(p + j * 1.6, base);
          g.lineTo(p + j * 1.6 + 0.8 + Math.sin(j) * 2, base - 10 - rnd() * 10);
          g.lineTo(p + j * 1.6 + 1.6, base);
          g.fill();
        }
        continue;
      }
      if (k < 0.45) {
        g.fillStyle = md;
        g.beginPath();
        if (g.roundRect) g.roundRect(p, base - 22, 9, 24, 4);
        else g.rect(p, base - 22, 9, 24);
        g.fill();
        g.fillStyle = dk;
        g.fillRect(p + 6, base - 22, 3, 24);
        g.fillStyle = 'rgba(232,236,255,.55)';
        g.fillRect(p + 1, base - 23, 7, 1.5);
      } else if (k < 0.7 && z !== 1) {
        g.strokeStyle = md;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(p + 14, base, 12, Math.PI, 0);
        g.stroke();
        g.beginPath();
        g.arc(p + 34, base, 12, Math.PI, 0);
        g.stroke();
        g.fillStyle = 'rgba(232,236,255,.45)';
        g.fillRect(p + 5, base - 12.5, 18, 1);
      } else {
        g.fillStyle = '#c8cee8';
        g.beginPath();
        g.ellipse(p + 14, base, 16, 7, 0, Math.PI, 0);
        g.fill();
        g.fillStyle = '#e8ecff';
        g.beginPath();
        g.ellipse(p + 12, base - 1, 12, 5, 0, Math.PI, 0);
        g.fill();
      }
    }
  });
}
function zone(z) {
  if (!ZC[z]) {
    const s0 = seed;
    seed = 7 + z * 977;
    const Z = ZN[z].b(PORT),
      fy = (G * FARY[z]) | 0;
    Z.mf = midFar(z);
    Z.fg = foreG(z);
    texturize(
      Z.far,
      fy,
      ((Z.far.lw * fy) / 14) | 0,
      ['#ffd27a', '#c9a860', '#9ad0ff', '#2a2560'],
      0.7,
    );
    texturize(Z.mid, G, ((Z.mid.lw * G) / 3) | 0, ['#000', '#fff'], 0.08);
    texturize(Z.near, G, ((Z.near.lw * G) / 6) | 0, ['#000', '#fff'], 0.07);
    texturize(Z.gnd, Z.gnd.lh, Z.gnd.lw * Z.gnd.lh, ['#000', '#fff', '#2a2c48'], 0.12);
    for (const c of [Z.far, Z.mid, Z.near]) snowShade(c);
    Z.farB = bloom(Z.far);
    Z.midB = bloom(Z.mid);
    Z.nearB = bloom(Z.near);
    Z.far = blurLayer(Z.far, 2.6, 0.25);
    if (Z.mf) Z.mf = blurLayer(Z.mf, 2, 0.35);
    Z.fg = blurLayer(Z.fg, 3.5, 0);
    {
      const tw = Z.gnd.width,
        gw = document.createElement('canvas');
      gw.width = tw * Math.ceil((W * S * 2) / tw + 2);
      gw.height = Z.gnd.height;
      const gg = gw.getContext('2d');
      for (let p = 0; p < gw.width; p += tw) gg.drawImage(Z.gnd, p, 0);
      Z.gw = gw;
    }
    ZC[z] = Z;
    seed = s0;
    for (let k = 0; k < NZ; k++)
      if (ZC[k] && k !== z && k !== zIdx % NZ && k !== prevZ && k !== (zIdx + 1) % NZ) ZC[k] = null;
  }
  return ZC[z];
}
function tileB(img, off) {
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.75;
  tile(img, off, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
}

/* ---------- zone dynamics ---------- */
function drawTrain() {
  if (tr.x > W) return;
  if (tr.x < W - 20 && tr.x > -60) {
    const a = Math.min(1, (W - 20 - tr.x) / 40, (tr.x + 60) / 40);
    bubble(tr.x + 66, G - 60, 'ZURÜCKBLEIBEN BITTE!', a, 1);
  }
  const ty = G - 55;
  for (let c = 0; c < 3; c++) {
    const cx = (tr.x + c * 44) | 0;
    rect(cx - 1, ty - 2, 44, 12, '#1a1206');
    rect(cx, ty, 42, 9, '#f2c200');
    rect(cx + 1, ty - 1, 40, 1, '#c99d00');
    rect(cx, ty + 7, 42, 2, '#8a6a00');
    rect(cx + 1, ty - 2, 40, 1, SN);
    for (let i = 0; i < 5; i++) rect(cx + 3 + i * 8, ty + 2, 5, 3, '#fff3c4');
    rect(cx + 20, ty + 2, 3, 5, '#d8a800');
    rect(cx + 4, ty + 9, 6, 1, '#111');
    rect(cx + 32, ty + 9, 6, 1, '#111');
  }
  const fx = tr.x | 0;
  rect(fx, ty + 2, 2, 4, '#9ad0ff');
  rect(fx, ty + 6, 1, 1, '#fff');
}
let tram = { x: 500 },
  spark = null;
function drawTram() {
  if (tram.x > W || tram.x < -120) return;
  const ty = G - 24,
    X = tram.x | 0;
  for (let c = 0; c < 3; c++) {
    const cx = X + c * 36;
    rect(cx - 0.5, ty - 0.5, 35, 17, '#1a1206');
    rect(cx, ty, 34, 16, '#f5c400');
    rect(cx, ty, 34, 1, '#ffe066');
    rect(cx, ty + 12, 34, 4, '#d8a800');
    rect(cx, ty - 1, 34, 0.5, SN);
    for (let i = 0; i < 5; i++) {
      rect(cx + 2 + i * 6.4, ty + 3, 5, 5, '#fff3c4');
      rect(cx + 2 + i * 6.4, ty + 3, 5, 0.5, '#e8c070');
    }
    rect(cx + 14, ty + 3, 4, 9, '#c8a000');
  }
  rect(X, ty + 3, 2, 6, '#9ad0ff');
  rect(X, ty + 10, 1, 1, '#fff');
  pxText(x, 'M4', X + 3, ty + 0.6, '#ff9a2e', 0.5);
  x.strokeStyle = '#3a3d4e';
  x.lineWidth = 0.5;
  x.beginPath();
  x.moveTo(X + 50, ty - 1);
  x.lineTo(X + 56, ty - 6);
  x.lineTo(X + 62, ty - 1);
  x.stroke();
  rect(0, ty - 6.5, W, 0.5, '#2a2a50');
  if (spark && spark.i > 0) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = Math.min(1, spark.i * 1.6);
    x.drawImage(glow, X + 46, ty - 16, 20, 20);
    for (let i = 0; i < 5; i++)
      rect(X + 56 + (rnd() - 0.5) * 8, ty - 6 + (rnd() - 0.2) * 6, 0.5, 0.5, '#cfe8ff');
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
}
function drawSpree(off) {
  const B = G - 34;
  for (let i = 0; i < 16; i++) {
    const yy = B + 3 + ((i * 7) % (G - B - 6)),
      xx = (((i * 53 + t * 18 - off * 0.12) % W) + W) % W;
    x.globalAlpha = 0.25 + 0.25 * Math.sin(t * 3 + i);
    rect(xx | 0, yy, 4 + (i % 3) * 2, 1, i % 2 ? '#ffd27a' : '#9ad0ff');
  }
  x.globalAlpha = 1;
  const X = boat.x | 0,
    Y = B + 6 + Math.round(Math.sin(t * 1.6));
  if (X < W && X > -70) {
    for (let i = 0; i < 4; i++) {
      const a = (t * 0.5 + i / 4) % 1;
      x.globalAlpha = 0.45 * (1 - a);
      rect(
        (X + 40 + a * 10) | 0,
        (Y - 15 - a * 14) | 0,
        2 + ((a * 3) | 0),
        2 + ((a * 2) | 0),
        '#c9ccd6',
      );
    }
    x.globalAlpha = 1;
    spr(X, Y, [
      [0, -4, 56, 5, '#e9e3d3'],
      [6, -9, 40, 5, '#d8d4c4'],
      [38, -13, 5, 4, '#c84a4a'],
    ]);
    for (let i = 8; i < 44; i += 4) rect(X + i, Y - 8, 2, 2, '#ffd27a');
    rect(X, Y, 56, 1, '#2b2b3a');
    rect(X + 6, Y - 10, 40, 1, SN);
    x.globalAlpha = 0.3;
    rect(X, Y + 2, 56, 3, '#e9e3d3');
    x.globalAlpha = 1;
    for (let i = 0; i < 56; i += 3)
      rect(X + i, Y - 15 + ((i / 3) % 2), 1, 1, ['#ff5f5f', '#ffd25f', '#5fd3ff'][i % 3]);
    x.globalAlpha = 0.5;
    rect(X + 56, Y - 1, 6, 1, SN);
    rect(X + 60, Y, 5, 1, SN);
    x.globalAlpha = 1;
  }
}
function drawKites(off) {
  for (let i = 0; i < 3; i++) {
    const span = W + 80,
      kx = ((((90 + i * 130 - off * 0.2 - t * 4) % span) + span) % span) - 40,
      ky = G * 0.16 + i * G * 0.08 + Math.sin(t * 1.3 + i) * 5;
    x.strokeStyle = 'rgba(232,236,255,.3)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(kx + 3, ky + 7);
    x.lineTo(kx + 30 + i * 10, G - 26);
    x.stroke();
    const cs = [
      ['#ff5f5f', '#ffd25f'],
      ['#5fd3ff', '#ff5fa2'],
      ['#b6ff5f', '#a07fc0'],
    ][i];
    for (let r = 0; r < 7; r++) {
      const w = r < 4 ? r * 2 + 1 : (6 - r) * 2 + 1;
      rect((kx + 3 - (w >> 1)) | 0, (ky + r) | 0, w, 1, r < 4 ? cs[0] : cs[1]);
    }
    for (let k = 0; k < 6; k++)
      rect((kx + 3 + k * 2) | 0, (ky + 8 + k * 2 + Math.sin(t * 6 + k) * 1.5) | 0, 1, 1, cs[k % 2]);
  }
}
function drawWheel(off) {
  const o = -((off * 0.35) % 480),
    r = Math.min(40, G * 0.2) | 0;
  for (const c of [o, o + 480]) {
    const cx = c + 250,
      cy = G - r - 14;
    if (cx < -r - 10 || cx > W + r + 10) continue;
    x.strokeStyle = '#2a2a55';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - r * 0.55, G);
    x.moveTo(cx, cy);
    x.lineTo(cx + r * 0.55, G);
    x.stroke();
    x.lineWidth = 1;
    x.strokeStyle = '#4b4880';
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.stroke();
    const a0 = t * 0.25;
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i * Math.PI) / 6,
        ex = cx + Math.cos(a) * r,
        ey = cy + Math.sin(a) * r;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(ex, ey);
      x.stroke();
      rect((ex - 2) | 0, (ey + 1) | 0, 4, 3, ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4]);
      rect((ex - 2) | 0, (ey + 1) | 0, 4, 1, SN);
    }
    for (let i = 0; i < 24; i++) {
      const a = -a0 + (i * Math.PI) / 12;
      if ((((t * 3) | 0) + i) % 2)
        rect((cx + Math.cos(a) * (r - 3)) | 0, (cy + Math.sin(a) * (r - 3)) | 0, 1, 1, '#ffe2a0');
    }
    rect((cx - 2) | 0, (cy - 2) | 0, 4, 4, '#ffd27a');
  }
}

const hsh = (n) => {
  n = n ^ 61 ^ (n >>> 16);
  n = n + (n << 3);
  n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d);
  return (n ^ (n >>> 15)) >>> 0;
};
function drawLife(Z, off) {
  const o = -((off * 0.35) % 480);
  if (Z.dyn)
    for (const c of [o, o + 480])
      for (const d of Z.dyn) {
        const [k, dx, dy] = d,
          sx = c + dx;
        if (sx < -10 - (d[3] || 0) || sx > W + 4) continue;
        if (DYN[k]) DYN[k](sx, dy, d);
        else if (k === 'spit') {
          x.fillStyle = 'rgba(255,120,40,.35)';
          x.fillRect(sx - 1.5, dy, 1, 7);
          for (let i = 0; i < 7; i++) {
            const w = 3 - i * 0.25;
            x.fillStyle = (i + ((t * 6) | 0)) % 2 ? '#a85a2a' : '#7a3a1a';
            x.fillRect(sx + 1.5 - w / 2, dy + i, w, 1);
          }
          x.fillStyle = '#c9ccd6';
          x.fillRect(sx + 1.25, dy - 1, 0.5, 9);
        } else {
          for (let i = 0; i < 12; i++) {
            const yy = dy + i * 0.5,
              ph = (i * 0.5 + t * 4) % 3;
            x.fillStyle = ph < 1 ? '#d8343a' : ph < 2 ? '#ffffff' : '#2a5ab8';
            x.fillRect(sx, yy, 2, 0.5);
          }
          x.fillStyle = '#c9ccd6';
          x.fillRect(sx - 0.25, dy - 0.5, 2.5, 0.5);
          x.fillRect(sx - 0.25, dy + 6, 2.5, 0.5);
        }
      }
  if (Z.wins && Z.wins.length)
    for (const c of [o, o + 480])
      for (let k = 0; k < 5; k++) {
        const w = Z.wins[hsh(500 + k * 7) % Z.wins.length];
        if (!w[2]) continue;
        const sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        const ph = (t * 0.12 + k * 0.37) % 1,
          px_ = sx - 1.5 + ph * 7;
        if (px_ > sx - 1.2 && px_ < sx + 3.7) {
          x.fillStyle = '#7a4a2a';
          x.fillRect(Math.max(sx, px_), w[1] + 2.5, Math.min(1.5, sx + 4 - px_), 4.5);
          x.fillRect(Math.max(sx, px_ + 0.25), w[1] + 1.5, Math.min(1, sx + 4 - px_ - 0.25), 1);
        }
      }
  if (Z.wins && Z.wins.length)
    for (const c of [o, o + 480])
      for (let k = 0; k < 2; k++) {
        const w = Z.wins[hsh(900 + k * 5) % Z.wins.length],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        const sy = w[1] + 7,
          tl = Math.sin(t * 2.2 + k) * 1;
        rect(sx + 0.5, sy - 2.5, 2, 2.5, '#111118');
        rect(sx, sy - 3.5, 1.5, 1.5, '#111118');
        rect(sx, sy - 4, 0.5, 0.5, '#111118');
        rect(sx + 1, sy - 4, 0.5, 0.5, '#111118');
        rect(sx + 0.25, sy - 3, 0.5, 0.5, '#ffe066');
        rect(sx + 2.5, sy - 1 + tl * 0.5, 0.5, 1.5, '#111118');
        rect(sx + 2.5 + (tl > 0 ? 0.5 : 0), sy - 1.5 + tl * 0.5, 0.5, 0.5, '#111118');
      }
  if (Z.chim)
    for (const c of [o, o + 480])
      for (const [cx_, cy_] of Z.chim) {
        const sx = c + cx_;
        if (sx < -20 || sx > W + 10) continue;
        for (let i = 0; i < 4; i++) {
          const a = (t * 0.35 + i / 4 + cx_ * 0.013) % 1;
          x.globalAlpha = 0.32 * (1 - a);
          x.fillStyle = '#c9ccd6';
          x.beginPath();
          x.ellipse(sx + a * (5 + wind * 0.08), cy_ - a * 14, 1 + a * 3, 1 + a * 2.4, 0, 0, 7);
          x.fill();
        }
        x.globalAlpha = 1;
      }
  if (Z.runway)
    for (const c of [o, o + 480])
      for (let i = 0; i < 15; i++) {
        const sx = c + i * 32 + 6;
        if (sx < -4 || sx > W + 4) continue;
        const on = ((t * 6) | 0) % 15 === i;
        x.globalAlpha = on ? 1 : 0.45;
        x.fillStyle = on ? '#ffffff' : '#7ab8ff';
        x.fillRect(sx, G - 13.5, 1, 0.5);
        if (on) {
          x.globalCompositeOperation = 'lighter';
          x.globalAlpha = 0.6;
          x.drawImage(glow, sx - 6, G - 19, 12, 12);
          x.globalCompositeOperation = 'source-over';
        }
        x.globalAlpha = 1;
      }
  if (Z.wins && Z.wins.length) {
    const n = Z.wins.length,
      ep = (t * 0.5) | 0;
    for (const c of [o, o + 480]) {
      for (let k = 0; k < 6; k++) {
        const w = Z.wins[hsh(ep * 7 + k) % n],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        rect(sx, w[1], 4, 7, w[2] ? '#3b3b78' : '#ffd27a');
        if (!w[2]) rect(sx, w[1], 4, 1, '#f0a84a');
      }
      for (let k = 0; k < 3; k++) {
        const w = Z.wins[hsh(1000 + k) % n],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        x.globalAlpha = 0.85;
        rect(
          sx,
          w[1],
          4,
          7,
          ['#7a9aff', '#5a7adf', '#9ab8ff', '#4a6acf'][hsh(((t * 7) | 0) + k * 13) % 4],
        );
        x.globalAlpha = 1;
      }
    }
  }
  if (Z.neon)
    for (const c of [o, o + 480])
      Z.neon.forEach((nn, i) => {
        const sx = c + nn[0];
        if (sx < -30 || sx > W) return;
        if (hsh(((t * 9) | 0) + i * 131) % 60 < 2) rect(sx, nn[1], nn[2], nn[3], '#2a1030');
      });
  if (Z.ppl) {
    const span = W + 40;
    for (let i = 0; i < 5; i++) {
      const v = (i % 2 ? 1 : -1) * (5 + i * 2),
        px = (((((i * 97 + t * v - off * 0.35) % span) + span) % span) - 20) | 0,
        py = G - 1,
        f = ((t * (3 + i * 0.4)) | 0) % 2,
        col = ['#d8343a', '#2f8f7a', '#ffd25f', '#5fd3ff', '#ff5fa2'][i];
      rect(px, py - 10, 3, 6, '#1c1b3e');
      rect(px + (v > 0 ? 2 : 0), py - 9, 1, 1, col);
      rect(px, py - 12, 3, 2, '#1c1b3e');
      rect(px, py - 13, 3, 1, col);
      rect(px + (f ? 0 : 1), py - 4, 1, 4, '#1c1b3e');
      rect(px + (f ? 2 : 1), py - 4, 1, 4, '#1c1b3e');
    }
  }
}

/* ---------- shared sky & effects ---------- */
// per-zone night skies; Kreuzberg (null) keeps the default dusk sky
const SKYP = [
  null,
  { c: ['#080a2e', '#22226a', '#5e4a9e', '#c48ac0'], m: 'crescent', st: 1, band: '190,170,255' },
  { c: ['#02040f', '#0a1430', '#24405e', '#7aa098'], m: 'moon', st: 2.4 },
  { c: ['#1c0e26', '#4a2840', '#b0603e', '#ffcc70'], m: 'big', st: 0.6 },
  { c: ['#05082a', '#121e5e', '#2e4a98', '#8ab4ec'], m: 'big', st: 1.6 },
  { c: ['#04121e', '#0e3040', '#2a6470', '#8ac8b4'], m: 'moon', st: 1, band: '150,230,200' },
  { c: ['#14061e', '#3e0e50', '#9a2470', '#ff7a6a'], m: 'crescent', st: 0.5 },
  { c: ['#0e1438', '#3a3478', '#d0705a', '#ffc070'], m: 'sun', st: 0.5 },
  { c: ['#010814', '#06223e', '#105a78', '#40d0d0'], m: 'crescent', st: 0.8, band: '80,220,255' },
  { c: ['#16061a', '#40122e', '#982e52', '#ffa06a'], m: 'moon', st: 0.8 },
];
let SKYC = [];
function skyOf(z) {
  if (!SKYP[z]) return sky;
  if (!SKYC[z]) {
    const s0 = seed;
    seed = 31 + z * 131;
    SKYC[z] = mkSky(SKYP[z]);
    seed = s0;
    for (let k = 0; k < NZ; k++)
      if (SKYC[k] && k !== z && k !== zIdx % NZ && k !== prevZ) SKYC[k] = null;
  }
  return SKYC[z];
}
function mkSky(p) {
  const c = p ? p.c : ['#161842', '#3f3474', '#b95a7c', '#f2a25a'],
    m = p ? p.m : 'moon';
  return layer(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, G);
    gr.addColorStop(0, c[0]);
    gr.addColorStop(0.5, c[1]);
    gr.addColorStop(0.82, c[2]);
    gr.addColorStop(1, c[3]);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    if (p && p.band) {
      // soft glowing bands: river mist or city glow
      for (let i = 0; i < 3; i++) {
        const by = G * (0.25 + i * 0.12),
          bg = g.createLinearGradient(0, by - 10, 0, by + 10);
        bg.addColorStop(0, 'rgba(' + p.band + ',0)');
        bg.addColorStop(0.5, 'rgba(' + p.band + ',' + (0.07 - i * 0.015) + ')');
        bg.addColorStop(1, 'rgba(' + p.band + ',0)');
        g.fillStyle = bg;
        for (let xx = 0; xx < W; xx += 4)
          g.fillRect(xx, by - 10 + Math.sin(xx * 0.03 + i * 2) * 6, 4, 20);
      }
    }
    g.fillStyle = '#fff';
    const st = [];
    for (let i = 0; i < ((W * G) / 500) * (p ? p.st : 1); i++) {
      const sx = ((rnd() * W * 2) | 0) / 2,
        sy = ((rnd() * G * (m === 'sun' ? 0.6 : 1)) | 0) / 2,
        a = 0.25 + rnd() * 0.7;
      st.push([sx | 0, sy | 0]);
      g.globalAlpha = a;
      g.fillRect(sx, sy, a > 0.6 ? 1 : 0.5, a > 0.6 ? 1 : 0.5);
    }
    if (!p) stars = st;
    g.globalAlpha = 1;
    const mx = W - 52,
      my = Math.max(30, G * 0.18) | 0;
    if (m === 'sun') {
      const sy = (G * 0.55) | 0,
        rg = g.createRadialGradient(mx, sy, 6, mx, sy, 60);
      rg.addColorStop(0, 'rgba(255,190,110,.55)');
      rg.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = rg;
      g.fillRect(mx - 60, sy - 60, 120, 120);
      g.fillStyle = '#ffd08a';
      g.beginPath();
      g.arc(mx, sy, 14, 0, 7);
      g.fill();
      g.fillStyle = '#ffb060';
      for (let k = 0; k < 4; k++) g.fillRect(mx - 14, sy + 3 + k * 3, 28, 1);
      return;
    }
    const r = m === 'big' ? 13 : 9,
      rg = g.createRadialGradient(mx, my, 4, mx, my, r * 3.4);
    rg.addColorStop(0, 'rgba(255,233,196,' + (m === 'big' ? 0.45 : 0.35) + ')');
    rg.addColorStop(1, 'rgba(255,233,196,0)');
    g.fillStyle = rg;
    g.fillRect(mx - r * 3.4, my - r * 3.4, r * 6.8, r * 6.8);
    if (m === 'crescent') {
      const mc = document.createElement('canvas'),
        mg = mc.getContext('2d');
      mc.width = mc.height = r * 2 + 2;
      mg.fillStyle = '#ffe9c4';
      mg.beginPath();
      mg.arc(r + 1, r + 1, r, 0, 7);
      mg.fill();
      mg.globalCompositeOperation = 'destination-out';
      mg.beginPath();
      mg.arc(r + 5, r - 1, r - 1, 0, 7);
      mg.fill();
      g.drawImage(mc, mx - r - 1, my - r - 1);
      return;
    }
    g.fillStyle = '#ffe9c4';
    g.beginPath();
    g.arc(mx, my, r, 0, 7);
    g.fill();
    const k = r / 9;
    g.fillStyle = '#e9cf9f';
    g.fillRect(mx - 3 * k, my - 2 * k, 3 * k, 3 * k);
    g.fillRect(mx + 3 * k, my + 3 * k, 2 * k, 2 * k);
    g.fillRect(mx - k, my + 5 * k, 2 * k, k);
    g.fillStyle = '#d8bc8a';
    g.fillRect(mx - 2.5 * k, my - 1.5 * k, 1.5 * k, 1.5 * k);
    g.fillRect(mx + 4 * k, my - 5 * k, 1.5 * k, 1.5 * k);
    g.fillRect(mx - 6 * k, my + 2 * k, k, k);
    g.fillStyle = '#fff6e0';
    g.fillRect(mx - 6 * k, my - 4 * k, 2, 0.5);
    g.fillRect(mx - 7 * k, my - 3 * k, 0.5, 3);
  });
}
function build() {
  seed = 7;
  ZC = [];
  bufC.width = W * S;
  bufC.height = H * S;
  bx.setTransform(S, 0, 0, S, 0, 0);
  bx.imageSmoothingEnabled = false;
  SKYC = [];
  sky = mkSky(null);
  cloud = layer(40, 11, (g) => {
    g.fillStyle = 'rgba(98,80,150,.75)';
    g.fillRect(6, 4, 30, 6);
    g.fillRect(12, 1, 14, 4);
    g.fillRect(2, 7, 36, 3);
    g.fillStyle = 'rgba(190,120,160,.55)';
    g.fillRect(12, 1, 14, 1);
    g.fillRect(6, 4, 6, 1);
    g.fillRect(26, 4, 10, 1);
  });
  clouds = [0, 1, 2, 3].map((i) => ({
    x: (i * (W + 60)) / 4 + rnd() * 30,
    y: 8 + rnd() * G * 0.3,
  }));
  glow = layer(64, 64, (g) => {
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,196,120,.6)');
    rg.addColorStop(1, 'rgba(255,196,120,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  });
  vig = layer(W, H, (g) => {
    const rg = g.createRadialGradient(
      W / 2,
      H * 0.55,
      H * 0.3,
      W / 2,
      H * 0.55,
      Math.max(W, H) * 0.75,
    );
    rg.addColorStop(0, 'rgba(6,6,24,0)');
    rg.addColorStop(1, 'rgba(6,6,24,.5)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
    if (PORT) {
      // phones: keep the top clear, the HUD sits there
      const tg = g.createLinearGradient(0, 0, 0, H * 0.45);
      tg.addColorStop(0, 'rgba(0,0,0,1)');
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = tg;
      g.fillRect(0, 0, W, H * 0.45);
      g.globalCompositeOperation = 'source-over';
    }
  });
  ray = layer(40, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(255,214,150,.5)');
    gr.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(17, 0);
    g.lineTo(23, 0);
    g.lineTo(40, 64);
    g.lineTo(0, 64);
    g.closePath();
    g.fill();
  });
  mrays = layer(W, H, (g) => {
    const mx = W - 52,
      my = Math.max(30, G * 0.18);
    g.translate(mx, my);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate(1.9 + i * 0.22);
      const gr = g.createLinearGradient(0, 0, G, 0);
      gr.addColorStop(0, 'rgba(255,236,200,.09)');
      gr.addColorStop(1, 'rgba(255,236,200,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, -2);
      g.lineTo(G * 1.2, -14 - i * 3);
      g.lineTo(G * 1.2, 14 + i * 3);
      g.lineTo(0, 2);
      g.fill();
      g.restore();
    }
  });
  refC.width = W * S;
  refC.height = Math.max(2, (H - G) * S);
  lane = layer(W, H, (g) => {
    const lg = g.createLinearGradient(0, G - 52, 0, G);
    lg.addColorStop(0, 'rgba(10,10,32,0)');
    lg.addColorStop(1, 'rgba(10,10,32,.42)');
    g.fillStyle = lg;
    g.fillRect(0, G - 52, W, 52);
  });
  fogL = layer(W, H, (g) => {
    const fg = g.createLinearGradient(0, G - G * 0.5, 0, G);
    fg.addColorStop(0, 'rgba(150,90,150,0)');
    fg.addColorStop(1, 'rgba(170,100,150,.22)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, G);
  });
  fog = layer(W, H, (g) => {
    const fg = g.createLinearGradient(0, G - G * 0.45, 0, G);
    fg.addColorStop(0, 'rgba(150,90,150,0)');
    fg.addColorStop(1, 'rgba(190,110,150,.32)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, G);
  });
  shadow = layer(32, 8, (g) => {
    const rg = g.createRadialGradient(16, 4, 0, 16, 4, 16);
    rg.addColorStop(0, 'rgba(6,6,20,.55)');
    rg.addColorStop(1, 'rgba(6,6,20,0)');
    g.setTransform(1, 0, 0, 0.25, 0, 3);
    g.fillStyle = rg;
    g.fillRect(0, -16, 32, 32);
  });
  bokeh = layer(16, 16, (g) => {
    const rg = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    rg.addColorStop(0, 'rgba(240,244,255,.9)');
    rg.addColorStop(0.5, 'rgba(240,244,255,.35)');
    rg.addColorStop(1, 'rgba(240,244,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 16, 16);
  });
  flakes = [0, 1, 2, 3, 4, 5].map(() => ({
    x: rnd() * W,
    y: rnd() * H,
    s: 30 + rnd() * 30,
    z: 0.6 + rnd() * 0.8,
  }));
  snow = [];
  for (let i = 0; i < (W * H) / 800; i++)
    snow.push({ x: rnd() * W, y: rnd() * H, s: 8 + rnd() * 18, z: rnd() < 0.25 });
}
