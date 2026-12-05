/*
 * Rudi-Run – Rudi: vector rig, gallop and jump animation, outfits and the live sprite.
 */
/* ---------- Rudi ---------- */
let squashT = 0,
  chompT = 0;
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
  rudiHead(g, P.hx, P.hy, P.ha, P.ear, P.jaw, P.lid, P.tongue, P.beard);
  // collar: placed relative to the head (just behind it, across the neck) and drawn after
  // the head but never on it, so galloping and nodding cannot hide or shift it
  const K = (px, py) => rot(P.hx, P.hy, P.ha, px, py);
  collar(
    g,
    (p) => {
      p.ellipse(nx + 0.4, ny - 0.2, 3, 3.2, -0.6 + (P.ha || 0), 0, 7);
      p.save();
      p.translate(bx, by);
      p.rotate(ba);
      p.ellipse(3.6, 0.3, 4.7, 3.9, 0, 0, 7);
      p.restore();
    },
    [...K(...COLLAR_RUN[0]), ...K(...COLLAR_RUN[1])],
    F,
    P,
  );
  V.el(g, ...K(...COLLAR_RUN[2]), 0.6, 0.6, F.G);
  leg(g, ffx, ffy, P.l[0][0], P.l[0][1], 3.3, 3.6, 2.3, 1.9, F.F, F.L, F.B);
  leg(g, hfx, hfy, P.l[2][0], P.l[2][1], 3.4, 3.6, 3.1, 1.9, F.F, F.L, F.B);
}
// collar band: a thick line clipped to the given shape (neck), so it reaches both outlines
// with P given, the head and beard are left out, so it can be drawn on top of the head
function collar(g, shape, line, F, P) {
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  if (P)
    for (const [x0, y0, w, h, r] of [
      [-3.6, -3.3, 7, 6.6, 2.9],
      [1.9, 1.7, 4.3, 3.4, 1.1],
    ]) {
      g.beginPath();
      g.rect(-99, -99, 300, 300);
      g.save();
      g.translate(P.hx, P.hy);
      g.rotate(P.ha);
      g.roundRect(x0, y0, w, h, r);
      g.restore();
      g.clip('evenodd');
    }
  V.ln(g, line, 1.3, F.R);
  g.restore();
}
// collar while running, in head space (x forward, y down): band start, band end, tag
const COLLAR_RUN = [
  [-5.5, -1],
  [-0.5, 6],
  [-1, 5.6],
];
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
  // neck: bridges body and head so the nape has no notch
  V.el(g, 12.2, -13.4 + b, 2.7, 3.6, F.F, 0.45);
  V.el(g, 11.6, -9.6 + b, 2.1, 3.2 + b * 0.2, F.L);
  V.ln(g, [12.6, -8.5, 12.9, -0.8], 1.7, F.F);
  V.el(g, 13.5, -0.5, 1.2, 0.7, F.B);
  // collar: a band clipped to neck and chest, so it always runs edge to edge
  collar(
    g,
    (p) => {
      p.ellipse(12.2, -13.4 + b, 2.7, 3.6, 0.45, 0, 7);
      p.ellipse(8.6, -8.6 + b, 4.3, 5.6, 0.35, 0, 7);
    },
    [8, -15.6 + b, 16, -11.4 + b],
    F,
  );
  V.el(g, 14.1, -11.1 + b, 0.6, 0.6, F.G);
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
  RA.jaw = L(RA.jaw, chompT > 0 ? 1 : 0);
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
  } else if (fit === 'fliege') {
    rect(cx - 2.5, cy + 3, 2, 2.5, '#7a4cff');
    rect(cx + 0.5, cy + 3, 2, 2.5, '#7a4cff');
    rect(cx - 2.5, cy + 3, 2, 0.5, '#a88bff');
    rect(cx + 0.5, cy + 3, 2, 0.5, '#a88bff');
    rect(cx - 0.5, cy + 3.5, 1, 1.5, '#4a2aa8');
  } else if (fit === 'cap') {
    rect(cx - 3, cy - 6, 6, 2, '#ff8a2a');
    rect(cx - 2.5, cy - 6.5, 5, 0.5, '#ff8a2a');
    rect(cx - 2.5, cy - 6.5, 3, 0.5, '#ffb066');
    rect(cx + 0.5, cy - 5.5, 2, 1, '#f2f2f2');
    rect(cx - 3, cy - 4.5, 6, 0.5, '#c25a12');
    rect(cx + 3, cy - 4.5, 3, 1, '#ff8a2a');
    rect(cx + 3, cy - 4, 3, 0.5, '#c25a12');
    rect(cx - 0.5, cy - 7, 1, 0.5, '#c25a12');
  } else if (fit === 'kopfhoerer') {
    rect(cx - 3, cy - 5.5, 6, 1, '#2a2d3a');
    rect(cx - 3, cy - 5.5, 6, 0.5, '#4a4e66');
    rect(cx - 3.5, cy - 5, 1, 2, '#2a2d3a');
    rect(cx - 4.5, cy - 3.5, 2.5, 3, '#ff5f9f');
    rect(cx - 4.5, cy - 3.5, 2.5, 0.5, '#ffa0c8');
    // a small note drifts up now and then
    const nt = (t * 0.8) % 2;
    if (nt < 1) {
      const nx = hpx(cx + 4 + nt * 2),
        ny = hpx(cy - 7 - nt * 4);
      x.globalAlpha = 1 - nt;
      rect(nx, ny, 1, 1, '#ffd27a');
      rect(nx + 1, ny - 2, 0.5, 2.5, '#ffd27a');
      rect(nx + 1.5, ny - 2, 1, 0.5, '#ffd27a');
      x.globalAlpha = 1;
    }
  } else if (fit === 'partyhut') {
    const cols = ['#5fd3ff', '#ffd27a'];
    for (let i = 0; i < 5; i++) rect(cx - 2.5 + i * 0.5, cy - 5 - i, 5 - i, 1, cols[i % 2]);
    rect(cx - 1.5 + w * 0.5, cy - 11, 2, 1.5, '#ff5f9f');
    rect(cx - 1 + w * 0.5, cy - 11, 1, 0.5, '#ffb0d0');
  } else if (fit === 'schein') {
    const by = hpx(cy - 9 + Math.sin(t * 2.5) * 0.5);
    x.globalAlpha = 0.35;
    rect(cx - 4.5, by - 1, 9, 2.5, '#fff0b0');
    x.globalAlpha = 1;
    rect(cx - 3, by - 0.5, 6, 0.5, '#ffe27a');
    rect(cx - 3, by + 1, 6, 0.5, '#ffe27a');
    rect(cx - 4, by, 1, 1, '#ffe27a');
    rect(cx + 3, by, 1, 1, '#ffe27a');
    if (((t * 3) | 0) % 5 === 0) rect(cx + 4, by - 1.5, 0.5, 0.5, '#fff');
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
