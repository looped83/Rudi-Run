/*
 * Rudi Runs – core: DOM handles, shared state, storage helper and drawing primitives.
 *
 * All files under js/ are classic scripts loaded with `defer` in a fixed order (see index.html).
 * They share one global scope, so top-level names are visible across files; keep names unique.
 *
 * Short names used throughout the engine:
 *   x      current 2D context (main canvas or an offscreen buffer)   main  2D context of #c
 *   W, H   logical canvas size in game pixels                         S     device pixel scale
 *   G      ground line (y)        DX  Rudi's x position               t     game time in s
 *   st     flow state: start | run | dying | over | pause            scr   #screen element
 */
// release version (SemVer); bump together with CHANGELOG.md, the checks compare both
const VERSION = '1.13.1';
const $ = (id) => document.getElementById(id);
// numbers as Germans read them: 12.345 (one formatter, the HUD score changes many times a second)
const NF = new Intl.NumberFormat('de-DE'),
  fmt = (n) => NF.format(n);
const cv = $('c'),
  main = cv.getContext('2d'),
  scr = $('screen');
let x = main;
// draws fn() into the context g, at picture time tt if given (else the game time), then gives
// the game its context and time back, also if fn throws: menu pictures, overlay, thumbnails
function onCanvas(g, tt, fn) {
  const m = x,
    ot = t;
  x = g;
  if (tt != null) t = tt;
  try {
    fn();
  } finally {
    x = m;
    t = ot;
  }
}
const bufC = document.createElement('canvas'),
  bx = bufC.getContext('2d');
const sc = $('sc'),
  cb = $('cb'),
  pw = $('pw'),
  hi = $('hi'),
  ov = $('ov'),
  ovT = $('ovT'),
  ovP = $('ovP'),
  ovM = $('ovM'),
  ovC = $('ovC'),
  zb = $('zb'),
  zbK = $('zbK'),
  zbT = $('zbT'),
  zbS = $('zbS');
const C = { k: '#24150c', f: '#c97a3c', l: '#e8b177', d: '#8c4a22', s: '#6b3517', e: '#120b06' },
  SN = '#e8ecff',
  FC = '#3a3374';
let W = 0,
  H = 0,
  G = 0,
  DX = 34,
  maxSpd = 300,
  PORT = false;
let ray,
  mrays,
  refC = document.createElement('canvas'),
  lane,
  fogL,
  dieT = 0,
  dieA = 0,
  dieX = 0,
  flock = null,
  sky,
  cloud,
  glow,
  vig,
  fog,
  shadow,
  bokeh,
  flakes = [],
  shake = 0,
  flash = 0,
  clouds = [],
  stars = [],
  snow = [],
  ZC = [];
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
let best = +store.get('rudiBest', 0) || 0,
  // farthest distance ever run: marked in the world with a flag
  bestD = +store.get('rudiBestD', 0) || 0,
  bestPassed = false,
  bank = +store.get('rudiBank', 0) || 0,
  fit = store.get('rudiFit', 'none'),
  act = store.get('rudiMis', null);
// calm picture (menu setting): no screen shake or speed lines, soft flashes, no blinking;
// follows the system's reduce-motion setting until chosen in the menu
let calm = store.get('rudiCalm', +matchMedia('(prefers-reduced-motion: reduce)').matches);
document.documentElement.classList.toggle('calm', !!calm);
hi.textContent = 'REKORD ' + fmt(best);
$('stB').textContent = fmt(best);
// attract mode: Rudi runs by himself behind the start screen (js/game/flow.js)
let demo = false;

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rect = (a, b, w, h, c) => {
  x.fillStyle = c;
  x.fillRect(a, b, w, h);
};
const S = 2;
function layer(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w * S;
  c.height = h * S;
  c.lw = w;
  c.lh = h;
  const g = c.getContext('2d');
  g.scale(S, S);
  fn(g, w, h);
  return c;
}
const hp = (v) => Math.round(v * S) / S;
function di(img, X, Y) {
  x.drawImage(img, X, Y, img.lw || img.width, img.lh || img.height);
}
// a full-screen layer that is transparent outside its rows y0…y1 (set where it is built): only
// that band is drawn, the same picture with fewer pixels to blend
function diBand(img) {
  const a = Math.floor(img.y0 * S),
    b = Math.ceil(img.y1 * S);
  x.drawImage(img, 0, a, img.width, b - a, 0, a / S, img.lw, (b - a) / S);
}
const SH = new Map();
function shade(c, f) {
  const k = c + f;
  let v = SH.get(k);
  if (v) return v;
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) {
    SH.set(k, c);
    return c;
  }
  const n = parseInt(c.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  if (f > 0) {
    r += (255 - r) * f;
    g += (255 - g) * f;
    b += (255 - b) * f;
  } else {
    r *= 1 + f;
    g *= 1 + f;
    b *= 1 + f;
  }
  v = 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  SH.set(k, v);
  return v;
}
function vol(X, Y, a, b, w, h, c) {
  if (h >= 2 && w >= 1.5) {
    rect(X + a, Y + b, w, 0.5, shade(c, 0.3));
    rect(X + a, Y + b + h - 0.5, w, 0.5, shade(c, -0.32));
    if (w >= 3) rect(X + a + w - 0.5, Y + b + 0.5, 0.5, h - 1, shade(c, -0.16));
  }
}
// '#rgb' or '#rrggbb' → [r, g, b]
function rgbOf(c) {
  const n = parseInt(c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
// fine grain on a layer: n dots of half a game pixel (one device pixel, S = 2) in the given
// colours, only where the layer is drawn (like 'source-atop'). With `snow`, the pixels right
// below snow then get a soft blue shade. Works on the pixels directly: one readback per layer
// instead of thousands of tiny fillRect calls.
function texturize(c, y1, n, cols, a, snow) {
  const g = c.getContext('2d'),
    w = c.width,
    h = c.height,
    id = g.getImageData(0, 0, w, h),
    d = id.data,
    rgb = cols.map(rgbOf),
    al = Math.round(a * 255) / 255;
  for (let i = 0; i < n; i++) {
    // x before y: the same random sequence as ever, so the scenery looks the same
    const px = (rnd() * c.lw * 2) | 0,
      o = (((rnd() * y1 * 2) | 0) * w + px) * 4;
    if (!d[o + 3]) continue;
    const s = rgb[i % rgb.length];
    d[o] = s[0] * al + d[o] * (1 - al);
    d[o + 1] = s[1] * al + d[o + 1] * (1 - al);
    d[o + 2] = s[2] * al + d[o + 2] * (1 - al);
  }
  if (snow)
    for (let y = h - 2; y >= 0; y--)
      for (let xx = 0; xx < w; xx++) {
        const i = (y * w + xx) * 4;
        if (d[i + 3] > 200 && d[i] > 215 && d[i + 1] > 220 && d[i + 2] > 240) {
          const j = i + w * 4;
          if (d[j + 3] > 200 && !(d[j] > 215 && d[j + 1] > 220 && d[j + 2] > 240)) {
            d[j] = ((d[j] + 150) / 2) | 0;
            d[j + 1] = ((d[j + 1] + 165) / 2) | 0;
            d[j + 2] = ((d[j + 2] + 225) / 2) | 0;
          }
        }
      }
  g.putImageData(id, 0, 0);
}
function tile(img, off, y) {
  const w = img.lw || img.width,
    h = img.lh || img.height;
  for (let p = hp(-(off % w)); p < W; p += w) x.drawImage(img, p, y, w, h);
}
function mosaic(g, w, y0, y1) {
  for (let yy = y0; yy < y1; yy += 1)
    for (let xx = ((yy | 0) % 2) * 0.5; xx < w; xx += 1) {
      const r = rnd();
      g.fillStyle = r < 0.33 ? '#3f4160' : r < 0.66 ? '#56587a' : '#4a4c6c';
      g.fillRect(xx, yy, 0.5 + (r > 0.8 ? 0.5 : 0), 0.5);
    }
}
const FONT = {
  S: ['000', '111', '100', '111', '001', '111'],
  P: ['000', '111', '101', '111', '100', '100'],
  Ä: ['101', '000', '010', '101', '111', '101'],
  T: ['000', '111', '010', '010', '010', '010'],
  I: ['000', '111', '010', '010', '010', '111'],
};
const F5 = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '110101101101101',
  O: '010101101101010',
  P: '110101110100100',
  Q: '010101101110011',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  Ä: '101010101111101',
  Ö: '101000111101111',
  Ü: '101000101101111',
  ' ': '000000000000000',
  '.': '000000000000010',
  '?': '110001010000010',
  '!': '010010010000010',
  ',': '000000000010100',
  "'": '010010000000000',
  ':': '000010000010000',
  '♥': '101111111010000',
  '-': '000000111000000',
  0: '111101101101111',
  1: '010110010010111',
  2: '110001010100111',
  3: '110001010001110',
  4: '101101111001001',
  5: '111100110001110',
  6: '011100111101111',
  7: '111001010010010',
  8: '111101111101111',
  9: '111101111001110',
  '/': '001001010100100',
};
function pxText(g, str, x0, y0, col, p, glow) {
  p = p || 0.5;
  const cw = p * 4;
  if (glow) {
    g.fillStyle = glow;
    for (let i = 0; i < str.length; i++) {
      const m = F5[str[i]] || F5[' '];
      for (let k = 0; k < 15; k++)
        if (m[k] === '1')
          g.fillRect(x0 + i * cw + (k % 3) * p - p, y0 + ((k / 3) | 0) * p - p, p * 3, p * 3);
    }
  }
  g.fillStyle = col;
  for (let i = 0; i < str.length; i++) {
    const m = F5[str[i]] || F5[' '];
    for (let k = 0; k < 15; k++)
      if (m[k] === '1') g.fillRect(x0 + i * cw + (k % 3) * p, y0 + ((k / 3) | 0) * p, p, p);
  }
}
const txtW = (s_, p) => s_.length * (p || 0.5) * 4 - (p || 0.5);
function spr(X, Y, P) {
  x.globalAlpha = 0.4;
  for (const [a, b, w, h] of P) rect(X + a - 1, Y + b - 1, w + 2, h + 2, C.k);
  x.globalAlpha = 1;
  for (const [a, b, w, h] of P) rect(X + a - 0.5, Y + b - 0.5, w + 1, h + 1, C.k);
  for (const [a, b, w, h, c] of P) rect(X + a, Y + b, w, h, c);
  for (const [a, b, w, h, c] of P) vol(X, Y, a, b, w, h, c);
}
