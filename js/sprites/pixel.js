/*
 * Rudi Runs – sprite pipeline: vector rigs rendered to crisp 2× pixel art (hd/pixelize),
 * per-pixel lighting with generated normal maps and the night tint.
 */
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
const HDC = new Map(),
  OL = [36, 21, 16];
// a palette as [r, g, b] triples, with its cache colour → palette index (kept on the palette:
// each palette needs its own, sprites of the same size may have different palettes)
function palRGB(pal) {
  if (!pal.P) {
    pal.P = pal.map(rgbOf);
    pal.lut = new Map();
  }
  return pal.P;
}
/* the pixel-art step shared by cached sprites (pixelize) and live ones (pixLive): the RGBA
   pixels d (w×h) of a vector drawing become palette colours with lit and shaded edges and a dark
   outline, written to out. op and ix are scratch buffers of w×h.
   opt: flat = palette indices without edge light, fur = indices with grain (seed: its offset),
   ol = outline colour [r, g, b] */
function pixCore(d, w, h, pal, opt, out, op, ix) {
  const n = w * h,
    P = palRGB(pal),
    lut = pal.lut;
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
  const flat = opt.flat || [],
    fur = opt.fur || [],
    hasFlat = flat.length > 0,
    hasFur = fur.length > 0,
    ol = opt.ol || OL,
    sd = opt.seed || 1;
  out.fill(0);
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = y * w + x0,
        o = i * 4;
      if (op[i]) {
        const k = ix[i];
        let [r, gg, b] = P[k],
          f = 0;
        if (!hasFlat || !flat.includes(k)) {
          if (y === 0 || !op[i - w]) f = 0.3;
          else if (y > 1 && !op[i - 2 * w] && ix[i - w] === k) f = 0.12;
          else if (y === h - 1 || !op[i + w]) f = -0.32;
          else if (x0 === w - 1 || !op[i + 1]) f = -0.16;
          else if (x0 > 0 && !op[i - 1]) f = 0.08;
        }
        if (hasFur && fur.includes(k)) {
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
        (x0 < w - 1 && op[i + 1]) ||
        (y > 0 && op[i - w]) ||
        (y < h - 1 && op[i + w])
      ) {
        out[o] = ol[0];
        out[o + 1] = ol[1];
        out[o + 2] = ol[2];
        out[o + 3] = 255;
      } else if (
        (x0 > 0 && y > 0 && op[i - w - 1]) ||
        (x0 < w - 1 && y < h - 1 && op[i + w + 1]) ||
        (x0 > 0 && y < h - 1 && op[i + w - 1]) ||
        (x0 < w - 1 && y > 0 && op[i - w + 1])
      ) {
        out[o] = ol[0];
        out[o + 1] = ol[1];
        out[o + 2] = ol[2];
        out[o + 3] = 110;
      }
    }
}
// a sprite drawn once and cached (hd): its own canvas of twice the size, anchor at ax, ay
function pixelize(w, h, ax, ay, pal, fn, opt) {
  const W2 = w * 2,
    H2 = h * 2,
    n = W2 * H2,
    c = document.createElement('canvas');
  c.width = W2;
  c.height = H2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.translate(ax, ay);
  fn(g);
  const img = new ImageData(W2, H2);
  pixCore(
    g.getImageData(0, 0, W2, H2).data,
    W2,
    H2,
    pal,
    opt,
    img.data,
    new Uint8Array(n),
    new Uint8Array(n),
  );
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W2, H2);
  g.putImageData(img, 0, 0);
  c.lw = w;
  c.lh = h;
  c.ax = ax;
  c.ay = ay;
  return c;
}
// a sprite drawn anew every frame into its canvas c (size and anchor in c.lw, c.lh, c.ax, c.ay),
// scratch buffers shared per size; opt as pixCore, plus halo = a light rim around the outline
const PXB = {};
function pixLive(c, fn, pal, opt) {
  c._v = (c._v || 0) + 1;
  // read back every frame: such small canvases are faster on the CPU (no GPU readback)
  const g = c.getContext('2d', { willReadFrequently: true }),
    W2 = c.width,
    H2 = c.height,
    n = W2 * H2,
    key = W2 + 'x' + H2;
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, c.lw, c.lh);
  g.translate(c.ax, c.ay);
  fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const B =
      PXB[key] ||
      (PXB[key] = { op: new Uint8Array(n), ix: new Uint8Array(n), out: new ImageData(W2, H2) }),
    od = B.out.data;
  pixCore(g.getImageData(0, 0, W2, H2).data, W2, H2, pal, opt, od, B.op, B.ix);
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
  LIMG = {},
  GRAIN = {};
function grainFor(w, h) {
  const q = new Float32Array(w * h * 2);
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = (y * w + x0) * 2;
      q[i] = h2(x0 * 7 + 3, y * 13 + 1) - 0.5;
      q[i + 1] = h2(x0 * 3 + 11, y * 5 + 7) - 0.5;
    }
  return q;
}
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
  // lit are the opaque pixels only: outline, halo and edges keep their colour
  for (let i = 0; i < n; i++) a[i] = m[i] = d[i * 4 + 3] >= 230 ? 1 : 0;
  // two 3×3 box blurs of the coverage, done separably (rows, then columns): the same result
  // with fewer reads; at the edges each axis averages only the pixels inside
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++)
      for (let x0 = 0; x0 < w; x0++) {
        const i = y * w + x0;
        let s_ = a[i],
          c_ = 1;
        if (x0 > 0) {
          s_ += a[i - 1];
          c_++;
        }
        if (x0 < w - 1) {
          s_ += a[i + 1];
          c_++;
        }
        b[i] = s_ / c_;
      }
    for (let y = 0; y < h; y++)
      for (let x0 = 0; x0 < w; x0++) {
        const i = y * w + x0;
        let s_ = b[i],
          c_ = 1;
        if (y > 0) {
          s_ += b[i - w];
          c_++;
        }
        if (y < h - 1) {
          s_ += b[i + w];
          c_++;
        }
        a[i] = s_ / c_;
      }
  }
  // fixed grain of the normals, per pixel position: computed once per sprite size
  const gr = GRAIN[w + 'x' + h] || (GRAIN[w + 'x' + h] = grainFor(w, h));
  for (let y = 0; y < h; y++)
    for (let x0 = 0; x0 < w; x0++) {
      const i = y * w + x0;
      if (m[i] !== 1) continue;
      const hx = (x0 > 0 ? a[i - 1] : 0) - (x0 < w - 1 ? a[i + 1] : 0),
        hy = (y > 0 ? a[i - w] : 0) - (y < h - 1 ? a[i + w] : 0),
        X_ = hx * 2.2 + gr[i * 2] * 0.22,
        Y_ = hy * 2.2 + gr[i * 2 + 1] * 0.22,
        L = Math.sqrt(X_ * X_ + Y_ * Y_ + 1);
      e.nx[i] = X_ / L;
      e.ny[i] = Y_ / L;
      e.nz[i] = 1 / L;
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
    [0.68, 0.56, 0.5],
    [0.62, 0.54, 0.6],
    [0.58, 0.48, 0.7],
    [0.5, 0.54, 0.74],
    [0.52, 0.5, 0.78],
    [0.66, 0.52, 0.6],
  ],
  MOONC = [
    [0.4, 0.42, 0.62],
    [0.45, 0.55, 0.85],
    [0.48, 0.55, 0.85],
    [0.38, 0.4, 0.6],
    [0.42, 0.44, 0.64],
    [0.42, 0.46, 0.72],
    [0.44, 0.4, 0.78],
    [0.46, 0.55, 0.85],
    [0.44, 0.48, 0.88],
    [0.42, 0.42, 0.66],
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
    Z = ZC[zIdx % NZ],
    ly0 = Z && Z.lampY ? Z.lampY : G - 40,
    cx = left + c.lw / 2,
    best = nearLamp(cx, LXc),
    bd = cx - best;
  const I = best === null ? 0 : Math.max(0, 1 - Math.abs(bd) / 110),
    lx = best === null ? 0 : (best - left) * 2,
    ly = (ly0 - top) * 2,
    lz = 70,
    am = AMBC[zIdx % NZ],
    mc = MOONC[zIdx % NZ],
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
        o[q + 3] = bs[q + 3];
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
        // sqrt instead of Math.hypot and a power by multiplying: this loop runs per pixel
        const dist = Math.sqrt(Lx * Lx + Ly * Ly + Lz * Lz);
        Lx /= dist;
        Ly /= dist;
        Lz /= dist;
        const ld = Math.max(0, nx * Lx + ny * Ly + nz * Lz),
          att = I * Math.max(0, 1 - dist / 420);
        lr = ld * att * 1.05;
        lg = ld * att * 0.82;
        lb = ld * att * 0.5;
        const hz = Lz + 1,
          hl = Math.sqrt(Lx * Lx + Ly * Ly + hz * hz),
          sd = Math.max(0, (nx * Lx + ny * Ly + nz * hz) / hl),
          s2 = sd * sd,
          s4 = s2 * s2;
        sp = s4 * s4 * s4 * s2 * att * 70;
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
  [120, 160, 255, 0.18],
  [110, 230, 200, 0.16],
  [255, 90, 190, 0.18],
  [255, 160, 90, 0.18],
  [80, 220, 255, 0.18],
  [255, 110, 140, 0.18],
];
let night = 0,
  LXc = [];
// the lamp nearest to px among the lamp positions LX (null without lamps)
function nearLamp(px, LX) {
  let best = null,
    bd = Infinity;
  for (const p of LX) {
    const d = Math.abs(px - p);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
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
  const cx = X - c.ax + c.lw / 2,
    best = nearLamp(cx, LXc),
    bd = cx - best;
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
  const a = AMB[zIdx % NZ],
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
