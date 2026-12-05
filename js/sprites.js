/*
 * Rudi-Run – sprites: Rudi's vector rig rendered to crisp pixel art, outfits, obstacles
 * and the animated passers-by.
 */
/* ---------- Rudi ---------- */
let squashT = 0,
  chompT = 0;
/* ---------- HD sprite pipeline: vector rig -> crisp 2x pixel art ---------- */
const V = {
  el(g, x0, y0, rx, ry, c, r) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x0, y0, Math.max(0.1, rx), Math.max(0.1, ry), r || 0, 0, 7);
    g.fill();
  },
  rr(g, x0, y0, w, h, r, c) {
    g.fillStyle = c;
    g.beginPath();
    if (g.roundRect) g.roundRect(x0, y0, w, h, r);
    else g.rect(x0, y0, w, h);
    g.fill();
  },
  ln(g, p, w, c) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  },
  po(g, p, c) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fill();
  },
  qc(g, a, b, cx, cy, c2, d, w, c) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo(cx, cy, c2, d);
    g.stroke();
  },
  ci(g, x0, y0, r, w, c) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(x0, y0, r, 0, 7);
    g.stroke();
  },
};
const h2 = (a, b) => {
  let n = Math.imul((a * 374761393 + b * 668265263) | 0, 1274126177);
  n ^= n >>> 13;
  return ((n >>> 0) % 1000) / 1000;
};
const HDC = new Map();
function pixelize(w, h, ax, ay, pal, fn, opt) {
  const W2 = w * 2,
    H2 = h * 2,
    c = document.createElement('canvas');
  c.width = W2;
  c.height = H2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(ax, ay);
  fn(g);
  const id = g.getImageData(0, 0, W2, H2),
    d = id.data,
    n = W2 * H2,
    op = new Uint8Array(n),
    ix = new Int16Array(n),
    out = new Uint8ClampedArray(d.length);
  const P = pal.map((c) => [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16),
  ]);
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 120) continue;
    op[i] = 1;
    const r = d[i * 4],
      gg = d[i * 4 + 1],
      b = d[i * 4 + 2];
    let bd = 1e9,
      bi = 0;
    for (let k = 0; k < P.length; k++) {
      const p = P[k],
        dd = (p[0] - r) * (p[0] - r) + (p[1] - gg) * (p[1] - gg) + (p[2] - b) * (p[2] - b);
      if (dd < bd) {
        bd = dd;
        bi = k;
      }
    }
    ix[i] = bi;
  }
  const fur = opt.fur || [],
    flat = opt.flat || [],
    ol = opt.ol || [36, 21, 16],
    sd = opt.seed || 1;
  for (let y = 0; y < H2; y++)
    for (let x0 = 0; x0 < W2; x0++) {
      const i = y * W2 + x0,
        o = i * 4;
      if (op[i]) {
        let [r, gg, b] = P[ix[i]],
          f = 0;
        const k = ix[i];
        if (!flat.includes(k)) {
          if (y === 0 || !op[i - W2]) f = 0.3;
          else if (y > 1 && !op[i - 2 * W2] && ix[i - W2] === k) f = 0.12;
          else if (y === H2 - 1 || !op[i + W2]) f = -0.32;
          else if (x0 === W2 - 1 || !op[i + 1]) f = -0.16;
          else if (x0 > 0 && !op[i - 1]) f = 0.08;
        }
        if (fur.includes(k)) {
          const q = h2(x0 + sd, y);
          if (q < 0.12) f -= 0.18;
          else if (q > 0.94) f += 0.14;
        }
        if (f > 0) {
          r += (255 - r) * f;
          gg += (255 - gg) * f;
          b += (255 - b) * f;
        } else if (f < 0) {
          r *= 1 + f;
          gg *= 1 + f;
          b *= 1 + f;
        }
        out[o] = r;
        out[o + 1] = gg;
        out[o + 2] = b;
        out[o + 3] = 255;
      } else if (
        (x0 > 0 && op[i - 1]) ||
        (x0 < W2 - 1 && op[i + 1]) ||
        (y > 0 && op[i - W2]) ||
        (y < H2 - 1 && op[i + W2])
      ) {
        out[o] = ol[0];
        out[o + 1] = ol[1];
        out[o + 2] = ol[2];
        out[o + 3] = 255;
      } else if (
        (x0 > 0 && y > 0 && op[i - W2 - 1]) ||
        (x0 < W2 - 1 && y < H2 - 1 && op[i + W2 + 1]) ||
        (x0 > 0 && y < H2 - 1 && op[i + W2 - 1]) ||
        (x0 < W2 - 1 && y > 0 && op[i - W2 + 1])
      ) {
        out[o] = ol[0];
        out[o + 1] = ol[1];
        out[o + 2] = ol[2];
        out[o + 3] = 110;
      }
    }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W2, H2);
  g.putImageData(new ImageData(out, W2, H2), 0, 0);
  c.lw = w;
  c.lh = h;
  c.ax = ax;
  c.ay = ay;
  return c;
}
function hd(key, w, h, ax, ay, pal, fn, opt) {
  let c = HDC.get(key);
  if (!c) {
    c = pixelize(w, h, ax, ay, pal, fn, opt || {});
    HDC.set(key, c);
  }
  return c;
}
function drawHD(c, X, Y) {
  x.drawImage(c, X - c.ax, Y - c.ay, c.lw, c.lh);
}
function halo(c) {
  const w = c.width,
    h = c.height,
    o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const g = o.getContext('2d'),
    s = c.getContext('2d').getImageData(0, 0, w, h).data,
    id = g.createImageData(w, h),
    d = id.data;
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = y * w + x0;
      if (s[i * 4 + 3] > 100) continue;
      let n = 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1],
        [1, -1],
        [-1, 1],
      ]) {
        const xx = x0 + dx,
          yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h && s[(yy * w + xx) * 4 + 3] > 100) {
          n = 1;
          break;
        }
      }
      if (n) {
        d[i * 4] = 255;
        d[i * 4 + 1] = 244;
        d[i * 4 + 2] = 214;
        d[i * 4 + 3] = 255;
      }
    }
  g.putImageData(id, 0, 0);
  return o;
}
function drawOb(c, X, Y) {
  if (c._v === undefined) c._v = 1;
  if (!c.halo) c.halo = halo(c);
  x.globalAlpha = 0.75;
  x.drawImage(c.halo, X - c.ax, Y - c.ay, c.lw, c.lh);
  x.globalAlpha = 1;
  litDraw(c, X, Y);
}
/* per-pixel lighting with auto-generated normal maps */
const NMC = new WeakMap(),
  LIMG = {};
function normalsFor(c) {
  let e = NMC.get(c);
  if (e && e.v === c._v) return e;
  const w = c.width,
    h = c.height,
    d = c.getContext('2d').getImageData(0, 0, w, h).data,
    n = w * h;
  if (!e || e.w !== w || e.h !== h)
    e = {
      w,
      h,
      base: new Uint8ClampedArray(n * 4),
      nx: new Float32Array(n),
      ny: new Float32Array(n),
      nz: new Float32Array(n),
      m: new Uint8Array(n),
      a: new Float32Array(n),
      b: new Float32Array(n),
    };
  e.base.set(d);
  const a = e.a,
    b = e.b,
    m = e.m;
  for (let i = 0; i < n; i++) {
    const al = d[i * 4 + 3];
    const halo = al > 150 && al < 230 && d[i * 4] === 255 && d[i * 4 + 1] === 244;
    m[i] = al >= 230 ? 1 : halo ? 2 : 0;
    a[i] = m[i] === 1 ? 1 : 0;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++)
      for (let x0 = 0; x0 < w; x0++) {
        const i = y * w + x0;
        let s_ = 0,
          c_ = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x0 + dx;
            if (xx < 0 || xx >= w) continue;
            s_ += a[yy * w + xx];
            c_++;
          }
        }
        b[i] = s_ / c_;
      }
    a.set(b);
  }
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = y * w + x0;
      if (m[i] !== 1) continue;
      const hx = (x0 > 0 ? a[i - 1] : 0) - (x0 < w - 1 ? a[i + 1] : 0),
        hy = (y > 0 ? a[i - w] : 0) - (y < h - 1 ? a[i + w] : 0),
        q = h2(x0 * 7 + 3, y * 13 + 1) - 0.5,
        q2 = h2(x0 * 3 + 11, y * 5 + 7) - 0.5;
      let X_ = hx * 2.2 + q * 0.22,
        Y_ = hy * 2.2 + q2 * 0.22,
        Z_ = 1;
      const L = Math.hypot(X_, Y_, Z_);
      e.nx[i] = X_ / L;
      e.ny[i] = Y_ / L;
      e.nz[i] = Z_ / L;
    }
  e.v = c._v;
  NMC.set(c, e);
  return e;
}
const MOON = (() => {
  const v = [0.45, -0.55, 0.7],
    l = Math.hypot(...v);
  return v.map((q) => q / l);
})();
const AMBC = [
    [0.62, 0.5, 0.62],
    [0.48, 0.55, 0.78],
    [0.52, 0.56, 0.74],
    [0.66, 0.54, 0.48],
  ],
  MOONC = [
    [0.4, 0.42, 0.62],
    [0.45, 0.55, 0.85],
    [0.48, 0.55, 0.85],
    [0.38, 0.4, 0.6],
  ];
function litDraw(c, X, Y, far) {
  if (far || x !== main || !c.width || c.width > 200 || c.height > 200)
    return litTint(c, X, Y, far);
  const e = normalsFor(c),
    w = e.w,
    h = e.h,
    key = w + 'x' + h;
  let img = LIMG[key];
  if (!img) img = LIMG[key] = new ImageData(w, h);
  const o = img.data,
    bs = e.base;
  const left = X - c.ax,
    top = Y - c.ay,
    Z = ZC[zIdx % 4],
    ly0 = Z && Z.lampY ? Z.lampY : G - 40,
    cx = left + c.lw / 2;
  let best = null,
    bd = 1e9;
  for (const p of LXc) {
    const dd = cx - p;
    if (Math.abs(dd) < Math.abs(bd)) {
      bd = dd;
      best = p;
    }
  }
  const I = best === null ? 0 : Math.max(0, 1 - Math.abs(bd) / 110),
    lx = best === null ? 0 : (best - left) * 2,
    ly = (ly0 - top) * 2,
    lz = 70,
    am = AMBC[zIdx % 4],
    mc = MOONC[zIdx % 4],
    dk = 1 - night * 0.3;
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = y * w + x0,
        q = i * 4,
        mm = e.m[i];
      if (mm !== 1) {
        o[q] = bs[q];
        o[q + 1] = bs[q + 1];
        o[q + 2] = bs[q + 2];
        o[q + 3] = mm === 2 ? bs[q + 3] : bs[q + 3];
        continue;
      }
      const nx = e.nx[i],
        ny = e.ny[i],
        nz = e.nz[i],
        md = Math.max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2]);
      let lr = 0,
        lg = 0,
        lb = 0,
        sp = 0;
      if (I > 0) {
        let Lx = lx - x0,
          Ly = ly - y,
          Lz = lz;
        const dist = Math.hypot(Lx, Ly, Lz);
        Lx /= dist;
        Ly /= dist;
        Lz /= dist;
        const ld = Math.max(0, nx * Lx + ny * Ly + nz * Lz),
          att = I * Math.max(0, 1 - dist / 420);
        lr = ld * att * 1.05;
        lg = ld * att * 0.82;
        lb = ld * att * 0.5;
        const hz = Lz + 1,
          hl = Math.hypot(Lx, Ly, hz),
          sd = Math.max(0, (nx * Lx + ny * Ly + nz * hz) / hl);
        sp = Math.pow(sd, 14) * att * 70;
      }
      const fr = am[0] * dk + md * mc[0] + lr,
        fg = am[1] * dk + md * mc[1] + lg,
        fb = am[2] * dk + md * mc[2] + lb;
      o[q] = bs[q] * fr + sp;
      o[q + 1] = bs[q + 1] * fg + sp * 0.9;
      o[q + 2] = bs[q + 2] * fb + sp * 0.7;
      o[q + 3] = 255;
    }
  ltx.globalCompositeOperation = 'source-over';
  ltx.clearRect(0, 0, w, h);
  ltx.putImageData(img, 0, 0);
  x.drawImage(LT, 0, 0, w, h, left, top, c.lw, c.lh);
}
const LT = document.createElement('canvas');
LT.width = LT.height = 200;
const ltx = LT.getContext('2d');
const AMB = [
  [255, 110, 170, 0.12],
  [110, 150, 255, 0.16],
  [150, 170, 255, 0.14],
  [255, 170, 90, 0.16],
];
let night = 0,
  LXc = [];
function litTint(c, X, Y, far) {
  if (x !== main || !c.width) {
    drawHD(c, X, Y);
    return;
  }
  const w = c.width,
    h = c.height;
  if (w > 160 || h > 160) {
    drawHD(c, X, Y);
    return;
  }
  ltx.globalCompositeOperation = 'source-over';
  ltx.clearRect(0, 0, w, h);
  ltx.drawImage(c, 0, 0);
  ltx.globalCompositeOperation = 'source-atop';
  ltx.fillStyle = 'rgba(14,14,46,' + ((far ? 0.32 : 0.16) + 0.18 * night) + ')';
  ltx.fillRect(0, 0, w, h);
  const cx = X - c.ax + c.lw / 2;
  let best = null,
    bd = 1e9;
  for (const p of LXc) {
    const d = cx - p;
    if (Math.abs(d) < Math.abs(bd)) {
      bd = d;
      best = p;
    }
  }
  if (best !== null && Math.abs(bd) < 80) {
    const I = 1 - Math.abs(bd) / 80,
      fromL = bd > 0,
      gr = ltx.createLinearGradient(fromL ? 0 : w, 0, fromL ? w : 0, 0);
    gr.addColorStop(0, 'rgba(255,205,140,' + 0.55 * I + ')');
    gr.addColorStop(0.6, 'rgba(255,205,140,' + 0.12 * I + ')');
    gr.addColorStop(1, 'rgba(255,205,140,0)');
    ltx.fillStyle = gr;
    ltx.fillRect(0, 0, w, h);
    const gv = ltx.createLinearGradient(0, 0, 0, h);
    gv.addColorStop(0, 'rgba(255,220,160,' + 0.35 * I + ')');
    gv.addColorStop(0.5, 'rgba(255,220,160,0)');
    ltx.fillStyle = gv;
    ltx.fillRect(0, 0, w, h);
  }
  const a = AMB[zIdx % 4],
    ga = ltx.createLinearGradient(w, 0, w * 0.4, 0);
  ga.addColorStop(
    0,
    'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + a[3] * (1 + night * 0.6) + ')',
  );
  ga.addColorStop(1, 'rgba(0,0,0,0)');
  ltx.fillStyle = ga;
  ltx.fillRect(0, 0, w, h);
  ltx.globalCompositeOperation = 'source-over';
  x.drawImage(LT, 0, 0, w, h, X - c.ax, Y - c.ay, c.lw, c.lh);
}

/* ---------- Rudi rig ---------- */
const RC = {
  Q: '#a85e2e',
  P: '#e6a868',
  F: '#c97a3c',
  D: '#8c4a22',
  S: '#7a3e1c',
  L: '#e0a868',
  B: '#ecc48e',
  N: '#1a100c',
  E: '#120b06',
  W: '#ffffff',
  R: '#d8343a',
  G: '#ffd27a',
  M: '#3a0a0a',
  T: '#ff7a8a',
  K: '#7a1a20',
};
const RPAL = Object.values(RC);
function leg(g, hx, hy, a1, bend, L1, L2, w1, w2, c1, c2, cp) {
  if (hy > -1.8) hy = -1.8;
  const kx = hx + Math.sin(a1) * L1,
    ky = hy + Math.cos(a1) * L1,
    a2 = a1 - bend;
  let px = kx + Math.sin(a2) * L2,
    py = ky + Math.cos(a2) * L2;
  if (py > 0) py = 0;
  V.ln(g, [hx, hy, kx, ky], w1, c1);
  V.ln(g, [kx, ky, px, py], w2, c2);
  V.el(g, px + 0.6, py - 0.5, 1.35, 0.8, cp);
}
function rot(cx, cy, a, px, py) {
  return [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)];
}
function rudiHead(g, hx, hy, ha, earA, jaw, lid, tongue, beard) {
  g.save();
  g.translate(hx, hy);
  g.rotate(ha);
  V.rr(g, -3.6, -3.3, 7, 6.6, 2.9, RC.F);
  g.save();
  g.translate(-2.2, -3);
  g.rotate(earA);
  V.po(g, [-0.6, 0, 3.1, -0.6, 2.6, 2.7, 0.4, 2.1], RC.D);
  V.po(g, [0.2, 0.2, 2.4, -0.2, 2, 1.4], RC.S);
  g.restore();
  V.rr(g, 2.3, -0.7, 3.8, 3.2, 1.3, RC.F);
  V.rr(g, 2.4, -0.9, 3.4, 0.9, 0.45, RC.S);
  const j = jaw * 1.1;
  if (j > 0.15) {
    V.rr(g, 2.5, 1.3, 3.6, 0.4 + j, 0.4, RC.M);
  }
  if (tongue > 0.1) V.rr(g, 3.8, 1.7 + j * 0.5, 1.3, 0.6 + tongue * 1.7, 0.6, RC.T);
  g.save();
  g.translate(0, j);
  g.rotate(j * 0.08);
  V.rr(g, 1.9, 1.7, 4.3, 2.4, 1.1, RC.B);
  for (const sx of [2.5, 3.6, 4.7, 5.7]) V.ln(g, [sx, 3.8, sx - 0.3 + beard, 4.9], 0.55, RC.B);
  g.restore();
  V.rr(g, 5.4, -0.9, 1.6, 1.6, 0.55, RC.N);
  V.el(g, 5.9, -0.6, 0.35, 0.3, '#7a6a6a');
  if (lid > 0.5) V.rr(g, 0.9, -1.4, 1.8, 0.6, 0.2, RC.E);
  else {
    V.rr(g, 1, -2.2, 1.6, 1.6, 0.5, RC.E);
    V.rr(g, 1.8, -2.2, 0.6, 0.6, 0, RC.W);
    if (lid > 0.2) V.rr(g, 0.9, -2.4, 1.8, 0.8, 0.2, RC.F);
  }
  V.ln(g, [0.4, -2.6, 2.5, -3.3], 0.7, RC.B);
  V.ln(g, [2, -2.7, 2.8, -3.6], 0.5, RC.B);
  g.restore();
}
const FUR = [
  [-6, -2.2, 1],
  [-4.4, -2.8, 1],
  [-2.6, -2, 1],
  [-0.8, -2.9, 1],
  [1, -2.1, 1],
  [2.8, -2.7, 1],
  [4.6, -2, 1],
  [-5.2, -0.6, 0],
  [-3, 0.2, 1],
  [-1, -0.8, 0],
  [1.4, 0.4, 1],
  [3.4, -0.4, 0],
  [-6.4, 0.8, 1],
  [5.6, 0.4, 1],
  [-2, 1.6, 0],
  [0.6, 1.8, 0],
];
function rudiVec(g, P) {
  const F = RC,
    fx = P.flex || 0;
  const bx = 10,
    by = P.by,
    ba = P.ba,
    H = (px, py) => rot(bx, by, ba, px, py);
  const [fnx, fny] = H(6.7, 2.2),
    [ffx, ffy] = H(3.9, 2.7),
    [hnx, hny] = H(-3.3 - fx * 0.45, 2.1),
    [hfx, hfy] = H(-5.5 - fx * 0.45, 2.5);
  leg(g, fnx, fny, P.l[1][0], P.l[1][1], 3.3, 3.5, 2.2, 1.8, F.Q, F.Q, F.P);
  leg(g, hnx, hny, P.l[3][0], P.l[3][1], 3.4, 3.5, 2.8, 1.8, F.Q, F.Q, F.P);
  const [tx, ty] = H(-7.1 - fx * 0.5, -2.6),
    ta = P.tail,
    tu = P.tailUp;
  V.qc(
    g,
    tx,
    ty,
    tx - 1.6 + ta * 0.5,
    ty - 2.4 - tu * 0.4,
    tx - 2.4 + ta * 1.8,
    ty - 4.6 - tu,
    2.1,
    F.D,
  );
  V.el(g, tx - 2.4 + ta * 1.8, ty - 4.8 - tu, 0.95, 0.95, F.B);
  V.el(g, tx - 2.9 + ta * 1.9, ty - 5.3 - tu, 0.4, 0.6, F.B);
  g.save();
  g.translate(bx, by);
  g.rotate(ba);
  const body = () => {
    g.beginPath();
    g.ellipse(3.6, 0.3, 4.7, 3.9, 0, 0, 7);
    g.ellipse(-4.3 - fx * 0.4, -0.1, 4 - fx * 0.15, 3.3, 0, 0, 7);
    g.rect(-4.4 - fx * 0.4, -3.4 + Math.abs(fx) * 0.25, 8, 6.8 - Math.abs(fx) * 0.4);
  };
  body();
  g.fillStyle = F.F;
  g.fill();
  g.save();
  body();
  g.clip();
  g.fillStyle = F.S;
  g.fillRect(-9, -4, 18, 2.4 + fx * 0.2);
  g.fillStyle = F.L;
  g.fillRect(-6, 2 + fx * 0.1, 10.5, 1.8);
  for (const [a, b, k] of FUR) {
    g.fillStyle = k ? F.S : F.B;
    g.beginPath();
    g.ellipse(a, b, 0.36, 0.3, 0, 0, 7);
    g.fill();
  }
  if (P.coat) {
    g.fillStyle = F.R;
    g.fillRect(-5.8, -3.6, 10.6, 6.4);
    g.fillStyle = F.K;
    for (let i = -5.2; i < 5; i += 2.4) g.fillRect(i, -3.6, 0.7, 6.4);
    g.fillRect(-5.8, -1.2, 10.6, 0.7);
    g.fillStyle = F.G;
    g.fillRect(-5.8, 2.2, 10.6, 0.6);
  }
  g.restore();
  V.el(g, 6.4, 1, 2.1, 2.3, F.L);
  for (let i = 0; i < 5; i++)
    V.ln(g, [-4 + i * 2, 3.2, -4.2 + i * 2 - P.beard * 0.4, 4.1 + (i % 2) * 0.4], 0.5, F.F);
  g.restore();
  const [nx, ny] = H(6.6, -2.6);
  V.el(g, nx + 0.4, ny - 0.2, 3, 3.2, F.F, -0.6 + (P.ha || 0));
  V.el(g, nx + 1.1, ny + 1.6, 1.6, 2.4, F.L, -0.3);
  V.ln(g, [nx - 1, ny - 2.4, nx + 0.2, ny + 1.6], 1.2, F.R);
  V.el(g, nx + 0.5 + P.beard * 0.3, ny + 2.1, 0.6, 0.6, F.G);
  rudiHead(g, P.hx, P.hy, P.ha, P.ear, P.jaw, P.lid, P.tongue, P.beard);
  leg(g, ffx, ffy, P.l[0][0], P.l[0][1], 3.3, 3.6, 2.3, 1.9, F.F, F.L, F.B);
  leg(g, hfx, hfy, P.l[2][0], P.l[2][1], 3.4, 3.6, 3.1, 1.9, F.F, F.L, F.B);
}
function rudiSitVec(g, P) {
  const F = RC,
    b = P.br * 0.35;
  V.qc(
    g,
    3,
    -1.6,
    0,
    -0.6 + P.tail * 0.3,
    -2.2 + P.tail * 2.4,
    -2.2 - Math.abs(P.tail) * 0.6,
    1.9,
    F.D,
  );
  V.el(g, -2.2 + P.tail * 2.4, -2.3 - Math.abs(P.tail) * 0.6, 0.95, 0.95, F.B);
  V.ln(g, [11.2, -9, 11.4, -0.8], 1.6, F.D);
  V.el(g, 11.9, -0.5, 1.1, 0.7, F.S);
  V.el(g, 8.6, -8.6 + b, 4.3, 5.6 + b * 0.3, F.F, 0.35);
  g.save();
  g.beginPath();
  g.ellipse(8.6, -8.6 + b, 4.3, 5.6, 0.35, 0, 7);
  g.clip();
  g.fillStyle = F.S;
  g.fillRect(2, -15, 5.2, 12);
  for (const [a, c] of [
    [6, -11],
    [7.4, -8],
    [5.6, -6],
    [9.4, -12.4],
    [8, -5],
  ]) {
    g.fillStyle = F.B;
    g.beginPath();
    g.ellipse(a, c + b, 0.35, 0.3, 0, 0, 7);
    g.fill();
  }
  g.restore();
  V.el(g, 5.6, -3.6, 4.3, 3.4, F.F);
  V.el(g, 4.6, -4.6, 2.6, 1.6, F.S);
  V.el(g, 8.4, -0.6, 2, 0.8, F.L);
  V.el(g, 11.6, -9.6 + b, 2.1, 3.2 + b * 0.2, F.L);
  V.ln(g, [12.6, -8.5, 12.9, -0.8], 1.7, F.F);
  V.el(g, 13.5, -0.5, 1.2, 0.7, F.B);
  V.ln(g, [12.2, -15.4 + b, 13, -11.6 + b], 1.3, F.R);
  V.el(g, 13.2, -11.1 + b, 0.6, 0.6, F.G);
  rudiHead(g, P.hx, P.hy, P.ha, P.ear, P.jaw, P.lid, P.tongue, P.beard);
}

/* live animation state: continuous gait, spring ears/tail, blended transitions */
const RA = {
  by: -8.4,
  ba: 0,
  hx: 18.9,
  hy: -13.1,
  ha: 0,
  ear: -0.2,
  earV: 0,
  tail: 0,
  tailV: 0,
  tailUp: 0,
  flex: 0,
  beard: 0,
  jaw: 0,
  lid: 0,
  tongue: 0,
  l: [
    [0, 0.1],
    [0, 0.1],
    [0.3, 0.6],
    [0.3, 0.6],
  ],
  ph: 0,
  lastHy: -15.6,
  coat: 0,
};
/* gallop keyframes: [foreA,foreBend,hindA,hindBend,by,ba,flex,headDy] */
const GK = [
  [0.85, 0.25, -0.8, 0.35, -9.6, -0.03, 1, 0],
  [0.25, 0.1, -0.45, 0.7, -8.9, 0.05, 0.4, 0.35],
  [-0.45, 0.2, 0.1, 1, -8.8, 0.06, -0.5, 0.3],
  [-0.5, 0.9, 0.55, 0.9, -9.5, 0.02, -0.9, -0.1],
  [-0.05, 1, 0.45, 0.55, -9, -0.04, -0.5, 0.1],
  [0.55, 0.6, -0.3, 0.45, -9.3, -0.06, 0.4, 0],
];
function gk(p, i) {
  p = (((p % 1) + 1) % 1) * 6;
  const k = p | 0,
    u = p - k,
    a = GK[(k + 5) % 6][i],
    b = GK[k][i],
    c = GK[(k + 1) % 6][i],
    d = GK[(k + 2) % 6][i];
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}
function legC(p, hind) {
  p = ((p % 1) + 1) % 1;
  let a, b;
  if (p < 0.45) {
    const u = p / 0.45;
    a = 0.6 - 1.2 * u;
    b = hind ? 0.5 + 0.2 * u : 0.05 + 0.1 * u;
  } else {
    const u = (p - 0.45) / 0.55,
      e = u * u * (3 - 2 * u);
    a = -0.6 + 1.2 * e;
    b = (hind ? 0.55 : 0.1) + (hind ? 0.8 : 1.05) * Math.sin(Math.PI * u);
  }
  return [a + (hind ? 0.28 : 0), b];
}
const AIRK = [
  {
    ba: -0.15,
    hy: -14.6,
    ha: -0.14,
    ear: -0.6,
    tu: 1.8,
    l: [
      [-0.95, 0.2],
      [-0.75, 0.4],
      [1, 0.4],
      [0.85, 0.6],
    ],
  },
  {
    ba: 0,
    hy: -13.6,
    ha: 0,
    ear: -0.95,
    tu: 0.6,
    l: [
      [-0.1, 1.6],
      [0.1, 1.4],
      [0.2, 1.7],
      [0.4, 1.5],
    ],
  },
  {
    ba: 0.11,
    hy: -12.9,
    ha: 0.1,
    ear: -1.25,
    tu: -0.5,
    l: [
      [-0.75, 0.15],
      [-0.55, 0.3],
      [0.6, 0.5],
      [0.8, 0.4],
    ],
  },
];
function poseT(st) {
  const zoom = P_.zoom > 0;
  if (st === 'air') {
    const u = Math.max(0, Math.min(1, (dog.vy + 260) / 520)) * 2,
      i = Math.min(1, u | 0),
      k = u - i,
      A = AIRK[i],
      B = AIRK[i + 1],
      m = (a, b) => a + (b - a) * k;
    return {
      by: -8.8,
      ba: m(A.ba, B.ba),
      hx: 18.9,
      hy: m(A.hy, B.hy),
      ha: m(A.ha, B.ha),
      ear: m(A.ear, B.ear),
      tailUp: m(A.tu, B.tu),
      flex: m(0.8, -0.6),
      wag: 0,
      l: A.l.map((q, j) => [m(q[0], B.l[j][0]), m(q[1], B.l[j][1])]),
    };
  }
  if (st === 'duck') {
    const w = Math.sin(t * 20) * 0.15;
    return {
      by: -5.8 + w * 0.3,
      ba: 0.04,
      hx: 19.8,
      hy: -9.6 + w * 0.2,
      ha: 0.12,
      ear: 1,
      tailUp: -1.6,
      flex: -0.4,
      wag: 0.2,
      l: [
        [0.9, 1.9],
        [0.8, 1.8],
        [-0.6 + w, -1.2],
        [-0.5 - w, -1.3],
      ],
    };
  }
  const ph = RA.ph,
    s = Math.sin,
    T = Math.PI * 2,
    by = gk(ph, 4) + (squashT > 0 ? squashT * 10 : 0),
    fl = gk(ph, 6);
  return {
    by,
    ba: gk(ph, 5),
    hx: 18.9 + fl * 0.5,
    hy: by - 4.7 + gk(ph - 0.08, 7),
    ha: -gk(ph, 5) * 0.6,
    ear: zoom ? -0.6 : -0.25,
    tailUp: zoom ? -0.6 : 0,
    flex: fl,
    wag: (zoom ? 0.2 : friendT > 0 ? 0.75 : 0.35) * s(2 * T * ph * (friendT > 0 ? 2 : 1)),
    l: [
      [gk(ph, 0), gk(ph, 1)],
      [gk(ph - 0.35, 0), gk(ph - 0.35, 1)],
      [gk(ph, 2) + 0.05, gk(ph, 3)],
      [gk(ph - 0.35, 2) + 0.05, gk(ph - 0.35, 3)],
    ],
  };
}
let prints = [],
  lastHalf = 0;
function animRudi(dt, st) {
  if (dt <= 0) return;
  if (st === 'run') {
    const hh = Math.floor(RA.ph * 2);
    if (hh !== lastHalf) {
      lastHalf = hh;
      prints.push(
        { wx: dist + DX + (hh ? 16.5 : 5), r: hh ? 0 : 1 },
        { wx: dist + DX + (hh ? 14.5 : 3.5), r: hh ? 1 : 0 },
      );
      if (prints.length > 40) prints.splice(0, prints.length - 40);
    }
  }
  const T_ = poseT(st),
    k = 1 - Math.exp(-dt * (st === 'run' ? 45 : 16)),
    L = (a, b) => a + (b - a) * k;
  if (st === 'run') RA.ph = (RA.ph + (spd * dt) / (P_.zoom > 0 ? 52 : 62)) % 1;
  for (const p of ['by', 'ba', 'hx', 'hy', 'ha', 'tailUp', 'flex']) RA[p] = L(RA[p], T_[p]);
  for (let i = 0; i < 4; i++) {
    RA.l[i][0] = L(RA.l[i][0], T_.l[i][0]);
    RA.l[i][1] = L(RA.l[i][1], T_.l[i][1]);
  }
  const hv = (RA.hy - RA.lastHy) / dt;
  RA.lastHy = RA.hy;
  RA.earV += ((T_.ear + hv * 0.035 - RA.ear) * 170 - RA.earV * 8) * dt;
  RA.ear += RA.earV * dt;
  RA.ear = Math.max(-1.6, Math.min(1.3, RA.ear));
  RA.tailV += ((T_.wag - RA.tail) * 110 - RA.tailV * 5) * dt;
  RA.tail += RA.tailV * dt;
  RA.tail = Math.max(-0.9, Math.min(0.9, RA.tail));
  RA.beard += (Math.max(-0.7, Math.min(0.7, -hv * 0.02)) - RA.beard) * 12 * dt;
  RA.jaw = L(RA.jaw, barkFx > 0.1 || chompT > 0 ? 1 : 0);
  RA.lid = t % 3.2 < 0.14 && st !== 'air' ? 1 : L(RA.lid, 0);
  RA.tongue = L(
    RA.tongue,
    P_.zoom > 0 ? 1 : st === 'run' ? 0.55 + 0.45 * Math.sin(Math.PI * 2 * RA.ph) : 0,
  );
}
const RB = document.createElement('canvas');
RB.width = 72;
RB.height = 64;
RB.lw = 36;
RB.lh = 32;
RB.ax = 5;
RB.ay = 28;
const PXB = {};
function pixLive(c, fn, pal, opt) {
  c._v = (c._v || 0) + 1;
  const g = c.getContext('2d'),
    W2 = c.width,
    H2 = c.height;
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, c.lw, c.lh);
  g.translate(c.ax, c.ay);
  fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const id = g.getImageData(0, 0, W2, H2),
    d = id.data,
    n = W2 * H2,
    key = W2 + 'x' + H2;
  let B = PXB[key];
  if (!B)
    B = PXB[key] = {
      op: new Uint8Array(n),
      ix: new Uint8Array(n),
      out: new ImageData(W2, H2),
      lut: new Map(),
    };
  const op = B.op,
    ix = B.ix,
    od = B.out.data,
    lut = B.lut,
    P =
      pal.P ||
      (pal.P = pal.map((c) => [
        parseInt(c.slice(1, 3), 16),
        parseInt(c.slice(3, 5), 16),
        parseInt(c.slice(5, 7), 16),
      ]));
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 120) {
      op[i] = 0;
      continue;
    }
    op[i] = 1;
    const r = d[i * 4],
      gg = d[i * 4 + 1],
      b = d[i * 4 + 2],
      kk = (r << 16) | (gg << 8) | b;
    let bi = lut.get(kk);
    if (bi === undefined) {
      let bd = 1e9;
      bi = 0;
      for (let q = 0; q < P.length; q++) {
        const p = P[q],
          dd = (p[0] - r) * (p[0] - r) + (p[1] - gg) * (p[1] - gg) + (p[2] - b) * (p[2] - b);
        if (dd < bd) {
          bd = dd;
          bi = q;
        }
      }
      if (lut.size < 4096) lut.set(kk, bi);
    }
    ix[i] = bi;
  }
  const flat = opt.flat || [];
  od.fill(0);
  for (let y = 0; y < H2; y++)
    for (let x0 = 0; x0 < W2; x0++) {
      const i = y * W2 + x0,
        o = i * 4;
      if (op[i]) {
        let [r, gg, b] = P[ix[i]],
          f = 0;
        if (!flat.includes(ix[i])) {
          if (y === 0 || !op[i - W2]) f = 0.3;
          else if (y > 1 && !op[i - 2 * W2] && ix[i - W2] === ix[i]) f = 0.12;
          else if (y === H2 - 1 || !op[i + W2]) f = -0.32;
          else if (x0 === W2 - 1 || !op[i + 1]) f = -0.16;
          else if (x0 > 0 && !op[i - 1]) f = 0.08;
        }
        if (f > 0) {
          r += (255 - r) * f;
          gg += (255 - gg) * f;
          b += (255 - b) * f;
        } else if (f < 0) {
          r *= 1 + f;
          gg *= 1 + f;
          b *= 1 + f;
        }
        od[o] = r;
        od[o + 1] = gg;
        od[o + 2] = b;
        od[o + 3] = 255;
      } else if (
        (x0 > 0 && op[i - 1]) ||
        (x0 < W2 - 1 && op[i + 1]) ||
        (y > 0 && op[i - W2]) ||
        (y < H2 - 1 && op[i + W2])
      ) {
        od[o] = 36;
        od[o + 1] = 21;
        od[o + 2] = 16;
        od[o + 3] = 255;
      } else if (
        (x0 > 0 && y > 0 && op[i - W2 - 1]) ||
        (x0 < W2 - 1 && y < H2 - 1 && op[i + W2 + 1]) ||
        (x0 > 0 && y < H2 - 1 && op[i + W2 - 1]) ||
        (x0 < W2 - 1 && y > 0 && op[i - W2 + 1])
      ) {
        od[o] = 36;
        od[o + 1] = 21;
        od[o + 2] = 16;
        od[o + 3] = 110;
      }
    }
  if (opt.halo) {
    const al = B.al || (B.al = new Uint8Array(n));
    for (let i = 0; i < n; i++) al[i] = od[i * 4 + 3];
    for (let y = 0; y < H2; y++)
      for (let x0 = 0; x0 < W2; x0++) {
        const i = y * W2 + x0;
        if (al[i]) continue;
        if (
          (x0 > 0 && al[i - 1]) ||
          (x0 < W2 - 1 && al[i + 1]) ||
          (y > 0 && al[i - W2]) ||
          (y < H2 - 1 && al[i + W2])
        ) {
          const o = i * 4;
          od[o] = 255;
          od[o + 1] = 244;
          od[o + 2] = 214;
          od[o + 3] = 195;
        }
      }
  }
  g.putImageData(B.out, 0, 0);
}
function outfit(cx, cy) {
  const w = Math.round(Math.sin(t * 5)),
    hpx = (v) => Math.round(v * 2) / 2,
    e = RA.earV * 0.01;
  cx = hpx(cx);
  cy = hpx(cy);
  if (fit === 'muetze') {
    const tip = hpx(Math.max(-1, Math.min(1, -e * 3)));
    rect(cx - 3.5, cy - 4, 7, 1.5, '#f2f2f2');
    rect(cx - 3.5, cy - 4, 7, 0.5, '#fff');
    rect(cx - 3, cy - 6, 6, 2, '#d8343a');
    rect(cx - 3, cy - 6, 6, 0.5, '#f05a5a');
    rect(cx - 5, cy - 7 + w * 0.5 + tip, 3, 1.5, '#d8343a');
    rect(cx - 6.5, cy - 7.5 + w * 0.5 + tip, 2, 2, '#fff');
    rect(cx - 6.5, cy - 6 + tip, 2, 0.5, '#d8d8e8');
  } else if (fit === 'schal') {
    const f = Math.round(Math.sin(t * 9)) * 0.5;
    rect(cx - 3.5, cy + 3, 4.5, 2.5, '#2f8f7a');
    rect(cx - 2.5, cy + 3, 0.5, 2.5, '#e9e3d3');
    rect(cx - 0.5, cy + 3, 0.5, 2.5, '#e9e3d3');
    rect(cx - 9, cy + 4.5 + f, 6, 2, '#2f8f7a');
    rect(cx - 7.5, cy + 4.5 + f, 0.5, 2, '#e9e3d3');
    rect(cx - 5.5, cy + 4.5 + f, 0.5, 2, '#e9e3d3');
    rect(cx - 10, cy + 5 + f * 2, 1, 0.5, '#2f8f7a');
    rect(cx - 10, cy + 6 + f * 2, 1, 0.5, '#2f8f7a');
  } else if (fit === 'brille') {
    rect(cx + 0.5, cy - 2.5, 3, 2, '#111');
    rect(cx - 3, cy - 2, 3.5, 0.5, '#111');
    rect(cx + 1 + (((t * 2) | 0) % 3) * 0.5, cy - 2, 0.5, 0.5, '#5fd3ff');
    rect(cx + 0.5, cy - 0.5, 3, 0.5, '#333');
  } else if (fit === 'krone') {
    rect(cx - 2.5, cy - 4.5, 5.5, 1.5, '#ffd27a');
    for (const k of [-2.5, 0, 2.5]) rect(cx + k, cy - 6, 1, 1.5, '#ffd27a');
    rect(cx + 0.5, cy - 4, 1, 0.5, '#d8343a');
    rect(cx - 2.5, cy - 4.5, 5.5, 0.5, '#fff0b0');
    if (((t * 3) | 0) % 4 === 0) rect(cx + 3, cy - 7, 0.5, 0.5, '#fff');
  }
}
let snowAcc = 0,
  shakeR = 0,
  thought = null,
  thinkT = 8;
function rudi(px, g0, st) {
  if (st === 'sit') {
    const P = {
      hx: 14.6,
      hy: -17.4 + Math.sin(t * 2.4) * 0.3,
      ha: -0.18 + Math.sin(t * 0.7) * 0.05,
      ear: t % 4.3 < 0.3 ? -0.9 : -0.2 + Math.sin(t * 1.1) * 0.08,
      tail: Math.sin(t * 9),
      br: (Math.sin(t * 2.4) + 1) / 2,
      jaw: 0,
      lid: t % 3.2 < 0.14 ? 1 : 0,
      tongue: t % 5 < 2.2 ? 0.8 + 0.2 * Math.sin(t * 12) : 0,
      beard: Math.sin(t * 2.4) * 0.2,
    };
    pixLive(RB, (g) => rudiSitVec(g, P), RPAL, {});
    drawHD(RB, px, g0);
    if (fit !== 'none') outfit(px + P.hx + 0.2, g0 + P.hy);
    return;
  }
  RA.coat = P_.shield ? 1 : 0;
  const sh_ = shakeR > 0 ? (Math.sin(shakeR * 60) * 1.2 * shakeR) / 0.6 : 0;
  pixLive(RB, (g) => rudiVec(g, RA), RPAL, {});
  litDraw(RB, px + sh_, g0);
  if (fit !== 'none') outfit(px + sh_ + RA.hx + 0.2, g0 + RA.hy);
  if (snowAcc > 0.12 && x === main) {
    const n = Math.floor(snowAcc * 10),
      bx_ = px + sh_,
      by_ = g0 + RA.by - 3.6;
    for (let i = 0; i < n; i++) {
      const xx = hp(bx_ + 5 + i * 1.2),
        yy = hp(by_ - (i % 3 ? 0.5 : 0) + Math.sin(i * 1.3) * 0.3 - RA.ba * (i - 5));
      rect(xx, yy, 1.5, 0.5 + (i % 2) * 0.5, '#f4f6ff');
      if (i % 3 === 0) rect(xx, yy - 0.5, 0.5, 0.5, '#ffffff');
    }
    if (snowAcc > 0.5)
      rect(
        hp(bx_ + RA.hx - 2),
        hp(g0 + RA.hy - 3.6),
        3,
        0.5 + (snowAcc > 0.8 ? 0.5 : 0),
        '#f4f6ff',
      );
  }
  if (thought && x === main) {
    const a = Math.min(1, thought.t * 4, (2.2 - thought.t) * 4),
      cx = px + RA.hx + 4,
      cy = g0 + RA.hy - 10;
    x.globalAlpha = a;
    rect(hp(cx - 1), hp(cy + 5), 1, 1, '#f6f4ee');
    rect(hp(cx - 2.5), hp(cy + 7), 0.5, 0.5, '#f6f4ee');
    x.fillStyle = '#f6f4ee';
    x.beginPath();
    x.ellipse(cx + 3, cy, 6, 4, 0, 0, 7);
    x.fill();
    x.globalAlpha = 1;
    drawItem({ x: cx - 0.5, y: cy - G - 2, k: thought.k, think: 1 });
  }
}
function rudiSit(px, g0) {
  rudi(px, g0, 'sit');
}

const sb = document.createElement('canvas');
sb.width = 88;
sb.height = 88;
const sbx = sb.getContext('2d');
sbx.scale(2, 2);
function rudiRot(cx, cy, ang) {
  sbx.clearRect(0, 0, 44, 44);
  const m = x;
  x = sbx;
  rudi(9, 34, 'air', 0);
  x = m;
  x.save();
  x.translate(cx | 0, cy | 0);
  x.rotate(ang);
  x.drawImage(sb, -22, -24, 44, 44);
  x.restore();
}

/* ---------- HD obstacles ---------- */
const SNW = '#e8ecff',
  OK_ = '#24150c';
const PTONNE = ['#f07f1d', '#c25e0c', '#33343f', '#111111', '#8a8cab', '#ffffff', SNW];
const PPOLL = ['#2f5a46', '#c9ccd6', SNW, '#1d3a2e'];
const PSCOOT = ['#20222e', '#3a3d4e', '#3cc28a', '#111111', '#8a8cab', '#ffffff', SNW];
const PKISTE = ['#e8c02c', '#2f8f4a', '#1a3d22', '#8a6d10', '#5a3a1a', '#d8d4c4', '#4fb06a'];
const PBAKE = ['#1a1a1a', '#e9e3d3', '#d8343a', '#c99a1a', '#ffcc33'];
const PBANK = ['#6a4a3a', '#4a3020', '#2a2a3a', SNW];
const PGRILL = ['#20222e', '#3a3d4e', '#8a8cab', '#c98a5a'];
const PBAUM = ['#1f5a3c', '#2a6a48', '#8a4a22', '#ffd27a', SNW, '#5a2a12'];
const PBECH = ['#c84a4a', '#f2ede4', '#8a2a2a'];
const PTAUBE = [
  '#8b8fa3',
  '#9aa0b6',
  '#6fa58f',
  '#a07fc0',
  '#e8b177',
  '#e25b3b',
  '#6b6f85',
  '#4b4f63',
  '#d88a8a',
];
const PKRAHE = ['#1c1c28', '#2a2a3e', '#4a4a55', '#ffe066', '#3a3a50'];
const PENTE = [
  '#8a7a5a',
  '#6a5a42',
  '#7a4a3a',
  '#2f6b55',
  '#4fa080',
  '#ffffff',
  '#ffb02e',
  '#2a2a2a',
  '#ff8a2e',
  '#111111',
];
const PKATZE = ['#2b2b3a', '#3c3c50', '#ffe066', '#111111', '#ff7a8a', '#4a4a62'];
const PHASE = ['#9a8a7a', '#b8a898', '#7a6a5a', '#e8b0b0', '#ffffff', '#111111'];
const SKIN = '#e8b177';
function ik(hx, hy, fx, fy, a, b, front) {
  const dx = fx - hx,
    dy = fy - hy;
  let d = Math.hypot(dx, dy);
  d = Math.min(d, a + b - 0.01);
  const ang = Math.atan2(dy, dx),
    al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const k1 = [hx + Math.cos(ang - al) * a, hy + Math.sin(ang - al) * a],
    k2 = [hx + Math.cos(ang + al) * a, hy + Math.sin(ang + al) * a];
  return front ? (k1[0] < k2[0] ? k1 : k2) : k1[0] > k2[0] ? k1 : k2;
}
const SPR = {
  tonne: () =>
    hd(
      'tonne',
      17,
      22,
      3,
      19,
      PTONNE,
      (g) => {
        V.po(g, [0, -13, 11, -13, 10.4, -1, 0.6, -1], '#f07f1d');
        for (const r of [2.6, 5.5, 8.4]) V.ln(g, [r, -11.6, r, -2.4], 0.8, '#c25e0c');
        V.rr(g, 3.4, -7.4, 4.2, 1.4, 0.3, '#ffffff');
        V.rr(g, -1, -16.4, 13, 3.4, 1.1, '#33343f');
        V.rr(g, 4, -17.4, 3, 1.2, 0.4, '#33343f');
        V.rr(g, -1, -17.2, 13, 1.2, 0.6, SNW);
        for (const w of [1.6, 9.4]) {
          V.el(g, w, -0.9, 1.4, 1.4, '#111111');
          V.el(g, w, -0.9, 0.5, 0.5, '#8a8cab');
        }
      },
      { flat: [6] },
    ),
  poller: () =>
    hd(
      'poller',
      10,
      19,
      2.5,
      16.5,
      PPOLL,
      (g) => {
        V.rr(g, 0, -12, 5, 12, 1.4, '#2f5a46');
        V.el(g, 2.5, -12.4, 3.2, 1.5, '#2f5a46');
        V.rr(g, 0, -9.4, 5, 1.6, 0.2, '#c9ccd6');
        V.ln(g, [1.2, -11.2, 1.2, -1.4], 0.5, '#1d3a2e');
        V.el(g, 2.5, -13.4, 2.8, 0.8, SNW);
      },
      { flat: [2] },
    ),
  scooter: () =>
    hd(
      'scooter',
      24,
      25,
      3,
      22.5,
      PSCOOT,
      (g) => {
        V.rr(g, 0, -5.2, 17, 2.2, 0.8, '#20222e');
        V.rr(g, 1.2, -5.2, 11.6, 0.8, 0.3, '#3cc28a');
        V.ln(g, [15.2, -4.6, 14.6, -19.2], 1.6, '#3a3d4e');
        V.ln(g, [11.4, -19.8, 18.6, -19.8], 1.4, '#20222e');
        V.ln(g, [11.4, -19.8, 12.6, -19.8], 1.5, '#3cc28a');
        V.ln(g, [17.6, -19.8, 18.6, -19.8], 1.5, '#3cc28a');
        V.rr(g, 15.6, -16.6, 1.2, 1, 0.3, '#ffffff');
        V.ln(g, [6, -3, 5, -0.4], 0.6, '#8a8cab');
        for (const w of [1.8, 15]) {
          V.el(g, w, -1.8, 1.8, 1.8, '#111111');
          V.el(g, w, -1.8, 0.7, 0.7, '#8a8cab');
        }
        V.rr(g, 0, -5.8, 17, 0.8, 0.4, SNW);
      },
      { flat: [6] },
    ),
  kiste: () =>
    hd('kiste', 16, 22, 2, 20, PKISTE, (g) => {
      for (let i = 0; i < 4; i++) {
        V.rr(g, 1 + i * 3, -17.4, 2, 3.6, 0.6, '#5a3a1a');
        V.rr(g, 1.2 + i * 3, -17.6, 1.6, 0.8, 0.3, '#d8d4c4');
      }
      V.rr(g, 0, -14, 12, 7, 0.6, '#2f8f4a');
      V.rr(g, 0, -7, 12, 7, 0.6, '#e8c02c');
      V.rr(g, 3, -12.4, 6, 1.2, 0.5, '#1a3d22');
      V.rr(g, 3, -5.4, 6, 1.2, 0.5, '#8a6d10');
      V.rr(g, 0.6, -9.4, 10.8, 0.8, 0.2, '#4fb06a');
    }),
  bake: () =>
    hd('bake', 16, 28, 5, 26, PBAKE, (g) => {
      V.rr(g, -2, -2.2, 10, 2.2, 0.6, '#1a1a1a');
      g.save();
      g.beginPath();
      g.rect(0, -19, 6, 17);
      g.clip();
      g.fillStyle = '#e9e3d3';
      g.fillRect(0, -19, 6, 17);
      g.fillStyle = '#d8343a';
      for (let k = -4; k < 6; k++) {
        g.save();
        g.translate(3, -10.5 + k * 4);
        g.rotate(-0.5);
        g.fillRect(-5, -1, 10, 2);
        g.restore();
      }
      g.restore();
      V.rr(g, 1, -22.6, 4, 3.4, 1.2, '#c99a1a');
      V.rr(g, 1.8, -22, 2.4, 2, 0.8, '#ffcc33');
    }),
  bank: () =>
    hd(
      'bank',
      23,
      16,
      2.5,
      13.5,
      PBANK,
      (g) => {
        V.ln(g, [1.5, -10, 1.5, 0], 1, '#2a2a3a');
        V.ln(g, [16.5, -10, 16.5, 0], 1, '#2a2a3a');
        V.ln(g, [1.5, -5, 1, 0], 1, '#2a2a3a');
        for (const y of [-11.4, -9.2]) V.rr(g, 0, y, 18, 1.6, 0.4, '#6a4a3a');
        V.rr(g, 0, -6.6, 18, 2, 0.4, '#6a4a3a');
        V.rr(g, 0, -12.2, 18, 0.9, 0.4, SNW);
        V.rr(g, 0, -7.4, 18, 0.9, 0.4, SNW);
      },
      { flat: [3] },
    ),
  grill: () =>
    hd('grill', 16, 17, 2, 14, PGRILL, (g) => {
      V.ln(g, [2, -5, 1, 0], 0.8, '#3a3d4e');
      V.ln(g, [10, -5, 11, 0], 0.8, '#3a3d4e');
      V.ln(g, [6, -5, 6, 0], 0.8, '#3a3d4e');
      g.fillStyle = '#20222e';
      g.beginPath();
      g.ellipse(6, -9.4, 6, 4.4, 0, 0, Math.PI);
      g.fill();
      V.ln(g, [0, -9.6, 12, -9.6], 0.7, '#8a8cab');
      V.el(g, 4, -7.6, 1.4, 0.6, '#3a3d4e');
    }),
  baum: () =>
    hd(
      'baum',
      15,
      23,
      2,
      21,
      PBAUM,
      (g) => {
        V.rr(g, 2.8, -3.4, 5.4, 3.4, 0.6, '#8a4a22');
        V.rr(g, 2.6, -3.6, 5.8, 0.9, 0.3, '#5a2a12');
        for (const [y, w] of [
          [-5, 5.6],
          [-8.6, 4.4],
          [-12, 3.2],
          [-15, 2],
        ]) {
          V.po(g, [5.5 - w, y, 5.5 + w, y, 5.5, y - 5], '#1f5a3c');
          V.po(g, [5.5, y - 5, 5.5 + w, y, 5.5 + w * 0.3, y], '#2a6a48');
          V.ln(g, [5.5 - w + 0.4, y - 0.2, 5.5 - w * 0.4, y - 0.2], 0.6, SNW);
        }
        V.po(g, [5.5, -20.4, 6.3, -18.8, 4.7, -18.8], '#ffd27a');
        V.po(g, [5.5, -17.6, 6.3, -19.2, 4.7, -19.2], '#ffd27a');
      },
      { flat: [4] },
    ),
  becher: () =>
    hd('becher', 10, 17, 2, 14, PBECH, (g) => {
      for (let i = 0; i < 4; i++) {
        const y = -3 * (i + 1);
        V.rr(g, 0, y, 6, 3, 0.6, i % 2 ? '#f2ede4' : '#c84a4a');
        V.ci(g, 6.4, y + 1.5, 0.9, 0.6, i % 2 ? '#f2ede4' : '#c84a4a');
        V.rr(g, 0.8, y + 1, 4.4, 0.6, 0.2, i % 2 ? '#c84a4a' : '#f2ede4');
      }
    }),
  taube: (f) =>
    hd(
      'taube' + f,
      20,
      13,
      6,
      22,
      PTAUBE,
      (g) => {
        V.po(g, [7.4, -17.2, 11.6, -16.4, 11.4, -14.8, 7.4, -15.4], '#6b6f85');
        V.el(g, 4, -16, 4.6, 2.6, '#8b8fa3', -0.12);
        V.el(g, 4.6, -14.6, 3.4, 1.2, '#9aa0b6');
        V.el(g, -0.4, -17.8, 1.9, 1.8, '#9aa0b6');
        V.el(g, 0.9, -16.6, 1.4, 1.3, '#6fa58f');
        V.el(g, 1.4, -15.9, 0.8, 0.7, '#a07fc0');
        V.po(g, [-2.2, -18.2, -3.8, -17.6, -2.2, -17.2], '#e8b177');
        V.el(g, -1, -18.4, 0.55, 0.55, '#e25b3b');
        g.save();
        g.translate(2.6, -16.4);
        g.rotate([-1.1, -0.4, 0.55, -0.4][f]);
        V.el(g, 2.6, 0, 3.6, 1.5, '#6b6f85');
        V.ln(g, [1.4, -0.5, 4.6, -0.4], 0.45, '#4b4f63');
        V.ln(g, [1.6, 0.5, 5, 0.5], 0.45, '#4b4f63');
        g.restore();
        V.ln(g, [3.4, -13.6, 3.6, -12.6], 0.5, '#d88a8a');
        V.ln(g, [5, -13.6, 5.2, -12.6], 0.5, '#d88a8a');
      },
      { ol: [30, 30, 40] },
    ),
  krahe: (f) =>
    hd(
      'krahe' + f,
      20,
      13,
      6,
      15,
      PKRAHE,
      (g) => {
        V.po(g, [7.6, -8.8, 11.4, -9, 11.6, -6.6, 7.6, -7], '#1c1c28');
        V.el(g, 4, -7.6, 4.6, 2.2, '#1c1c28', -0.06);
        V.el(g, -0.4, -8.6, 1.9, 1.8, '#1c1c28');
        V.po(g, [-2, -9.2, -4.4, -8.4, -2, -7.8], '#4a4a55');
        V.el(g, -0.8, -9.2, 0.45, 0.45, '#ffe066');
        g.save();
        g.translate(2.6, -8);
        g.rotate([-1.2, -0.45, 0.6, -0.45][f]);
        V.el(g, 2.8, 0, 3.8, 1.4, '#2a2a3e');
        for (let k = 0; k < 3; k++)
          V.ln(g, [5.4 + k * 0.6, -0.3, 6.6 + k * 0.6, 0.6], 0.4, '#3a3a50');
        g.restore();
      },
      { ol: [60, 58, 86] },
    ),
  ente: (f) =>
    hd('ente' + f, 18, 15, 5, 12, PENTE, (g) => {
      const fl = f >= 4,
        w = f % 2,
        hb = (f >> 1) & 1;
      if (fl) {
        g.save();
        g.translate(4, -5);
        g.rotate(f % 2 ? -1 : 0.5);
        V.el(g, 1.5, 0, 3.4, 1.3, '#6a5a42');
        g.restore();
      }
      V.el(g, 4.6, -3.6 - w * 0.4, 4.3, 2.5, '#8a7a5a');
      V.el(g, 5.4, -4.6 - w * 0.4, 3, 1.3, '#6a5a42');
      V.el(g, 1.8, -3.3 - w * 0.4, 1.9, 1.9, '#7a4a3a');
      V.po(g, [8.2, -4.6, 10, -6, 9.4, -3.6], '#2a2a2a');
      const hx = 0.6 - hb * 0.8,
        hy = -6.6 - w * 0.4;
      V.el(g, hx, hy, 1.8, 1.7, '#2f6b55');
      V.el(g, hx - 0.4, hy - 0.6, 0.7, 0.5, '#4fa080');
      V.ln(g, [hx + 0.4, hy + 1.6, hx + 1.8, hy + 1.3], 0.6, '#ffffff');
      V.po(g, [hx - 1.5, hy - 0.2, hx - 3.5, hy + 0.4, hx - 1.5, hy + 0.8], '#ffb02e');
      V.el(g, hx - 0.6, hy - 0.4, 0.4, 0.4, '#111111');
      if (!fl) {
        V.ln(g, [3.4 - w, -1.2, 3 - w, 0], 0.6, '#ff8a2e');
        V.ln(g, [5.6 + w, -1.2, 6 + w, 0], 0.6, '#ff8a2e');
      }
    }),
  katze: (f, bl, run) =>
    hd('katze' + f + bl + run, 17, 16, 4, 14, PKATZE, (g) => {
      if (run) {
        const r = f % 2;
        V.qc(g, 8.6, -4.8, 11, -5.6, 12.4, -6.6, 1.1, '#2b2b3a');
        V.el(g, 4.8, -4.6, 4.6, 2.2, '#2b2b3a');
        V.el(g, 0, -6, 2.4, 2.1, '#2b2b3a');
        V.po(g, [-1.8, -7.4, -1.2, -9.2, -0.2, -7.8], '#2b2b3a');
        V.po(g, [0.4, -7.8, 1.2, -9.4, 1.8, -7.4], '#2b2b3a');
        V.ln(g, [2, -3, r ? -0.6 : 3, -0.2], 1, '#2b2b3a');
        V.ln(g, [7.6, -3, r ? 10 : 6.2, -0.2], 1, '#2b2b3a');
        V.el(g, -0.8, -6.4, 0.5, 0.4, '#ffe066');
        return;
      }
      const sw = [0, 0.6, 1, 0.6, 0, -0.6][f];
      V.qc(g, 7.2, -1.4, 10 + sw, -4, 8.6 + sw * 1.6, -9.6, 1.2, '#2b2b3a');
      V.el(g, 4.8, -3.4, 3.8, 3.4, '#2b2b3a');
      V.el(g, 2.8, -4.6, 2.3, 3.4, '#2b2b3a');
      V.el(g, 2.2, -8.4, 2.6, 2.3, '#2b2b3a');
      V.po(g, [0.2, -9.6, 0.4, -12, f === 3 ? 2 : 1.8, -10.4], '#2b2b3a');
      V.po(g, [2.6, -10.6, 3.8, -12.2, 4.4, -9.6], '#2b2b3a');
      V.po(g, [1, -10, 0.8, -11.2, 1.4, -10.4], '#ff7a8a');
      if (bl) {
        V.ln(g, [0.6, -8.6, 1.6, -8.6], 0.45, '#111111');
        V.ln(g, [2.6, -8.6, 3.6, -8.6], 0.45, '#111111');
      } else {
        V.el(g, 1.1, -8.6, 0.6, 0.6, '#ffe066');
        V.el(g, 3.1, -8.6, 0.6, 0.6, '#ffe066');
        V.ln(g, [1.1, -9, 1.1, -8.2], 0.3, '#111111');
        V.ln(g, [3.1, -9, 3.1, -8.2], 0.3, '#111111');
      }
      V.el(g, 2.1, -7.4, 0.4, 0.3, '#ff7a8a');
      V.el(g, 1.6, -0.6, 1.2, 0.7, '#3c3c50');
      V.el(g, 4.4, -0.6, 1.2, 0.7, '#3c3c50');
      V.ln(g, [5.4, -5, 7, -2.6], 0.5, '#4a4a62');
    }),
  kaninchen: (f) =>
    hd('hase' + f, 15, 16, 3, 13, PHASE, (g) => {
      const sq = [1, 0, -1][f];
      V.el(g, 4.4, -3.6 + sq * 0.5, 3.6 + sq * 0.6, 2.4 - sq * 0.5, '#9a8a7a');
      V.el(g, 4.6, -2.6 + sq * 0.5, 2.6, 1.2, '#b8a898');
      V.el(g, 8.2, -3.8 + sq * 0.5, 1, 1, '#ffffff');
      V.el(g, 1, -6 + sq, 1.9, 1.7, '#9a8a7a');
      const ea = sq > 0 ? 0.8 : sq < 0 ? -0.2 : 0.3;
      g.save();
      g.translate(1.2, -7.4 + sq);
      g.rotate(ea);
      V.el(g, 0.4, -2.2, 0.7, 2.2, '#9a8a7a');
      V.el(g, 0.4, -2, 0.3, 1.4, '#e8b0b0');
      g.restore();
      g.save();
      g.translate(2.2, -7.2 + sq);
      g.rotate(ea + 0.3);
      V.el(g, 0.4, -2.2, 0.7, 2.2, '#7a6a5a');
      g.restore();
      V.el(g, 0.4, -6.4 + sq, 0.45, 0.45, '#111111');
      V.el(g, -0.7, -5.6 + sq, 0.4, 0.3, '#e8b0b0');
      if (sq < 0) {
        V.ln(g, [6, -2, 8.4, -0.4], 0.9, '#9a8a7a');
        V.ln(g, [2.4, -2, 1, -0.2], 0.8, '#9a8a7a');
      } else {
        V.el(g, 6.4, -0.6, 1.6, 0.6, '#9a8a7a');
        V.el(g, 2.2, -0.6, 1, 0.6, '#9a8a7a');
      }
    }),
  rad: (f, c) =>
    hd(
      'rad' + f + c,
      26,
      29,
      4,
      25.5,
      [
        '#111111',
        '#2a2a2a',
        '#8a8cab',
        '#c9ccd6',
        SKIN,
        '#3a3d4e',
        '#2a2a50',
        c,
        '#fff6c0',
        '#ff4a3a',
        '#c84a4a',
      ],
      (g) => {
        const a = (f / 8) * Math.PI * 2;
        for (const w of [3.6, 14]) {
          V.ci(g, w, -4.2, 3.6, 1, '#111111');
          for (let k = 0; k < 3; k++) {
            const s = a * 0.7 + (k * Math.PI) / 3;
            V.ln(
              g,
              [
                w + Math.cos(s) * 3,
                -4.2 + Math.sin(s) * 3,
                w - Math.cos(s) * 3,
                -4.2 - Math.sin(s) * 3,
              ],
              0.35,
              '#8a8cab',
            );
          }
          V.el(g, w, -4.2, 0.6, 0.6, '#c9ccd6');
        }
        V.ln(g, [14, -4.2, 9, -4.8, 5.4, -10, 3.6, -4.2], 0.9, '#c84a4a');
        V.ln(g, [9, -4.8, 11.2, -10.6, 5.4, -10], 0.9, '#c84a4a');
        V.ln(g, [5.4, -10, 4.6, -11.8, 3.2, -12], 0.8, '#2a2a2a');
        V.ln(g, [10.4, -11.4, 12.4, -11.4], 1, '#2a2a2a');
        const hip = [11, -12.4],
          p1 = [9 + Math.cos(a) * 2, -4.8 + Math.sin(a) * 2],
          p2 = [9 - Math.cos(a) * 2, -4.8 - Math.sin(a) * 2],
          k2 = ik(hip[0], hip[1], p2[0], p2[1], 4.4, 4.6, 1),
          k1 = ik(hip[0], hip[1], p1[0], p1[1], 4.4, 4.6, 1);
        V.ln(g, [hip[0], hip[1], k2[0], k2[1], p2[0], p2[1]], 1.6, '#3a3d4e');
        V.ln(g, [p2[0] - 0.8, p2[1], p2[0] + 0.8, p2[1]], 0.8, '#111111');
        V.el(g, 9.2, -15.4, 2.4, 3.6, c, 0.55);
        V.ln(g, [8, -17, 5.6, -14, 4.6, -11.8], 1.1, c);
        V.el(g, 6.8, -19.6, 2, 2.1, SKIN);
        V.el(g, 7.2, -20.6, 2.4, 1.5, '#3a3d4e');
        V.el(g, 5.6, -19.4, 0.35, 0.35, '#111111');
        V.ln(g, [hip[0], hip[1], k1[0], k1[1], p1[0], p1[1]], 1.7, '#2a2a50');
        V.ln(g, [p1[0] - 0.8, p1[1], p1[0] + 0.8, p1[1]], 0.8, '#111111');
        V.el(g, 2.8, -9, 0.7, 0.6, '#fff6c0');
        V.el(g, 16.2, -8.6, 0.6, 0.5, '#ff4a3a');
      },
    ),
  skater: (f, c) =>
    hd(
      'sk' + f + c,
      20,
      28,
      5,
      24.5,
      ['#c84a4a', '#ffffff', c, '#2a2a50', '#c98a5a', '#ffd25f', '#ff5f5f', '#111111', '#8a2a2a'],
      (g) => {
        const ph = f / 8,
          kick = ph < 0.4,
          ka = Math.sin((ph / 0.4) * Math.PI),
          cr = kick ? 0.8 : 0;
        V.rr(g, -0.6, -2.8, 11.2, 1.1, 0.5, '#c84a4a');
        V.el(g, 1.2, -1.1, 0.8, 0.8, '#ffffff');
        V.el(g, 8.8, -1.1, 0.8, 0.8, '#ffffff');
        V.ln(g, [4.4, -10 + cr, 3.6, -6 + cr * 0.5, 3.4, -3], 1.7, '#2a2a50');
        if (kick)
          V.ln(
            g,
            [5.6, -10 + cr, 6.6 + ka * 2, -6, 7.6 + ka * 3, -1.2 + (1 - ka) * -1.4],
            1.7,
            '#2a2a50',
          );
        else V.ln(g, [5.6, -10, 6.2, -6, 6.6, -3], 1.7, '#2a2a50');
        V.rr(g, 2.4, -17 + cr, 5.6, 7.6, 1.6, c);
        const sw = Math.sin(ph * Math.PI * 2) * 1.6;
        V.ln(g, [3, -15.6 + cr, 0, -13.8 + cr + sw], 1.1, c);
        V.ln(g, [7.4, -15.6 + cr, 10.4, -13.8 + cr - sw], 1.1, c);
        V.el(g, 5, -19.8 + cr, 2.1, 2.2, '#c98a5a');
        V.el(g, 5.2, -21 + cr, 2.3, 1.4, '#ffd25f');
        V.el(g, 5.8, -22.4 + cr, 0.8, 0.8, '#ff5f5f');
        V.el(g, 3.6, -19.8 + cr, 0.35, 0.35, '#111111');
      },
    ),
  tourist: (f, c) =>
    hd(
      'to' + f + c,
      28,
      34,
      15,
      31,
      ['#2a2a50', c, '#f2f2f2', SKIN, '#d8343a', '#111111', '#9ad0ff', '#8a8cab'],
      (g) => {
        const sw = Math.sin((f / 4) * Math.PI * 2) * 1.4,
          st_ = (f % 2) * 0.6;
        V.ln(g, [2, -8, 2, -0.6], 1.7, '#2a2a50');
        V.ln(g, [4.6, -8, 4.8, -0.6 + st_], 1.7, '#2a2a50');
        V.rr(g, -0.4, -16.4, 7.8, 9, 2, c);
        V.rr(g, 0.6, -16.6, 5.6, 1.4, 0.6, '#f2f2f2');
        V.el(g, 3.4, -19.2, 2.6, 2.7, SKIN);
        V.el(g, 3.4, -21, 2.8, 1.7, '#d8343a');
        V.el(g, 3.4, -23, 1, 1, '#f2f2f2');
        V.el(g, 1.8, -19.4, 0.4, 0.4, '#111111');
        V.ln(g, [1.8, -17.8, 3, -17.6], 0.45, '#d8343a');
        V.ln(g, [0.4, -15.4, -1.4, -17], 1.1, c);
        V.ln(g, [-1.4, -17, -10.4, -26 + sw], 0.5, '#8a8cab');
        V.rr(g, -12.2, -28 + sw, 2.6, 3.8, 0.5, '#111111');
        V.rr(g, -11.8, -27.4 + sw, 1.8, 2.6, 0.3, '#9ad0ff');
      },
    ),
};
const OB = {
  tonne: {
    box: [[0, -16, 11, 16]],
    draw(X, Y) {
      drawOb(SPR.tonne(), X, Y);
    },
  },
  poller: {
    box: [[0, -13, 5, 13]],
    draw(X, Y) {
      drawOb(SPR.poller(), X, Y);
    },
  },
  scooter: {
    box: [
      [0, -5, 17, 5],
      [13, -20, 4, 15],
    ],
    draw(X, Y) {
      drawOb(SPR.scooter(), X, Y);
    },
  },
  bake: {
    box: [[0, -22, 6, 22]],
    min: 300,
    draw(X, Y) {
      drawOb(SPR.bake(), X, Y);
      if (((t * 3) | 0) % 2) {
        rect(X + 2, Y - 21.5, 2, 1.5, '#fff6b0');
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.6;
        x.drawImage(glow, X - 9, Y - 33, 24, 24);
        x.globalAlpha = 1;
        x.globalCompositeOperation = 'source-over';
      }
    },
  },
  kiste: {
    box: [[0, -16, 12, 16]],
    draw(X, Y) {
      drawOb(SPR.kiste(), X, Y);
    },
  },
  taube: {
    box: [[-2, -19, 12, 6]],
    fly: 1,
    bark: 'fly',
    sp: 30,
    init(o) {
      o.ph = rnd() * 4;
    },
    draw(X, Y, o) {
      drawOb(SPR.taube(((t * 14 + o.ph) | 0) % 4), X, Y);
    },
  },
  katze: {
    box: [[0, -10, 9, 10]],
    bark: 'run',
    init(o) {
      o.ph = rnd() * 6;
    },
    draw(X, Y, o) {
      if (o.flee) return drawOb(SPR.katze(((t * 14) | 0) % 2, 0, 1), X, Y);
      const f = ((t * 3 + o.ph) | 0) % 6,
        bl = (t * 0.9 + o.ph) % 4 < 0.14 ? 1 : 0;
      drawOb(SPR.katze(f, bl, 0), X, Y);
    },
  },
  rad: {
    box: [[1, -20, 16, 20]],
    sp: 90,
    min: 500,
    init(o) {
      o.c = ['#d8343a', '#2f8f7a', '#5fd3ff', '#ffd25f'][(rnd() * 4) | 0];
    },
    draw(X, Y, o) {
      x.fillStyle = 'rgba(255,240,190,.13)';
      x.beginPath();
      x.moveTo(X + 2, Y - 9);
      x.lineTo(X - 30, Y - 14);
      x.lineTo(X - 30, Y - 2);
      x.fill();
      drawOb(SPR.rad(((t * 14) | 0) % 8, o.c), X, Y);
    },
  },
  ente: {
    box: [[0, -8, 8, 8]],
    bark: 'fly',
    sp: 12,
    draw(X, Y, o) {
      drawOb(
        SPR.ente(
          o.flee ? 4 + (((t * 16) | 0) % 2) : (((t * 6) | 0) % 2) + ((((t * 3) | 0) % 2) << 1),
        ),
        X,
        Y,
      );
    },
  },
  bank: {
    box: [[0, -11, 18, 11]],
    draw(X, Y) {
      drawOb(SPR.bank(), X, Y);
    },
  },
  drachen: {
    box: [[-1, -21, 10, 8]],
    fly: 1,
    init(o) {
      o.ph = rnd() * 6;
      o.c = ['#ff5f5f', '#5fd3ff', '#b6ff5f'][(rnd() * 3) | 0];
    },
    draw(X, Y, o) {
      const ky = Y - 21 + Math.sin(t * 4 + o.ph) * 1.5;
      x.strokeStyle = 'rgba(232,236,255,.35)';
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(X + 4, ky + 7);
      x.lineTo(X + 60, Y - 70);
      x.stroke();
      drawOb(
        hd('kite' + o.c, 14, 13, 2, 1, [o.c, '#ffd25f', '#14163a', '#ffffff'], (g) => {
          V.po(g, [5, 0, 10, 4, 5, 9, 0, 4], o.c);
          V.po(g, [5, 0, 10, 4, 5, 4], '#ffd25f');
          V.po(g, [5, 4, 5, 9, 0, 4], '#ffd25f');
          V.ln(g, [5, 0, 5, 9], 0.5, '#14163a');
          V.ln(g, [0, 4, 10, 4], 0.5, '#14163a');
        }),
        X - 1,
        ky,
      );
      for (let k = 0; k < 6; k++)
        rect(
          hp(X + 4.5 + k * 1.6),
          hp(ky + 9.5 + k * 1.2 + Math.sin(t * 8 + k)),
          1,
          1,
          k % 2 ? o.c : '#fff',
        );
    },
  },
  skater: {
    box: [[1, -20, 8, 20]],
    sp: 60,
    min: 500,
    init(o) {
      o.c = ['#a07fc0', '#2f8f7a', '#d8343a'][(rnd() * 3) | 0];
      o.ph = rnd();
    },
    draw(X, Y, o) {
      drawOb(SPR.skater((((t * 1.4 + o.ph) % 1) * 8) | 0, o.c), X, Y);
    },
  },
  kaninchen: {
    box: [[0, -10, 7, 10]],
    bark: 'run',
    init(o) {
      o.ph = rnd() * 6;
    },
    upd(o) {
      if (!o.flee) o.fy = -Math.abs(Math.sin(t * 6 + o.ph)) * 7;
    },
    draw(X, Y, o) {
      drawOb(SPR.kaninchen(o.fy > -1.5 ? 0 : o.fy < -5 ? 2 : 1), X, Y);
    },
  },
  grill: {
    box: [[0, -11, 12, 11]],
    upd(o, dt) {
      if ((o.sm = (o.sm || 0) - dt) < 0) {
        o.sm = 0.15;
        parts.push({
          x: o.x + 4 + rnd() * 4,
          y: -12,
          vx: spd * 0.5 + rnd() * 6,
          vy: -14 - rnd() * 8,
          life: 0.9,
          c: '#9a9cbc',
          g: -20,
        });
      }
    },
    draw(X, Y) {
      drawOb(SPR.grill(), X, Y);
      for (let i = 0; i < 10; i++)
        rect(
          X + 1 + i,
          Y - 10.5 - ((i + ((t * 8) | 0)) % 3 === 0 ? 0.5 : 0),
          0.5,
          0.5,
          ((t * 8 + i) | 0) % 2 ? '#ff6a2e' : '#ffb02e',
        );
      rect(X + 3, Y - 11, 3, 0.5, '#c98a5a');
    },
  },
  krahe: {
    box: [[-1, -10, 11, 6]],
    fly: 1,
    bark: 'fly',
    sp: 30,
    draw(X, Y) {
      drawOb(SPR.krahe(((t * 12) | 0) % 4), X, Y);
    },
  },
  tourist: {
    box: [[0, -22, 7, 22]],
    init(o) {
      o.c = ['#5fd3ff', '#ffd25f', '#b6ff5f', '#ff5fa2'][(rnd() * 4) | 0];
      o.ph = rnd() * 4;
    },
    draw(X, Y, o) {
      const f = (((t * 2 + o.ph) * 2) | 0) % 4;
      drawOb(SPR.tourist(f, o.c), X, Y);
      if ((t + o.ph) % 2.4 < 0.12) {
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.8;
        x.drawImage(glow, X - 26, Y - 42, 32, 32);
        x.globalAlpha = 1;
        x.globalCompositeOperation = 'source-over';
      }
    },
  },
  baum: {
    box: [[1, -16, 9, 16]],
    draw(X, Y) {
      drawOb(SPR.baum(), X, Y);
      const L = [
        [3.5, -6],
        [7, -7],
        [5, -9.5],
        [3.5, -11],
        [6.5, -12.5],
        [5, -15],
        [2, -6.5],
        [8.5, -5.5],
      ];
      L.forEach(([a, b], i) => {
        if ((((t * 4) | 0) + i) % 3)
          rect(X + a, Y + b, 0.5, 0.5, ['#ff5f5f', '#ffd25f', '#5fd3ff', '#ffffff'][i % 4]);
      });
    },
  },
  becher: {
    box: [[0, -12, 6, 12]],
    draw(X, Y) {
      drawOb(SPR.becher(), X, Y);
      x.globalAlpha = 0.45;
      for (let k = 0; k < 3; k++) {
        const a = (t * 0.8 + k / 3) % 1;
        rect(X + 1.5 + k + Math.sin(t * 3 + k) * 0.5, Y - 13 - a * 5, 0.5, 1, '#fff');
      }
      x.globalAlpha = 1;
    },
  },
};

for (const k in OB) OB[k].mw = Math.max(...OB[k].box.map((b) => b[0] + b[2]));
/* ---------- live-animated creatures (continuous, spring-driven) ---------- */
function live(o, w, h, ax, ay, pal, fn, opt) {
  if (!o.cv) {
    const c = document.createElement('canvas');
    c.width = w * 2;
    c.height = h * 2;
    c.lw = w;
    c.lh = h;
    c.ax = ax;
    c.ay = ay;
    o.cv = c;
  }
  pixLive(o.cv, fn, pal, Object.assign({ halo: 1 }, opt || {}));
  return o.cv;
}
function spring(o, k, target, stiff, damp, dt) {
  const v = k + 'V';
  o[v] = (o[v] || 0) + ((target - (o[k] || 0)) * stiff - (o[v] || 0) * damp) * dt;
  o[k] = (o[k] || 0) + o[v] * dt;
}
const LV = {
  taube(o, X, Y) {
    const ph = t * 15 + o.ph * 6,
      w = Math.sin(ph) * 1.05 - 0.2,
      bob = -Math.sin(ph) * 0.55,
      hb = Math.sin(ph * 0.5) * 0.35;
    litDraw(
      live(
        o,
        20,
        14,
        6,
        23,
        PTAUBE,
        (g) => {
          g.translate(0, bob);
          V.po(
            g,
            [
              7.4,
              -17.2,
              11.6,
              -16.6 + Math.sin(ph + 1) * 0.5,
              11.4,
              -14.8 + Math.sin(ph + 1) * 0.5,
              7.4,
              -15.4,
            ],
            '#6b6f85',
          );
          V.el(g, 4, -16, 4.6, 2.6, '#8b8fa3', -0.12 + Math.sin(ph) * 0.05);
          V.el(g, 4.6, -14.6, 3.4, 1.2, '#9aa0b6');
          V.el(g, -0.4 + hb, -17.8, 1.9, 1.8, '#9aa0b6');
          V.el(g, 0.9 + hb * 0.5, -16.6, 1.4, 1.3, '#6fa58f');
          V.el(g, 1.4, -15.9, 0.8, 0.7, '#a07fc0');
          V.po(g, [-2.2 + hb, -18.2, -3.8 + hb, -17.6, -2.2 + hb, -17.2], '#e8b177');
          V.el(g, -1 + hb, -18.4, 0.55, 0.55, '#e25b3b');
          g.save();
          g.translate(2.6, -16.4);
          g.rotate(w);
          V.el(g, 2.6, 0, 3.6, 1.5, '#6b6f85');
          V.ln(g, [1.4, -0.5, 4.6, -0.4], 0.45, '#4b4f63');
          V.ln(g, [1.6, 0.5, 5, 0.5], 0.45, '#4b4f63');
          g.restore();
          V.ln(g, [3.4, -13.6, 3.6, -12.6], 0.5, '#d88a8a');
          V.ln(g, [5, -13.6, 5.2, -12.6], 0.5, '#d88a8a');
        },
        { ol: [30, 30, 40] },
      ),
      X,
      Y,
    );
  },
  krahe(o, X, Y) {
    const gl = Math.sin(t * 1.3 + o.ph * 3) > 0.6,
      ph = t * 11 + o.ph * 5,
      w = gl ? -0.25 + Math.sin(ph * 0.3) * 0.1 : Math.sin(ph) * 1.1 - 0.15,
      bob = gl ? Math.sin(t * 3) * 0.4 : -Math.sin(ph) * 0.5;
    litDraw(
      live(
        o,
        20,
        14,
        6,
        16,
        PKRAHE,
        (g) => {
          g.translate(0, bob);
          V.po(g, [7.6, -8.8, 11.4, -9.2, 11.6, -6.6, 7.6, -7], '#1c1c28');
          V.el(g, 4, -7.6, 4.6, 2.2, '#1c1c28', -0.06);
          V.el(g, -0.4, -8.6, 1.9, 1.8, '#1c1c28');
          V.po(g, [-2, -9.2, -4.4, -8.4, -2, -7.8], '#4a4a55');
          V.el(g, -0.8, -9.2, 0.45, 0.45, '#ffe066');
          g.save();
          g.translate(2.6, -8);
          g.rotate(w);
          V.el(g, 2.8, 0, 3.8, 1.4, '#2a2a3e');
          for (let k = 0; k < 3; k++)
            V.ln(
              g,
              [5.4 + k * 0.6, -0.3, 6.6 + k * 0.6, 0.6 + Math.sin(ph + k) * 0.3],
              0.4,
              '#3a3a50',
            );
          g.restore();
        },
        { ol: [60, 58, 86] },
      ),
      X,
      Y,
    );
  },
  ente(o, X, Y) {
    const ph = t * 7 + o.ph * 4,
      roll = Math.sin(ph) * 0.13,
      step = Math.sin(ph),
      hb = Math.sin(ph * 2) * 0.6;
    litDraw(
      live(o, 18, 15, 5, 12, PENTE, (g) => {
        g.save();
        g.translate(4.6, 0);
        g.rotate(roll);
        g.translate(-4.6, 0);
        V.el(g, 4.6, -3.8, 4.3, 2.5, '#8a7a5a');
        V.el(g, 5.4, -4.8, 3, 1.3, '#6a5a42');
        V.el(g, 1.8, -3.5, 1.9, 1.9, '#7a4a3a');
        V.po(g, [8.2, -4.8, 10, -6.2 + Math.sin(ph * 2) * 0.4, 9.4, -3.8], '#2a2a2a');
        const hx = 0.4 - hb * 0.6,
          hy = -6.8;
        V.el(g, hx, hy, 1.8, 1.7, '#2f6b55');
        V.el(g, hx - 0.4, hy - 0.6, 0.7, 0.5, '#4fa080');
        V.ln(g, [hx + 0.4, hy + 1.6, hx + 1.8, hy + 1.3], 0.6, '#ffffff');
        V.po(g, [hx - 1.5, hy - 0.2, hx - 3.5, hy + 0.4, hx - 1.5, hy + 0.8], '#ffb02e');
        V.el(g, hx - 0.6, hy - 0.4, 0.4, 0.4, '#111111');
        g.restore();
        V.ln(g, [3.6, -1.3, 3.2 + step * 0.8, -0.2 + Math.max(0, -step) * -0.6], 0.6, '#ff8a2e');
        V.ln(g, [5.6, -1.3, 6 - step * 0.8, -0.2 + Math.max(0, step) * -0.6], 0.6, '#ff8a2e');
      }),
      X,
      Y,
    );
  },
  katze(o, X, Y) {
    if (o.flee) {
      const ph = t * 18,
        a = Math.sin(ph);
      return litDraw(
        live(o, 17, 16, 4, 14, PKATZE, (g) => {
          V.qc(g, 8.6, -4.8, 11, -5.6, 12.4, -6.6 + a, 1.1, '#2b2b3a');
          V.el(g, 4.8, -4.6 + a * 0.3, 4.6, 2.2, '#2b2b3a');
          V.el(g, 0, -6, 2.4, 2.1, '#2b2b3a');
          V.po(g, [-1.8, -7.4, -1.2, -9.2, -0.2, -7.8], '#2b2b3a');
          V.po(g, [0.4, -7.8, 1.2, -9.4, 1.8, -7.4], '#2b2b3a');
          V.ln(g, [2, -3, 2 - a * 2.6, -0.2], 1, '#2b2b3a');
          V.ln(g, [7.6, -3, 7.6 + a * 2.6, -0.2], 1, '#2b2b3a');
          V.el(g, -0.8, -6.4, 0.5, 0.4, '#ffe066');
        }),
        X,
        Y,
      );
    }
    const sw = o.tail || 0,
      br = Math.sin(t * 2.6 + o.ph) * 0.25,
      bl = (t * 0.9 + o.ph) % 4 < 0.14,
      tw = (t * 1.7 + o.ph) % 5 < 0.25,
      look = Math.sin(t * 0.6 + o.ph) * 0.12;
    litDraw(
      live(o, 18, 17, 4, 15, PKATZE, (g) => {
        V.qc(
          g,
          7.2,
          -1.4,
          10 + sw * 1.4,
          -4 + sw * 0.4,
          8.8 + sw * 2.2,
          -9.6 - Math.abs(sw) * 0.4,
          1.2,
          '#2b2b3a',
        );
        V.el(g, 4.8, -3.4, 3.8, 3.4 + br, '#2b2b3a');
        V.el(g, 2.8, -4.6, 2.3, 3.4 + br, '#2b2b3a');
        g.save();
        g.translate(2.2, -8.4 - br);
        g.rotate(look);
        V.el(g, 0, 0, 2.6, 2.3, '#2b2b3a');
        V.po(g, [-2, -1.2, -1.8, -3.6, tw ? -0.6 : -0.4, -2], '#2b2b3a');
        V.po(g, [0.4, -2.2, 1.6, -3.8, 2.2, -1.2], '#2b2b3a');
        V.po(g, [-1.2, -1.6, -1.4, -2.8, -0.8, -2], '#ff7a8a');
        if (bl) {
          V.ln(g, [-1.6, -0.2, -0.6, -0.2], 0.45, '#111111');
          V.ln(g, [0.4, -0.2, 1.4, -0.2], 0.45, '#111111');
        } else {
          V.el(g, -1.1, -0.2, 0.6, 0.6, '#ffe066');
          V.el(g, 0.9, -0.2, 0.6, 0.6, '#ffe066');
          V.ln(g, [-1.1, -0.6, -1.1, 0.2], 0.3, '#111111');
          V.ln(g, [0.9, -0.6, 0.9, 0.2], 0.3, '#111111');
        }
        V.el(g, -0.1, 1, 0.4, 0.3, '#ff7a8a');
        g.restore();
        V.el(g, 1.6, -0.6, 1.2, 0.7, '#3c3c50');
        V.el(g, 4.4, -0.6, 1.2, 0.7, '#3c3c50');
        V.ln(g, [5.4, -5, 7, -2.6], 0.5, '#4a4a62');
      }),
      X,
      Y,
    );
  },
  kaninchen(o, X, Y) {
    const sq = Math.max(-1, Math.min(1, o.sq || 0)),
      ea = o.ear || 0;
    litDraw(
      live(o, 15, 17, 3, 14, PHASE, (g) => {
        V.el(g, 4.4, -3.6 + sq * 0.6, 3.6 + sq * 0.7, 2.4 - sq * 0.6, '#9a8a7a');
        V.el(g, 4.6, -2.6 + sq * 0.6, 2.6, 1.2, '#b8a898');
        V.el(g, 8.2, -3.8 + sq * 0.6, 1, 1, '#ffffff');
        const hy = -6 + sq * 0.9;
        V.el(g, 1, hy, 1.9, 1.7, '#9a8a7a');
        g.save();
        g.translate(1.2, hy - 1.4);
        g.rotate(0.3 + ea);
        V.el(g, 0.4, -2.3, 0.75, 2.3, '#9a8a7a');
        V.el(g, 0.4, -2.1, 0.32, 1.5, '#e8b0b0');
        g.restore();
        g.save();
        g.translate(2.2, hy - 1.2);
        g.rotate(0.6 + ea * 1.2);
        V.el(g, 0.4, -2.2, 0.7, 2.2, '#7a6a5a');
        g.restore();
        V.el(g, 0.4, hy - 0.4, 0.45, 0.45, '#111111');
        V.el(g, -0.7, hy + 0.4, 0.4, 0.3, '#e8b0b0');
        const lg = Math.max(0, -sq);
        V.ln(g, [6, -2 + sq * 0.4, 6.6 + lg * 2, -0.2 + lg * 0.4], 0.9, '#9a8a7a');
        V.ln(g, [2.4, -2 + sq * 0.4, 1.6 - lg * 1.2, -0.2], 0.8, '#9a8a7a');
      }),
      X,
      Y,
    );
  },
  rad(o, X, Y) {
    const a = o.crank || 0,
      bob = Math.sin(a * 2) * 0.3,
      c = o.c;
    litDraw(
      live(o, 26, 29, 4, 25.5, o.pal, (g) => {
        for (const w of [3.6, 14]) {
          V.ci(g, w, -4.2, 3.6, 1, '#111111');
          for (let k = 0; k < 3; k++) {
            const s = -a * 1.6 + (k * Math.PI) / 3;
            V.ln(
              g,
              [
                w + Math.cos(s) * 3,
                -4.2 + Math.sin(s) * 3,
                w - Math.cos(s) * 3,
                -4.2 - Math.sin(s) * 3,
              ],
              0.35,
              '#8a8cab',
            );
          }
          V.el(g, w, -4.2, 0.6, 0.6, '#c9ccd6');
        }
        V.ln(g, [14, -4.2, 9, -4.8, 5.4, -10, 3.6, -4.2], 0.9, '#c84a4a');
        V.ln(g, [9, -4.8, 11.2, -10.6, 5.4, -10], 0.9, '#c84a4a');
        V.ln(g, [5.4, -10, 4.6, -11.8, 3.2, -12], 0.8, '#2a2a2a');
        V.ln(g, [10.4, -11.4, 12.4, -11.4], 1, '#2a2a2a');
        V.ci(g, 9, -4.8, 1.1, 0.5, '#8a8cab');
        const hip = [11, -12.4 + bob],
          p1 = [9 + Math.cos(a) * 2, -4.8 + Math.sin(a) * 2],
          p2 = [9 - Math.cos(a) * 2, -4.8 - Math.sin(a) * 2],
          k2 = ik(hip[0], hip[1], p2[0], p2[1], 4.4, 4.6, 1),
          k1 = ik(hip[0], hip[1], p1[0], p1[1], 4.4, 4.6, 1);
        V.ln(g, [hip[0], hip[1], k2[0], k2[1], p2[0], p2[1]], 1.6, '#3a3d4e');
        V.ln(g, [p2[0] - 0.8, p2[1], p2[0] + 0.8, p2[1]], 0.8, '#111111');
        g.save();
        g.translate(0, bob);
        V.el(g, 9.2, -15.4, 2.4, 3.6, c, 0.55);
        V.ln(g, [8, -17, 5.6, -14, 4.6, -11.8 - bob], 1.1, c);
        V.el(g, 6.8, -19.6, 2, 2.1, SKIN);
        V.el(g, 7.2, -20.6, 2.4, 1.5, '#3a3d4e');
        V.el(g, 5.6, -19.4, 0.35, 0.35, '#111111');
        V.ln(
          g,
          [
            10.6,
            -17.6,
            13 + Math.sin(t * 14) * 0.8,
            -17.2 + Math.sin(t * 11) * 0.6,
            14.6 + Math.sin(t * 12) * 1.2,
            -16.2,
          ],
          0.8,
          '#f2f2f2',
        );
        g.restore();
        V.ln(g, [hip[0], hip[1], k1[0], k1[1], p1[0], p1[1]], 1.7, '#2a2a50');
        V.ln(g, [p1[0] - 0.8, p1[1], p1[0] + 0.8, p1[1]], 0.8, '#111111');
        V.el(g, 2.8, -9, 0.7, 0.6, '#fff6c0');
        V.el(g, 16.2, -8.6, 0.6, 0.5, '#ff4a3a');
      }),
      X,
      Y,
    );
  },
  skater(o, X, Y) {
    const ph = (t * 1.3 + o.ph) % 1,
      kick = ph < 0.42,
      u = kick ? ph / 0.42 : (ph - 0.42) / 0.58,
      ka = kick ? Math.sin(u * Math.PI) : 0,
      cr = kick ? 0.9 * Math.sin(u * Math.PI) : Math.sin(u * Math.PI * 2) * 0.15,
      c = o.c,
      sw = Math.sin(ph * Math.PI * 2) * 1.6,
      pp = o.pom || 0;
    litDraw(
      live(o, 20, 29, 5, 25.5, o.pal, (g) => {
        g.save();
        g.translate(5, -2.2);
        g.rotate(Math.sin(t * 3 + o.ph) * 0.03);
        V.rr(g, -5.6, -0.6, 11.2, 1.1, 0.5, '#c84a4a');
        g.restore();
        V.el(g, 1.2, -1.1, 0.8, 0.8, '#ffffff');
        V.el(g, 8.8, -1.1, 0.8, 0.8, '#ffffff');
        V.ln(g, [4.4, -10 + cr, 3.6, -6 + cr * 0.5, 3.4, -3], 1.7, '#2a2a50');
        V.ln(
          g,
          [5.6, -10 + cr, 6.4 + ka * 2.2, -6 + ka * 0.4, 6.8 + ka * 3.6, -3 + ka * 2.1],
          1.7,
          '#2a2a50',
        );
        V.rr(g, 2.4, -17 + cr, 5.6, 7.6, 1.6, c);
        V.ln(g, [3, -15.6 + cr, 0, -13.8 + cr + sw], 1.1, c);
        V.ln(g, [7.4, -15.6 + cr, 10.4, -13.8 + cr - sw], 1.1, c);
        V.el(g, 5, -19.8 + cr, 2.1, 2.2, '#c98a5a');
        V.el(g, 5.2, -21 + cr, 2.3, 1.4, '#ffd25f');
        V.el(g, 5.8 + pp, -22.6 + cr - Math.abs(pp) * 0.2, 0.85, 0.85, '#ff5f5f');
        V.el(g, 3.6, -19.8 + cr, 0.35, 0.35, '#111111');
      }),
      X,
      Y,
    );
  },
  tourist(o, X, Y) {
    const sw = Math.sin(t * 1.8 + o.ph) * 1.6,
      sh = Math.sin(t * 0.9 + o.ph) * 0.4,
      st_ = Math.max(0, Math.sin(t * 0.9 + o.ph * 2)) * 0.6,
      c = o.c,
      pp = o.pom || 0;
    litDraw(
      live(o, 28, 35, 15, 31, o.pal, (g) => {
        V.ln(g, [2 + sh * 0.3, -8, 2, -0.6], 1.7, '#2a2a50');
        V.ln(g, [4.6 + sh * 0.3, -8, 4.8, -0.6 + st_ * -1], 1.7, '#2a2a50');
        g.save();
        g.translate(sh, 0);
        V.rr(g, -0.4, -16.4, 7.8, 9, 2, c);
        V.rr(g, 0.6, -16.6, 5.6, 1.4, 0.6, '#f2f2f2');
        g.save();
        g.translate(3.4, -19.2);
        g.rotate(sw * 0.04);
        V.el(g, 0, 0, 2.6, 2.7, SKIN);
        V.el(g, 0, -1.8, 2.8, 1.7, '#d8343a');
        V.el(g, pp * 0.6, -3.8, 1, 1, '#f2f2f2');
        V.el(g, -1.6, -0.2, 0.4, 0.4, '#111111');
        V.ln(g, [-1.6, 1.4, -0.4, 1.6], 0.45, '#d8343a');
        g.restore();
        V.ln(g, [0.4, -15.4, -1.4, -17], 1.1, c);
        V.ln(g, [-1.4, -17, -10.4, -26 + sw], 0.5, '#8a8cab');
        V.rr(g, -12.2, -28 + sw, 2.6, 3.8, 0.5, '#111111');
        V.rr(g, -11.8, -27.4 + sw, 1.8, 2.6, 0.3, '#9ad0ff');
        g.restore();
      }),
      X,
      Y,
    );
  },
};
const LVUPD = {
  katze(o, dt) {
    spring(o, 'tail', Math.sin(t * 2.2 + o.ph) * 0.8 + Math.sin(t * 5.3 + o.ph) * 0.25, 40, 4, dt);
  },
  kaninchen(o, dt) {
    const vy = (o.fy - (o.lfy || 0)) / Math.max(dt, 1e-3);
    o.lfy = o.fy;
    spring(o, 'sq', o.fy > -1 ? 1 : Math.max(-1, vy / 60), 120, 10, dt);
    spring(o, 'ear', Math.max(-0.8, Math.min(0.8, vy / 90)), 60, 5, dt);
  },
  rad(o, dt) {
    o.crank = (o.crank || 0) + dt * 13;
  },
  skater(o, dt) {
    spring(o, 'pom', Math.sin(t * 6 + o.ph * 4) * 1.2, 50, 3, dt);
  },
  tourist(o, dt) {
    spring(o, 'pom', Math.sin(t * 1.8 + o.ph) * 1.4, 40, 3, dt);
  },
};
for (const k in LV) {
  const ob = OB[k],
    ou = ob.upd,
    oi = ob.init;
  ob.init = function (o) {
    oi && oi(o);
    if (o.ph == null) o.ph = rnd() * 6;
    if (o.c && !o.pal) {
      o.pal =
        k === 'rad'
          ? [
              '#111111',
              '#2a2a2a',
              '#8a8cab',
              '#c9ccd6',
              SKIN,
              '#3a3d4e',
              '#2a2a50',
              o.c,
              '#fff6c0',
              '#ff4a3a',
              '#c84a4a',
              '#f2f2f2',
            ]
          : k === 'skater'
            ? ['#c84a4a', '#ffffff', o.c, '#2a2a50', '#c98a5a', '#ffd25f', '#ff5f5f', '#111111']
            : ['#2a2a50', o.c, '#f2f2f2', SKIN, '#d8343a', '#111111', '#9ad0ff', '#8a8cab'];
    }
  };
  ob.upd = function (o, dt) {
    ou && ou(o, dt);
    LVUPD[k] && LVUPD[k](o, dt);
  };
  const od = ob.draw;
  ob.draw = function (X, Y, o) {
    if (k === 'rad') {
      x.fillStyle = 'rgba(255,240,190,.13)';
      x.beginPath();
      x.moveTo(X + 2, Y - 9);
      x.lineTo(X - 30, Y - 14);
      x.lineTo(X - 30, Y - 2);
      x.fill();
    }
    LV[k](o, X, Y);
    if (k === 'tourist' && (t + o.ph) % 2.4 < 0.12) {
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.8;
      x.drawImage(glow, X - 26, Y - 42, 32, 32);
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }
  };
}
