/*
 * Rudi Runs – zone 1/10 (ZN[0]): Kreuzberg – under the U1 viaduct.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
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
