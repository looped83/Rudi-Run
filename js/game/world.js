/*
 * Rudi Runs – street life: walkers and dogs, charm meter, decorations and speech bubbles.
 */
const WPAL = [
  '#5a2a3a',
  '#1f3a6a',
  '#e8e0c0',
  '#8a7a5a',
  '#c8c0a0',
  '#2a2a50',
  '#1c1b3e',
  '#e8b177',
  '#c98a5a',
  '#8a5a3a',
  '#d8343a',
  '#2f8f7a',
  '#ffd25f',
  '#5fd3ff',
  '#ff5fa2',
  '#a07fc0',
  '#f2f2f2',
  '#3a3d4e',
  '#6a4a3a',
  '#111111',
  '#c8c4bc',
  '#e8ecff',
  '#7a7c9a',
];
let walkers = [],
  gpig = null,
  wind = 8,
  gust = 0;
function mkWalkers() {
  walkers = [];
  const Z = ZC[zIdx % NZ],
    n = (Z && Z.walk) || 0;
  for (let i = 0; i < n; i++) {
    const r = (k) => (hsh(zIdx * 97 + i * 31 + k) % 1000) / 1000;
    walkers.push({
      x0: r(1) * (W + 80),
      v: (r(2) < 0.5 ? -1 : 1) * (8 + r(3) * 10),
      coat: ['#2a2a50', '#5a2a3a', '#2f5a46', '#3a3d4e', '#6a4a3a', '#1f3a6a'][(r(4) * 6) | 0],
      acc: ['#d8343a', '#ffd25f', '#5fd3ff', '#ff5fa2', '#f2f2f2'][(r(5) * 5) | 0],
      skin: r(6) < 0.5 ? '#e8b177' : '#c98a5a',
      hat: (r(7) * 4) | 0,
      bag: r(8) < 0.3,
      dog: r(9) < 0.25,
      umb: r(10) < 0.2,
      kid: r(11) < 0.15,
      jog: (zIdx % NZ === 2 || zIdx % NZ === 7) && r(12) < 0.5,
      ph: r(13) * 6,
      cv: null,
    });
  }
}
function walkerVec(g, w) {
  const ph = t * (w.jog ? 11 : 6.5) + w.ph,
    sc = w.kid ? 0.7 : 1,
    s = Math.sin(ph),
    c = Math.cos(ph),
    dir = w.v > 0 ? 1 : -1,
    bob = Math.abs(c) * 0.5 * (w.jog ? 1.6 : 1);
  g.scale(dir * sc, sc);
  const hip = -9.5 - bob;
  for (const k of [1, -1]) {
    const a = s * k * (w.jog ? 0.7 : 0.45),
      kn = Math.max(0, -s * k) * 0.6 + 0.1;
    const kx = Math.sin(a) * 4.4,
      ky = hip + Math.cos(a) * 4.4,
      fx = kx + Math.sin(a - kn) * 4.6,
      fy = Math.min(0, ky + Math.cos(a - kn) * 4.6);
    V.ln(g, [0, hip, kx, ky, fx, fy], 1.6, k > 0 ? '#1c1b3e' : '#2a2a50');
    V.ln(g, [fx - 0.4, fy, fx + 1.1, fy], 1, '#111111');
  }
  if (w.jog) V.rr(g, -2.4, hip - 7.6, 4.8, 8, 1.6, w.acc);
  else V.rr(g, -2.7, hip - 7.8, 5.4, 10 + (w.hat === 2 ? 1 : 0), 1.6, w.coat);
  V.ln(g, [-1, hip - 6.6, -1 - s * 1.8, hip - 2.2], 1.1, w.jog ? w.acc : w.coat);
  if (w.bag) {
    V.ln(g, [1.2, hip - 6.6, 1.6, hip - 3], 1, w.coat);
    V.rr(g, 0.6, hip - 3.4, 2.6, 3, 0.4, '#e8ecff');
  } else V.ln(g, [1.2, hip - 6.6, 1.2 + s * 1.8, hip - 2.2], 1.1, w.jog ? w.acc : w.coat);
  V.rr(g, -1.6, hip - 8.6, 3.2, 1.2, 0.5, w.acc);
  V.el(g, 0.3, hip - 10.4, 1.8, 1.9, w.skin);
  if (w.hat === 0) {
    V.el(g, 0.1, hip - 11.6, 1.9, 1.1, w.acc);
    V.el(g, -0.4, hip - 12.8, 0.7, 0.7, '#f2f2f2');
  } else if (w.hat === 1) V.el(g, 0, hip - 11.8, 1.8, 0.9, '#3a3d4e');
  else if (w.hat === 3) V.el(g, -0.4, hip - 11.2, 1.9, 1.4, '#6a4a3a');
  V.el(g, 1.2, hip - 10.6, 0.3, 0.3, '#111111');
  if (w.umb) {
    V.ln(g, [1.6, hip - 7, 1.6, hip - 15], 0.5, '#3a3d4e');
    g.fillStyle = w.acc;
    g.beginPath();
    g.ellipse(1.6, hip - 15, 5.2, 2.2, 0, Math.PI, 0);
    g.fill();
    V.el(g, 1.6, hip - 17, 4.4, 0.6, '#e8ecff');
  }
}
function dogVec(g, w) {
  const ph = t * 12 + w.ph,
    s = Math.sin(ph),
    dir = w.v > 0 ? 1 : -1;
  g.scale(dir, 1);
  V.ln(g, [6, -3.4, 8, -2], 0.6, '#3a3d4e');
  V.el(g, 9, -3.2, 2.2, 1.4, '#e8e0c0');
  V.el(g, 11, -4.4, 1.2, 1.1, '#e8e0c0');
  V.el(g, 11.6, -5, 0.6, 0.8, '#8a7a5a');
  for (const [hx, k] of [
    [8, 1],
    [10, -1],
  ])
    V.ln(g, [hx, -2.4, hx + s * k * 0.8, 0], 0.8, '#c8c0a0');
  V.ln(g, [7, -3.6, 6.2, -5 + Math.sin(ph * 2) * 0.4], 0.6, '#e8e0c0');
}
function drawWalkers(off) {
  const span = W + 80;
  for (const w of walkers) {
    const sx = hp(((((w.x0 + t * w.v - off * 0.6) % span) + span) % span) - 40);
    if (sx < -20 || sx > W + 20) continue;
    if (!w.cv) {
      w.cv = document.createElement('canvas');
      w.cv.width = 64;
      w.cv.height = 64;
      w.cv.lw = 32;
      w.cv.lh = 32;
      w.cv.ax = 16;
      w.cv.ay = 29;
      w.pt = -1;
    }
    // background figures: their pose is pixelated anew at most 30 times a second
    if (Math.abs(t - w.pt) >= 1 / 30) {
      w.pt = t;
      pixLive(
        w.cv,
        (g) => {
          walkerVec(g, w);
          if (w.dog) {
            g.setTransform(2, 0, 0, 2, 0, 0);
            g.translate(16, 29);
            dogVec(g, w);
          }
        },
        WPAL,
        {},
      );
    }
    litDraw(w.cv, sx, G - 3, 1);
    const sl = (t + w.ph * 3) % 9;
    if (sl < 2.4 && hsh((((t + w.ph * 3) / 9) | 0) * 13 + ((w.ph * 100) | 0)) % 3 === 0) {
      bubble(
        sx,
        G - 30,
        SAY[hsh((((t + w.ph * 3) / 9) | 0) + ((w.ph * 77) | 0)) % SAY.length],
        Math.min(1, sl * 4, (2.4 - sl) * 4),
      );
    }
  }
}
let friendT = 0;
function updCharm(dt) {
  snowAcc = Math.min(1, snowAcc + dt * (0.012 + gust * 0.05));
  if (snowAcc >= 1 && shakeR <= 0) {
    shakeR = 0.6;
  }
  if (shakeR > 0) {
    shakeR -= dt;
    if (snowAcc > 0) {
      for (let i = 0; i < 3; i++)
        parts.push({
          x: DX + 6 + rnd() * 14,
          y: dog.h - 12 - rnd() * 4,
          vx: spd * 0.5 + (rnd() - 0.5) * 80,
          vy: -30 - rnd() * 40,
          life: 0.5,
          c: '#f4f6ff',
        });
      snowAcc = Math.max(0, snowAcc - dt * 3);
    }
  }
  if (thought) {
    thought.t -= dt;
    if (thought.t <= 0) thought = null;
  } else if ((thinkT -= dt) < 0) {
    thinkT = 12 + rnd() * 10;
    thought = { t: 2.2, k: ['treat', 'ball', 'herz', 'socke', 'mag'][(rnd() * 5) | 0] };
  }
  friendT = Math.max(0, friendT - dt);
  const span = W + 80;
  for (const w of walkers) {
    if (!w.dog) continue;
    const sx = ((((w.x0 + t * w.v - (dist + dOff) * 0.6) % span) + span) % span) - 40;
    if (Math.abs(sx - (DX + 14)) < 22) {
      if (friendT <= 0) {
        pops.push({ x: DX + 8, y: dog.h - 30, txt: '♥', life: 0.9, c: '#ff6a8a' });
        sfx('near');
      }
      friendT = 1.2;
    }
  }
}
function updWorld(dt) {
  gust = Math.pow(Math.max(0, Math.sin(t * 0.21 + 1)), 8);
  wind = 8 + gust * 90 + Math.sin(t * 0.13) * 6;
  if (!gpig && rnd() < dt * 0.05 && zIdx % NZ !== 2 && zIdx % NZ !== 7)
    gpig = { x: W + 30, n: 3 + ((rnd() * 3) | 0), fly: 0, ph: rnd() * 6 };
  if (gpig) {
    gpig.x -= spd * dt;
    if (!gpig.fly && gpig.x < DX + 70) gpig.fly = 0.001;
    if (gpig.fly) gpig.fly += dt;
    if (gpig.x < -60 || gpig.fly > 2.5) gpig = null;
  }
}
let decos = [],
  nextDeco = 600,
  fox = null;
function updDecos(dt) {
  if (dist > nextDeco) {
    nextDeco = dist + 500 + rnd() * 900;
    decos.push({
      x: W + 20,
      k: 'snowman',
      c: ['#d8343a', '#2f8f7a', '#5fd3ff', '#ffd25f'][(rnd() * 4) | 0],
    });
  }
  for (const d of decos) d.x -= spd * dt;
  prune(decos, (d) => d.x > -30);
  if (!fox && [1, 2, 7].includes(zIdx % NZ) && rnd() < dt * 0.04)
    fox = { x: W + 20, v: 30 + rnd() * 20 };
  if (fox) {
    fox.x -= (spd * 0.6 + fox.v) * dt;
    if (fox.x < -30) fox = null;
  }
}
function drawDecos() {
  for (const d of decos) {
    const X = hp(d.x),
      Y = G - 1.5;
    x.globalAlpha = 0.95;
    spr(X, Y, [
      [1, -6, 8, 6, '#eef2ff'],
      [2, -10.5, 6, 5, '#eef2ff'],
      [3, -14, 4, 4, '#eef2ff'],
    ]);
    rect(X + 4, Y - 12.5, 0.5, 0.5, '#111');
    rect(X + 5.5, Y - 12.5, 0.5, 0.5, '#111');
    rect(X + 6.5, Y - 11.5, 2, 0.5, '#f07f1d');
    rect(X + 6.5, Y - 11, 1, 0.5, '#d86010');
    rect(X + 2.5, Y - 10, 5, 1, d.c);
    rect(X + 6, Y - 10, 1, 3, d.c);
    rect(X + 3, Y - 15, 4, 1.5, '#14163a');
    rect(X + 2.5, Y - 14, 5, 0.5, '#14163a');
    rect(X + 4.5, Y - 8.5, 0.5, 0.5, '#111');
    rect(X + 4.5, Y - 7, 0.5, 0.5, '#111');
    rect(X + 4.5, Y - 4.5, 0.5, 0.5, '#111');
    rect(X - 1, Y - 9, 2, 0.5, '#5a3a2a');
    rect(X + 9, Y - 9.5, 2, 0.5, '#5a3a2a');
    rect(X + 10.5, Y - 10.5, 0.5, 1, '#5a3a2a');
    x.globalAlpha = 1;
  }
  if (fox) {
    const X = hp(fox.x),
      Y = G - 4,
      f = ((t * 10) | 0) % 2;
    x.globalAlpha = 0.85;
    spr(X, Y, [
      [1, -4, 6, 2.5, '#d86a2a'],
      [-1.5, -5, 3, 2.5, '#d86a2a'],
      [6.5, -4.5, 4, 1.5, '#d86a2a'],
    ]);
    rect(X - 2.5, Y - 4, 1, 0.5, '#111');
    rect(X - 1, Y - 6, 0.5, 1, '#d86a2a');
    rect(X + 0.5, Y - 6, 0.5, 1, '#d86a2a');
    rect(X + 9.5, Y - 4.5, 1, 1.5, '#f4f0e8');
    rect(X - 1, Y - 3, 1.5, 0.5, '#f4f0e8');
    rect(X + 1.5 + (f ? 0.5 : 0), Y - 1.5, 0.5, 1.5, '#3a2010');
    rect(X + 5.5 - (f ? 0.5 : 0), Y - 1.5, 0.5, 1.5, '#3a2010');
    x.globalAlpha = 1;
  }
}
function drawGPig() {
  if (!gpig) return;
  for (let i = 0; i < gpig.n; i++) {
    const px = hp(gpig.x + i * 7 + (i % 2) * 2),
      f = gpig.fly;
    if (!f) {
      const peck = Math.sin(t * 5 + i * 1.7 + gpig.ph) > 0.3;
      rect(px, G - 3.5, 4, 2, '#8b8fa3');
      rect(px + 3.5, G - 4, 0.5, 2, '#6b6f85');
      rect(px - 1, peck ? G - 2.5 : G - 4.5, 1.5, 1.5, '#9aa0b6');
      rect(px - 1.5, peck ? G - 1.5 : G - 3.5, 0.5, 0.5, '#e8b177');
      rect(px + 0.5, G - 1.5, 0.5, 1, '#d88a8a');
      rect(px + 2, G - 1.5, 0.5, 1, '#d88a8a');
      rect(px, G - 3, 1, 0.5, '#6fa58f');
    } else {
      const fx = px + f * f * 40 * (1 + i * 0.2),
        fy = G - 4 - f * 30 * (1 + i * 0.15),
        w = ((t * 20 + i) | 0) % 2;
      x.globalAlpha = Math.max(0, 1 - f / 2.2);
      rect(fx, fy, 4, 1.5, '#8b8fa3');
      rect(fx + 1, w ? fy - 1.5 : fy + 1, 2.5, 1.5, '#6b6f85');
      rect(fx - 1, fy - 0.5, 1.5, 1.5, '#9aa0b6');
      x.globalAlpha = 1;
    }
  }
}
function bubble(cx, by, txt, alpha, dark) {
  const tw = txtW(txt, 0.5),
    w = tw + 3,
    h = 4.5,
    x0 = hp(Math.max(1, Math.min(W - w - 1, cx - w / 2)));
  x.globalAlpha = alpha;
  x.fillStyle = dark ? '#14163a' : '#f6f4ee';
  x.fillRect(x0, by - h, w, h);
  x.fillRect(x0 + 0.5, by - h - 0.5, w - 1, 0.5);
  x.fillRect(x0 + 0.5, by, w - 1, 0.5);
  x.fillRect(hp(cx) - 0.5, by + 0.5, 1.5, 0.5);
  x.fillRect(hp(cx), by + 1, 0.5, 0.5);
  pxText(x, txt, x0 + 1.5, by - h + 1, dark ? '#ffd27a' : '#14163a', 0.5);
  x.globalAlpha = 1;
}
const SAY = [
  'NA, WAT RENNSTE?',
  'ICKE?',
  'IS JA JUT!',
  'WA?',
  'SÜSSER HUND!',
  'KIEK MA!',
  'JOTT, SCHNEE!',
  'ALLET JUT?',
  'HOPP, RUDI!',
  'DIT IS RUDI!',
  'NA DU?',
  'SCHNIEKE!',
];
