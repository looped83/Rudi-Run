/*
 * Rudi Runs – drawing: background, ground, lights and shadows, items and the frame (draw).
 */
/* ---------- draw ---------- */
function drawBG(z, off) {
  const Z = zone(z);
  tile(Z.far, off * 0.12, 0);
  tileB(Z.farB, off * 0.12);
  if (Z.mf) {
    di(fogL, 0, 0);
    tile(Z.mf, off * 0.22, 0);
  }
  if (((t * 1.5) | 0) % 2) {
    const o = -((off * 0.12) % 640);
    for (const b of [o, o + 640])
      for (const [px, py] of Z.blinks) rect((b + px) | 0, py | 0, 1, 2, '#ff4a3a');
  }
  Z.dFar && Z.dFar(off);
  di(fog, 0, 0);
  tile(Z.mid, off * 0.35, 0);
  drawLife(Z, off);
  tileB(Z.midB, off * 0.35);
  x.globalAlpha = 0.45;
  di(fog, 0, 0);
  x.globalAlpha = 1;
  tile(Z.near, off * 0.6, 0);
  tileB(Z.nearB, off * 0.6);
  Z.dNear && Z.dNear(off);
  di(lane, 0, 0);
  drawGround(Z, off);
  if (Z.lamps.length) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.55;
    const o = -((off * 0.6) % 384);
    for (let c = o; c < W + 40; c += 384)
      for (const l of Z.lamps) {
        const p = c + l + 2;
        if (p > -40 && p < W + 40) {
          x.globalAlpha =
            0.55 *
            (0.88 + 0.12 * Math.sin(t * 13 + l)) *
            (hsh(((t * 12) | 0) + l) % 90 === 0 ? 0.3 : 1);
          x.drawImage(glow, (p - 32) | 0, G - 6, 64, 16);
        }
      }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
}
const PK = () => (PORT ? 0.85 : 0.45);
function drawGround(Z, off) {
  const gw = Z.gw,
    tw = Z.gnd.width,
    rows = (H - G) * S,
    k = PK(),
    o0 = (off * S) % tw;
  for (let r = 0; r < rows; r++) {
    const s = 1 + (r / rows) * k,
      sw = (W * S) / s;
    x.drawImage(gw, o0 + (W * S - sw) / 2, r, sw, 1, 0, G + r / S, W, 1 / S);
  }
}
function Z_fg() {
  const Z = ZC[zIdx % NZ];
  return Z && Z.fg;
}
function tileFG(off) {
  const Z = ZC[zIdx % NZ];
  x.globalAlpha = 0.92;
  tile(Z.fg, off * 1.45, 0);
  x.globalAlpha = 1;
}
function persp(y) {
  return 1 + ((y - G) / (H - G)) * PK();
}
function lampXs(off) {
  const Z = ZC[zIdx % NZ],
    L = [];
  if (!Z || !Z.lamps.length) return L;
  const o = -((off * 0.6) % 384);
  for (let c = o - 384; c < W + 40; c += 384)
    for (const l of Z.lamps) {
      const p = c + l + 2;
      if (p > -60 && p < W + 60) L.push(p);
    }
  return L;
}
function castShadow(ox, w, LX) {
  const best = nearLamp(ox, LX),
    bd = ox - best;
  if (best === null || Math.abs(bd) > 90) return;
  const dir = Math.sign(bd) || 1,
    len = Math.min(34, 8 + 900 / Math.max(12, Math.abs(bd))),
    a = 0.32 * (1 - Math.abs(bd) / 90);
  x.imageSmoothingEnabled = true;
  x.globalAlpha = a;
  x.drawImage(shadow, dir > 0 ? ox - w * 0.2 : ox - len + w * 0.2, G - 1.5, len, 4);
  x.globalAlpha = 1;
  x.imageSmoothingEnabled = false;
}
// opacity of the reflection per zone, and its fade (rebuilt when the street's height changes)
const REFA = [0.55, 0.85, 0.4, 0.6, 0.6, 0.6, 0.55, 0.4, 0.85, 0.65];
let refGr = null,
  refRows = 0;
function reflect() {
  const h = H - G,
    rows = h * S,
    g = refC.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, refC.width, refC.height);
  for (let r = 0; r < rows; r += 2) {
    const sy = G * S - r - 2;
    if (sy < 0) break;
    const ofs = Math.sin(r * 0.3 + t * 2.4) * 1.2 * (1 + r / rows);
    g.drawImage(cv, 0, sy, W * S, 2, ofs, r, W * S, 2);
  }
  g.globalCompositeOperation = 'destination-in';
  if (rows !== refRows) {
    refRows = rows;
    refGr = g.createLinearGradient(0, 0, 0, rows);
    refGr.addColorStop(0, 'rgba(0,0,0,.55)');
    refGr.addColorStop(0.5, 'rgba(0,0,0,.18)');
    refGr.addColorStop(1, 'rgba(0,0,0,0)');
  }
  g.fillStyle = refGr;
  g.fillRect(0, 0, refC.width, rows);
  x.globalAlpha = REFA[zIdx % NZ];
  x.drawImage(refC, 0, 0, refC.width, rows, 0, G, W, h);
  x.globalAlpha = 1;
}
function godRays(LX) {
  const Z = ZC[zIdx % NZ];
  if (!Z || !Z.lampY) return;
  x.imageSmoothingEnabled = true;
  x.globalCompositeOperation = 'lighter';
  for (const p of LX) {
    const fl =
        (0.85 + 0.15 * Math.sin(t * 11 + p)) * (hsh(((t * 12) | 0) + (p | 0)) % 90 === 0 ? 0.3 : 1),
      hgt = G - Z.lampY + 4;
    x.globalAlpha = 0.42 * fl;
    x.drawImage(ray, p - 20, Z.lampY + 2, 40, hgt);
    x.globalAlpha = 0.55 * fl;
    x.drawImage(glow, p - 10, Z.lampY - 8, 20, 20);
    x.globalAlpha = 0.6 * fl;
    x.fillStyle = '#fff6e0';
    x.fillRect(p - 5, Z.lampY + 1.75, 10, 0.5);
    x.fillRect(p - 0.25, Z.lampY - 3, 0.5, 9);
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  x.imageSmoothingEnabled = false;
}
function puBubble(X, Y, bx) {
  const wb = Math.round(Math.sin(t * 5 + bx * 0.1)),
    ha = t * 3;
  x.globalAlpha = 0.3 + 0.1 * Math.sin(t * 6);
  rect(X - 2 - wb, Y - 2 + wb, 12 + 2 * wb, 12 - 2 * wb, '#8ccfff');
  x.globalAlpha = 1;
  rect(X - 1 - wb, Y - 3 + wb, 10 + 2 * wb, 1, '#fff');
  rect(X - 1 - wb, Y + 10 - wb, 10 + 2 * wb, 1, '#fff');
  rect(X - 3 - wb, Y - 1 + wb, 1, 10 - 2 * wb, '#fff');
  rect(X + 10 + wb, Y - 1 + wb, 1, 10 - 2 * wb, '#fff');
  rect((X + 4 + Math.cos(ha) * 6) | 0, (Y + 4 + Math.sin(ha) * 6) | 0, 2, 1, '#fff');
}
function drawItem(b) {
  const X = hp(b.x),
    Y = hp(G + b.y + Math.sin(b.x / 9) * 1.5);
  if (b.k === 'treat') {
    const k = ((t * 7 + b.x * 0.08) | 0) % 4,
      gd = b.gold ? 1 : 0,
      bc = gd ? '#ffcf4a' : '#f4e4c1',
      hl = gd ? '#fff3b0' : '#fff8e6';
    drawHD(
      hd((gd ? 'gbone' : 'bone') + k, 11, 8, 2, 2, [bc, gd ? '#d99a1e' : '#d9c49a', hl], (g) => {
        g.translate(3.5, 2);
        g.scale([1, 0.72, 0.36, 0.72][k], 1);
        for (const [a, c] of [
          [-3, -1],
          [-3, 1],
          [3, -1],
          [3, 1],
        ])
          V.el(g, a, c, 1.35, 1.35, bc);
        V.rr(g, -3, -0.9, 6, 1.8, 0.6, bc);
        V.ln(g, [-2.4, -0.3, 2.4, -0.3], 0.4, hl);
      }),
      X,
      Y,
    );
    if (((t * 3 + b.x * 0.05) | 0) % 5 === 0) {
      rect(X + 8, Y - 3, 0.5, 3, '#fff');
      rect(X + 6.75, Y - 1.75, 3, 0.5, '#fff');
    }
    return;
  }
  if (b.k === 'socke') {
    const sw = Math.sin(t * 5 + b.x * 0.1) * 0.5;
    spr(X, Y + sw, [
      [1, 0, 3, 6, '#e9e3d3'],
      [1, 4, 6, 3, '#e9e3d3'],
    ]);
    rect(X + 1, Y + sw + 1, 3, 1, '#d8343a');
    rect(X + 1, Y + sw + 3, 3, 1, '#2a5ab8');
    rect(X + 1, Y + sw + 5.5, 3, 1, '#d8343a');
    rect(X + 5.5, Y + sw + 4, 1.5, 3, '#c8c4bc');
    rect(X + 1, Y + sw, 3, 0.5, '#fff');
    return;
  }
  if (b.k === 'ball') {
    const bb = Math.abs(Math.sin(t * 6 + b.x * 0.05)),
      sq = bb < 0.18 ? 1 : 0,
      Yb = Y - Math.round(bb * 10) / 2;
    drawHD(
      hd('ball' + sq, 11, 10, 2, 2, ['#d8ec3a', '#f5ffd0', '#a8bc20'], (g) => {
        if (sq) V.el(g, 3.5, 3.4, 3.9, 2.3, '#d8ec3a');
        else V.el(g, 3.5, 2.6, 3, 3, '#d8ec3a');
        g.strokeStyle = '#f5ffd0';
        g.lineWidth = 0.55;
        g.beginPath();
        g.arc(1, 2.6, 2.4, -1, 1);
        g.stroke();
        g.beginPath();
        g.arc(6, 2.6, 2.4, Math.PI - 1, Math.PI + 1);
        g.stroke();
      }),
      X,
      Yb,
    );
    return;
  }
  // in the game a glass bubble marks power-ups; the menu shows the bare icon (b.bare)
  if (!b.bare) puBubble(X, Y, b.x);
  if (b.k === 'mantel') {
    rect(X + 1, Y + 2, 7, 5, '#c8343a');
    rect(X + 3, Y + 2, 1, 5, '#7a1a20');
    rect(X + 6, Y + 2, 1, 5, '#7a1a20');
    rect(X + 1, Y + 4, 7, 1, '#7a1a20');
    rect(X + 1, Y + 1, 2, 1, '#c8343a');
  } else if (b.k === 'zoom') {
    rect(X + 5, Y, 2, 3, '#ffd25f');
    rect(X + 3, Y + 3, 4, 1, '#ffd25f');
    rect(X + 3, Y + 4, 2, 2, '#ffd25f');
    rect(X + 2, Y + 6, 2, 2, '#ffd25f');
    rect(X + 4, Y + 4, 3, 1, '#ffb02e');
  } else if (b.k === 'mag') {
    rect(X + 1, Y + 3, 7, 3, '#d8607a');
    rect(X, Y + 4, 1, 1, '#d8607a');
    rect(X + 8, Y + 4, 1, 1, '#d8607a');
    rect(X + 2, Y + 3, 5, 1, '#f0a0b0');
    rect(X + 3, Y + 5, 1, 1, '#fff');
    rect(X + 5, Y + 4, 1, 1, '#fff');
  } else if (b.k === 'herz') {
    rect(X + 1, Y + 1, 2, 1, '#ff4a5a');
    rect(X + 5, Y + 1, 2, 1, '#ff4a5a');
    rect(X, Y + 2, 8, 2, '#ff4a5a');
    rect(X + 1, Y + 4, 6, 1, '#ff4a5a');
    rect(X + 2, Y + 5, 4, 1, '#ff4a5a');
    rect(X + 3, Y + 6, 2, 1, '#ff4a5a');
    rect(X + 1, Y + 2, 1, 1, '#ffb0b8');
    rect(X + 1.5, Y + 1.5, 0.5, 0.5, '#fff');
  } else if (b.k === 'pfeife') {
    // silver dog whistle on a yellow ring, with two sound marks
    rect(X, Y + 3, 2, 2, '#ffd25f');
    rect(X + 1, Y + 5, 5, 3, '#c9cde8');
    rect(X + 5, Y + 5, 3, 1, '#c9cde8');
    rect(X + 2, Y + 5, 2, 1, '#5a5e8a');
    rect(X + 1, Y + 7, 5, 1, '#8e93bf');
    rect(X + 4, Y + 6, 1, 1, '#fff');
    rect(X + 6, Y + 1, 1, 2, '#fff');
    rect(X + 8, Y + 2, 1, 2, '#fff');
  } else {
    rect(X + 3, Y + 4, 5, 3, '#ffd25f');
    rect(X + 1, Y + 2, 3, 3, '#ffd25f');
    rect(X, Y + 3, 1, 1, '#ff8a2e');
    rect(X + 2, Y + 3, 1, 1, '#111');
    rect(X + 7, Y + 3, 1, 1, '#ffd25f');
  }
}
// flag at the farthest run so far: pole, waving gold pennant, label above
function drawFlag(fx) {
  if (fx < -20 || fx > W + 30) return;
  const X = hp(fx),
    top = G - 24;
  rect(X - 2, G - 1.5, 5, 1.5, '#4a4e78');
  rect(X, top, 1, 23, '#e8ecff');
  rect(X + 1, top, 0.5, 23, '#9aa0c8');
  rect(X - 0.5, top - 1.5, 2, 1.5, '#ffd27a');
  for (let k = 0; k < 13; k++) {
    const h = Math.max(1, 8 - k * 0.55),
      y = top + 0.5 + (8 - h) / 2 + Math.round(Math.sin(t * 9 - k * 0.6) * 1.2) * 0.5;
    rect(X + 1 + k, y, 1, h, k % 4 < 2 ? '#ffd27a' : '#ffb84a');
    rect(X + 1 + k, y, 1, 0.5, '#fff0b0');
    rect(X + 1 + k, y + h - 0.5, 1, 0.5, '#c97a20');
  }
  x.font = '8px "Press Start 2P", monospace';
  const tw = x.measureText('REKORD').width,
    tx = (X + 7 - tw / 2) | 0;
  x.fillStyle = '#0c0d26';
  x.fillText('REKORD', tx + 1, top - 2);
  x.fillStyle = '#ffd27a';
  x.fillText('REKORD', tx, top - 3);
}
const ZOOM_C = ['#ff5f5f', '#ffa14d', '#ffd25f', '#b6ff5f', '#5fd3ff', '#a07fc0'];
function draw() {
  const off = dist + dOff;
  // dusk turns to night over a round; the attract run keeps the dusk, so its loop shows no seam
  night = demo ? 0 : Math.min(1, dist / 16000);
  x.setTransform(S, 0, 0, S, 0, 0);
  x.imageSmoothingEnabled = false;
  {
    const cz = zIdx % NZ,
      sk = skyOf(cz);
    if (zt < 1 && prevZ !== null && skyOf(prevZ) !== sk) {
      di(skyOf(prevZ), 0, 0);
      x.globalAlpha = zt;
      di(sk, 0, 0);
      x.globalAlpha = 1;
    } else di(sk, 0, 0);
  }
  if (night > 0) {
    x.fillStyle = 'rgba(8,10,40,' + night * 0.55 + ')';
    x.fillRect(0, 0, W, G);
  }
  for (let i = 0; i < 6 && stars.length; i++) {
    const s = stars[(i * 37 + ((t * 1.5) | 0) * 13) % stars.length];
    rect(s[0], s[1], 1, 1, '#fff');
    x.globalAlpha = 0.5;
    rect(s[0] - 1, s[1], 3, 1, '#fff');
    rect(s[0], s[1] - 1, 1, 3, '#fff');
    x.globalAlpha = 1;
  }
  if (shoot) {
    const a = shoot.life / 0.6,
      sx = shoot.x - (1 - a) * 60,
      sy = shoot.y + (1 - a) * 24;
    for (let k = 0; k < 8; k++) {
      x.globalAlpha = a * (1 - k / 8);
      rect((sx + k * 2.5) | 0, (sy - k) | 0, 1, 1, '#fff');
    }
    x.globalAlpha = 1;
  }
  {
    const px = plane.x | 0,
      py = plane.y | 0;
    rect(px, py, 5, 1, '#0e0f2a');
    rect(px + 3, py - 1, 1, 1, '#0e0f2a');
    if (((t * 2) | 0) % 2) rect(px, py, 1, 1, '#ff4a3a');
    else rect(px + 4, py, 1, 1, '#fff');
  }
  if (flock) {
    for (let i = 0; i < 7; i++) {
      const f = ((t * 7 + i * 0.7) | 0) % 2,
        yy = (flock.y + Math.abs(i - 3) * 3) | 0,
        xx = (flock.x + (i - 3) * 5) | 0;
      if (f) {
        rect(xx - 1, yy - 1, 1, 1, '#1a1838');
        rect(xx + 1, yy - 1, 1, 1, '#1a1838');
      } else {
        rect(xx - 1, yy + 1, 1, 1, '#1a1838');
        rect(xx + 1, yy + 1, 1, 1, '#1a1838');
      }
      rect(xx, yy, 1, 1, '#1a1838');
    }
  }
  for (const c of clouds) {
    const span = W + 60,
      cx = ((((c.x - off * 0.05 - t * 3) % span) + span) % span) - 50;
    di(cloud, hp(cx), c.y | 0);
  }
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.5 + 0.12 * Math.sin(t * 0.4);
  di(mrays, 0, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  const cz = zIdx % NZ;
  x.save();
  if (shake > 0 && !calm) x.translate(((rnd() - 0.5) * shake) | 0, ((rnd() - 0.5) * shake) | 0);
  if (zt < 1 && prevZ !== null) {
    drawBG(prevZ, off);
    const m = x;
    x = bx;
    bx.setTransform(S, 0, 0, S, 0, 0);
    bx.clearRect(0, 0, W, H);
    drawBG(cz, off);
    x = m;
    x.globalAlpha = zt;
    x.drawImage(bufC, 0, 0, W, H);
    x.globalAlpha = 1;
  } else drawBG(cz, off);
  if (night > 0) {
    const Z = ZC[cz];
    x.globalCompositeOperation = 'multiply';
    x.fillStyle =
      'rgb(' +
      ((255 - night * 120) | 0) +
      ',' +
      ((255 - night * 110) | 0) +
      ',' +
      ((255 - night * 60) | 0) +
      ')';
    x.fillRect(-4, -4, W + 8, H + 8);
    if (Z) {
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = night * 0.45;
      tile(Z.midB, off * 0.35, 0);
      tile(Z.nearB, off * 0.6, 0);
      x.globalAlpha = 1;
    }
    x.globalCompositeOperation = 'source-over';
  }
  for (const c of cars) {
    const X = c.x | 0,
      Y = G + 50,
      ps = persp(Y - 3);
    x.save();
    x.translate((W / 2) * (1 - ps), Y * (1 - ps));
    x.scale(ps, ps);
    if (c.bus) {
      x.fillStyle = 'rgba(255,240,190,.12)';
      x.beginPath();
      x.moveTo(X, Y - 5);
      x.lineTo(X - 40, Y - 9);
      x.lineTo(X - 40, Y + 2);
      x.fill();
      spr(X, Y, [
        [0, -17, 46, 15, '#f5c400'],
        [3, -3, 6, 3, '#111'],
        [36, -3, 6, 3, '#111'],
      ]);
      for (let i = 0; i < 8; i++) {
        rect(X + 5 + i * 5, Y - 15.5, 4, 3.5, '#fff3c4');
        rect(X + 5 + i * 5, Y - 9.5, 4, 3.5, i === 5 ? '#3a3d4e' : '#fff3c4');
      }
      rect(X, Y - 15.5, 3, 3.5, '#9ad0ff');
      rect(X, Y - 9.5, 3, 5, '#9ad0ff');
      rect(X, Y - 17, 46, 0.5, '#e8ecff');
      rect(X + 0.5, Y - 4.5, 2, 1, '#fff6c0');
      rect(X + 45, Y - 5, 1, 2, '#ff4a3a');
      rect(X + 7, Y - 12, 36, 0.5, '#d8a800');
      x.fillStyle = '#14163a';
      x.fillRect(X + 1, Y - 19.5, 9, 2.5);
      pxText(x, 'M29', X + 2, Y - 19, '#ff9a2e', 0.5);
      x.restore();
      continue;
    }
    x.fillStyle = 'rgba(255,240,190,.12)';
    x.beginPath();
    x.moveTo(X, Y - 6);
    x.lineTo(X - 40, Y - 10);
    x.lineTo(X - 40, Y + 2);
    x.fill();
    spr(X, Y, [
      [0, -7, 30, 5, c.c],
      [6, -12, 16, 5, c.c],
      [2, -2, 6, 2, '#111'],
      [21, -2, 6, 2, '#111'],
    ]);
    rect(X + 8, Y - 11, 5, 3, '#5b7fb0');
    rect(X + 15, Y - 11, 5, 3, '#5b7fb0');
    rect(X + 8, Y - 11, 1, 1, '#9ad0ff');
    rect(X, Y - 6, 2, 2, '#fff6c0');
    rect(X + 29, Y - 6, 1, 2, '#ff4a3a');
    rect(X + 6, Y - 13, 16, 1, SN);
    x.restore();
  }
  x.globalCompositeOperation = 'lighter';
  for (const b of items) {
    const big = b.k !== 'treat' && b.k !== 'ball';
    x.globalAlpha = big ? 0.5 : 0.28;
    const r = big ? 28 : 16;
    x.drawImage(glow, (b.x + 4 - r / 2) | 0, (G + b.y + 3 - r / 2) | 0, r, r);
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  // lamps in view: lighting of sprites (LXc), shadows, god rays, snow and the WebGL lamps
  const LX = (LXc = lampXs(off));
  for (const p of prints) {
    const sx = hp(p.wx - off);
    if (sx < -4 || sx > W) continue;
    x.globalAlpha = 0.55;
    rect(sx, G + 0.5 + p.r * 0.5, 1.5, 0.5, '#5a6494');
    rect(sx + 0.25, G + 0.5 + p.r * 0.5 - 0.5, 0.5, 0.5, '#7a84b4');
    x.globalAlpha = 1;
  }
  drawWalkers(off);
  drawDecos();
  drawGPig();
  for (const o of obs)
    if (!OB[o.k].fly && !o.flee) {
      const w = OB[o.k].mw + 8;
      x.drawImage(shadow, (o.x - 4) | 0, G - 2, w, 6);
      castShadow(o.x + w / 2 - 4, w, LX);
    }
  if (!demo && bestD >= 300 && st !== 'start') drawFlag(DX + 24 + bestD - dist);
  for (const b of items) drawItem(b);
  for (const o of obs) OB[o.k].draw(hp(o.x), hp(G + o.fy), o);
  for (const p of parts) {
    x.globalAlpha = Math.max(0, Math.min(1, p.life * 2.5));
    const z = p.life > 0.25 ? 1 : 0.5;
    rect(hp(p.x), hp(G + p.y), z, z, p.c);
  }
  x.globalAlpha = 1;
  const lift = -dog.h;
  const sw = Math.max(10, 28 - lift * 0.3);
  x.imageSmoothingEnabled = true;
  x.globalAlpha = Math.max(0.35, 1 - lift / 60);
  x.drawImage(shadow, DX + 13 - sw / 2, G - 2, sw, 7);
  x.globalAlpha = 1;
  if (lift < 6) castShadow(DX + 13, 22, LX);
  x.imageSmoothingEnabled = false;
  if (P_.zoom > 0) {
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++)
        rect(
          DX - 20 + k * 4,
          (G + dog.h - 13 + i + Math.sin(t * 14 + k) * 1.2) | 0,
          4,
          1,
          ZOOM_C[i],
        );
  }
  if (P_.mag > 0) {
    x.globalAlpha = 0.18 + 0.08 * Math.sin(t * 8);
    x.strokeStyle = '#ff9ab0';
    x.beginPath();
    x.arc(DX + 14, G + dog.h - 10, 30 + Math.sin(t * 6) * 3, 0, 7);
    x.stroke();
    x.globalAlpha = 1;
  }
  const s = dog.air ? 'air' : 'run';
  if (st === 'dying' || st === 'over')
    rudiRot(DX + 13 + dieX, G + dog.h - 10 + (3 * dieA) / Math.PI, dieA);
  else if ((st !== 'start' || demo) && !(P_.inv > 0 && ((t * 12) | 0) % 2))
    rudi(DX, hp(G + dog.h), s);
  if (P_.dbl > 0 && !dog.dbl) rect(DX + 8, (G + dog.h - 26) | 0, 3, 2, '#ffd25f');
  if (st === 'over')
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * 2.1,
        sx = (DX + 13 + dieX + Math.cos(a) * 8) | 0,
        sy = (G - 22 + Math.sin(a) * 2) | 0;
      rect(sx, sy, 1, 1, '#ffd27a');
      rect(sx - 1, sy, 3, 1, 'rgba(255,210,122,.5)');
    }
  reflect();
  godRays(LX);
  if (Z_fg()) tileFG(off);
  x.restore();
  const LY = (ZC[cz] && ZC[cz].lampY) || 0,
    nAct = Math.floor(snow.length * (0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.05)) + gust * 0.3));
  let fi = 0;
  for (const f of snow) {
    if (++fi > nAct) break;
    let lit = false;
    if (LY && f.y > LY && f.y < G)
      for (const lx of LX)
        if (Math.abs(f.x - lx) < 6 + (f.y - LY) * 0.32) {
          lit = true;
          break;
        }
    x.globalAlpha = lit ? 1 : f.z ? 0.9 : 0.6;
    rect(
      hp(f.x),
      hp(f.y),
      (f.z ? 1.5 : 0.5) + (lit ? 0.5 : 0),
      (f.z ? 1.5 : 0.5) + (lit ? 0.5 : 0),
      lit ? '#fff0c8' : '#f2f4ff',
    );
  }
  x.globalAlpha = 1;
  if (gust > 0.05) {
    x.globalAlpha = gust * 0.35;
    for (let i = 0; i < 14; i++) {
      const ly = ((i * 53 + t * 40) % H) | 0,
        lx = ((((i * 97 - t * (300 + gust * 500)) % (W + 60)) + W + 60) % (W + 60)) - 30;
      rect(hp(lx), ly, 10 + (i % 3) * 8, 0.5, '#e8ecff');
    }
    x.globalAlpha = 1;
  }
  x.imageSmoothingEnabled = true;
  x.globalAlpha = 0.35;
  for (const f of flakes) x.drawImage(bokeh, f.x | 0, f.y | 0, 16 * f.z, 16 * f.z);
  x.globalAlpha = 1;
  x.imageSmoothingEnabled = false;
  {
    const gz = GRADE[cz];
    x.globalCompositeOperation = 'soft-light';
    x.globalAlpha = 0.35 * (zt < 1 && prevZ !== null ? zt : 1);
    rect(0, 0, W, H, gz);
    if (zt < 1 && prevZ !== null) {
      x.globalAlpha = 0.35 * (1 - zt);
      rect(0, 0, W, H, GRADE[prevZ]);
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
  if (P_.zoom > 0 && !calm) {
    x.globalAlpha = 0.5;
    for (let i = 0; i < 10; i++) {
      const ly = ((i * 37 + t * 900) % H) | 0,
        lx = ((((i * 91 - t * 1400) % W) + W) % W) | 0;
      rect(lx, ly, 18 + (i % 3) * 10, 1, '#fff');
    }
    x.globalAlpha = 1;
  }
  di(vig, 0, 0);
  if (flash > 0) {
    x.globalAlpha = calm ? Math.min(0.12, flash * 0.3) : Math.min(0.5, flash);
    rect(0, 0, W, H, '#fff6e0');
    x.globalAlpha = 1;
  }
  x.font = '8px "Press Start 2P", monospace';
  for (const p of pops) {
    x.globalAlpha = Math.min(1, p.life * 3);
    const tw = x.measureText(p.txt).width,
      px = Math.max(2, Math.min(W - tw - 2, p.x)) | 0;
    x.fillStyle = '#0c0d26';
    x.fillText(p.txt, px + 1, (G + p.y + 1) | 0);
    x.fillStyle = p.life > 0.78 ? '#fff' : p.c;
    x.fillText(p.txt, px, (G + p.y) | 0);
  }
  x.globalAlpha = 1;
  if (GLP) GLP.render();
}
