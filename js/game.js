/*
 * Rudi-Run – game: missions & outfits, game state, update loop (capped at ~95 fps), drawing
 * and the round flow (start, game over, pause).
 */
/* ---------- missions & outfits ---------- */
const MS = {
  t15: ['Sammle 15 Leckerlis in einer Runde', 'treats', 15],
  t30: ['Sammle 30 Leckerlis in einer Runde', 'treats', 30],
  sc5: ['Spring über 5 E-Scooter', 'scooter', 5],
  z1: ['Lauf bis zum Spreeufer', 'zone', 1],
  z2: ['Lauf bis zum Tempelhofer Feld', 'zone', 2],
  z3: ['Lauf bis zum Alexanderplatz', 'zone', 3],
  nm3: ['Schaff 3 knappe Sprünge', 'near', 3],
  p2: ['Sammle 2 Power-ups in einer Runde', 'power', 2],
  c5: ['Erreiche Combo ×5', 'combo', 5],
  r4: ['Spring über 4 Radfahrer oder Skater', 'rider', 4],
  s1500: ['Mach 1500 Punkte', 'score', 1500],
};
const MK = Object.keys(MS);
if (!Array.isArray(act) || act.length !== 3 || act.some((k) => !MS[k])) act = ['t15', 'z1', 'sc5'];
const FITS = [
  ['none', 'Ohne', 0],
  ['muetze', 'Mütze', 100],
  ['schal', 'Schal', 250],
  ['brille', 'Sonnenbrille', 500],
  ['krone', 'Krone', 1000],
];
if (!FITS.some((f) => f[0] === fit && bank >= f[2])) fit = 'none';
const FART = {
  muetze: 'zur Mütze',
  schal: 'zum Schal',
  brille: 'zur Sonnenbrille',
  krone: 'zur Krone',
};
function fitThumb(c, f) {
  const g = c.getContext('2d'),
    m = x,
    of = fit,
    ot = t;
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 32, 30);
  x = g;
  fit = f;
  t = 1.3;
  rudi(7, 29, 'sit');
  t = ot;
  fit = of;
  x = m;
}
function renderFits() {
  const el = $('fits');
  if (!el.firstChild) {
    el.innerHTML = FITS.map(
      ([id, n]) =>
        '<button type="button" class="fc" data-f="' +
        id +
        '"><canvas width="64" height="60"></canvas><b>' +
        n +
        '</b><small></small></button>',
    ).join('');
    el.querySelectorAll('canvas').forEach((c, i) => fitThumb(c, FITS[i][0]));
  }
  FITS.forEach(([id, , c], i) => {
    const b = el.children[i],
      lk = bank < c;
    b.disabled = lk;
    b.setAttribute('aria-pressed', fit === id);
    b.lastChild.textContent = lk
      ? 'ab ' + c + ' Leckerlis'
      : fit === id
        ? 'Angezogen'
        : 'Freigeschaltet';
  });
  $('bank').innerHTML = 'Konto: <b>' + bank + '</b> Leckerlis';
  const ni = FITS.findIndex((f) => f[2] > bank),
    pr = ni > 0 ? FITS[ni - 1][2] : 0;
  $('pgB').style.width = (ni < 0 ? 100 : ((bank - pr) / (FITS[ni][2] - pr)) * 100) + '%';
  $('pgT').textContent =
    ni < 0
      ? 'Alle Outfits freigeschaltet!'
      : 'Noch ' + (FITS[ni][2] - bank) + ' Leckerlis bis ' + FART[FITS[ni][0]];
}
function puIcons() {
  const m = x,
    ot = t;
  t = 0;
  document.querySelectorAll('canvas[data-k]').forEach((c) => {
    const g = c.getContext('2d');
    g.setTransform(3, 0, 0, 3, 0, 0);
    g.imageSmoothingEnabled = false;
    x = g;
    drawItem({ x: 4, y: 4 - G, k: c.dataset.k });
  });
  x = m;
  t = ot;
}
let ht = 0;
function hero() {
  const hc = $('hero'),
    hg = hc.getContext('2d'),
    m = x;
  hg.setTransform(2, 0, 0, 2, 0, 0);
  hg.clearRect(0, 0, 32, 30);
  x = hg;
  const ot = t;
  t = ht;
  rudi(7, 29, 'sit', 0);
  t = ot;
  x = m;
}
let scrVis = true;
if (window.IntersectionObserver)
  new IntersectionObserver((e) => {
    scrVis = e[0].isIntersecting;
  }).observe(scr);
setInterval(() => {
  if (ov.hidden || document.hidden || !scrVis || document.body.classList.contains('mo')) return;
  ht += 0.1;
  hero();
  if (st === 'start') {
    t = ht;
    draw();
  } else if (st === 'over') {
    t += 0.1;
    draw();
  }
}, 100);
const HEART = (on) =>
  '<svg viewBox="0 0 7 6" shape-rendering="crispEdges"><path fill="#0c0d26" d="M0 1h1V0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0z"/><path fill="' +
  (on ? '#ff4a5a' : '#3a3d6a') +
  '" d="M1 1h2v1h1V1h2v2H5v1H4v1H3V4H2V3H1z"/>' +
  (on ? '<path fill="#ffb0b8" d="M1 1h1v1H1z"/>' : '') +
  '</svg>';
let lives = 3;
function renderLives(hit) {
  const lv = $('lv');
  lv.innerHTML = [0, 1, 2].map((i) => HEART(i < lives)).join('');
  if (hit) {
    lv.classList.remove('hit');
    void lv.offsetWidth;
    lv.classList.add('hit');
  }
}
function hurt(o) {
  lives--;
  if (snowAcc > 0.2) shakeR = 0.6;
  renderLives(1);
  combo = 0;
  comboT = 0;
  if (lives <= 0) {
    over();
    return true;
  }
  sfx('hurt');
  shake = 5;
  flash = 0.3;
  P_.inv = 2;
  o.flee = true;
  o.fvx = spd + 40;
  o.fvy = -60;
  o.spin = 1;
  dog.vy = -170;
  dog.air = true;
  dog.dbl = false;
  pop(
    lives === 1 ? 'Autsch! Letztes Leben' : 'Autsch! Noch ' + lives + ' Leben',
    DX - 8,
    dog.h - 30,
    '#ff6a7a',
  );
  for (let i = 0; i < 10; i++)
    parts.push({
      x: DX + 14,
      y: dog.h - 10,
      vx: spd * 0.5 + Math.cos(i * 0.63) * 55,
      vy: Math.sin(i * 0.63) * 55 - 20,
      life: 0.45,
      c: i % 2 ? '#ff4a5a' : '#fff',
    });
  return false;
}
function renderMis() {
  hero();
  ovM.innerHTML = act
    .map(
      (id) =>
        '<li class="' +
        (mDone[id] ? 'ok' : '') +
        '"><b>' +
        (mDone[id] ? '✓' : '○') +
        '</b><span>' +
        MS[id][0] +
        '</span></li>',
    )
    .join('');
}

/* ---------- state ---------- */
let st = 'start',
  t = 0,
  spd = 120,
  dist = 0,
  score = 0,
  bonus = 0,
  shown = '',
  dog = { h: 0, vy: 0, air: false, dbl: false },
  obs = [],
  items = [],
  parts = [],
  pops = [],
  cars = [],
  tr = { x: 600 },
  boat = { x: 40 },
  plane = { x: 400, y: 30 },
  shoot = null;
let nextObs,
  nextItem,
  nextPow,
  jq = 0,
  held = false,
  kDuck = false,
  tDuck = false,
  holdT = 0,
  dustT = 0,
  breathT = 0,
  carT = 2,
  last = 0,
  raf = 0,
  lock = 0;
let zIdx = 0,
  prevZ = null,
  zt = 1,
  combo = 0,
  comboT = 0,
  barkCD = 0,
  barkFx = 0,
  mReward = 0,
  mDone = {},
  R = {},
  P_ = { shield: false, zoom: 0, mag: 0, dbl: 0, inv: 0 },
  pwS = '',
  cdS = -1;
function reset() {
  decos = [];
  nextDeco = 600;
  fox = null;
  prints = [];
  snowAcc = 0;
  shakeR = 0;
  thought = null;
  thinkT = 8;
  socks = 0;
  lives = 3;
  renderLives();
  dieT = 0;
  dieA = 0;
  dieX = 0;
  squashT = 0;
  chompT = 0;
  spd = 120;
  dist = 0;
  t = 0;
  score = 0;
  bonus = 0;
  shown = '';
  dog = { h: 0, vy: 0, air: false, dbl: false };
  obs = [];
  items = [];
  parts = [];
  pops = [];
  cars = [];
  tr = { x: W + 80 };
  boat = { x: W * 0.3 };
  plane = { x: W + 60, y: Math.max(24, G * 0.12) };
  shoot = null;
  nextObs = 170;
  nextItem = 260;
  nextPow = 900;
  jq = 0;
  zIdx = 0;
  prevZ = null;
  zt = 1;
  combo = 0;
  comboT = 0;
  barkCD = 0;
  barkFx = 0;
  mReward = 0;
  mDone = {};
  R = { treats: 0, scooter: 0, bark: 0, zone: 0, near: 0, power: 0, combo: 0, rider: 0, score: 0 };
  P_ = { shield: false, zoom: 0, mag: 0, dbl: 0, inv: 0 };
  sc.textContent = '0';
  cb.textContent = '';
  pw.textContent = '';
  pwS = '';
  bW.style.setProperty('--cd', 0);
}
const ducking = () => kDuck || tDuck;
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const dogBox = () =>
  ducking() && !dog.air
    ? { x: DX + 5, y: dog.h - 10, w: 19, h: 10 }
    : { x: DX + 5, y: dog.h - 17, w: 18, h: 17 };
function puff(px, py, n, c, up) {
  for (let i = 0; i < n; i++)
    parts.push({
      x: px,
      y: py,
      vx: -15 - rnd() * 35 + (up ? rnd() * 50 : 0),
      vy: -8 - rnd() * (up ? 40 : 16),
      life: 0.4,
      c,
    });
}
function pop(txt, px, py, c) {
  pops.push({
    x: px == null ? DX + 4 : px,
    y: py == null ? dog.h - 26 : py,
    txt,
    life: 0.9,
    c: c || '#ffd27a',
  });
}
function banner(a, b) {
  zbT.textContent = a;
  zbS.textContent = b;
  zb.classList.remove('show');
  void zb.offsetWidth;
  zb.classList.add('show');
}
function check(k) {
  for (const id of act) {
    const [txt, kk, n] = MS[id];
    if (kk === k && !mDone[id] && R[k] >= n) {
      mDone[id] = true;
      mReward += 50;
      sfx('mission');
      banner('Mission geschafft!', txt + ' · +50 aufs Konto');
    }
  }
}
function flee(o) {
  o.flee = true;
  const b = OB[o.k].bark;
  if (b === 'fly') {
    o.fvx = 40;
    o.fvy = -90;
  } else {
    o.fvx = spd + 110;
    o.fvy = 0;
  }
}
function smash(o) {
  sfx('smash');
  shake = Math.max(shake, 2.5);
  o.flee = true;
  o.fvx = spd + 60;
  o.fvy = -140;
  o.spin = 1;
  bonus += 5;
  for (let i = 0; i < 6; i++)
    parts.push({
      x: o.x + 4,
      y: -8,
      vx: spd * 0.5 + rnd() * 60,
      vy: -40 - rnd() * 50,
      life: 0.5,
      c: ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4],
    });
}
function bark() {
  if (st !== 'run' || barkCD > 0) return;
  sfx('bark');
  barkCD = 2.2;
  barkFx = 0.35;
  let n = 0;
  for (const o of obs)
    if (!o.flee && OB[o.k].bark && o.x > DX - 6 && o.x < DX + 130) {
      flee(o);
      n++;
    }
  if (n) {
    R.bark += n;
    bonus += 10 * n;
    pop('Wuff! +' + 10 * n);
    check('bark');
  } else pop('Wuff!', DX + 20, dog.h - 28, '#8ccfff');
}

function spawnObs() {
  const Z = ZN[zIdx % 4],
    ent = Object.entries(Z.ob).filter(([k]) => dist >= (OB[k].min || 0));
  let tot = 0;
  for (const [, w] of ent) tot += w;
  let r = rnd() * tot,
    k = ent[0][0];
  for (const [kk, w] of ent)
    if ((r -= w) < 0) {
      k = kk;
      break;
    }
  const o = { k, x: W + 12, fy: 0, gap: 99 };
  OB[k].init && OB[k].init(o);
  obs.push(o);
  nextObs = dist + spd * 0.85 + rnd() * spd * 0.9 + 40 + (OB[k].sp || 0) * 0.7;
  if (!OB[k].fly && !OB[k].sp && rnd() < 0.3)
    for (let i = 0; i < 5; i++)
      items.push({
        x: W + 12 + OB[k].mw / 2 - 20 + i * 10,
        y: -16 - Math.sin((i / 4) * Math.PI) * 24,
        k: 'treat',
      });
}

function updDying(dt) {
  dieT += dt;
  spd *= Math.pow(0.08, dt);
  dist += spd * dt;
  t += dt;
  dog.vy += 900 * dt;
  dog.h += dog.vy * dt;
  if (dog.h >= 0) {
    dog.h = 0;
    dog.vy = Math.abs(dog.vy) > 80 ? -Math.abs(dog.vy) * 0.35 : 0;
    if (dog.vy) puff(DX + 12, -1, 6, SN, 1);
  }
  dieX = Math.min(18, dieX + 40 * dt * Math.max(0, 1 - dieT));
  dieA = Math.min(Math.PI, dieT * 7);
  for (const o of obs) {
    o.x -= spd * dt;
    if (o.flee) {
      o.x += o.fvx * dt;
      o.fy += o.fvy * dt;
    }
  }
  for (const b of items) b.x -= spd * dt;
  for (const p of parts) {
    p.x += (p.vx - spd * 0.5) * dt;
    p.y += p.vy * dt;
    p.vy += (p.g != null ? p.g : 110) * dt;
    p.life -= dt;
  }
  parts = parts.filter((p) => p.life > 0);
  for (const p of pops) {
    p.y -= 18 * dt;
    p.life -= dt;
  }
  pops = pops.filter((p) => p.life > 0);
  for (const f of snow) {
    f.y += f.s * dt;
    if (f.y > H) {
      f.y = -2;
      f.x = rnd() * W;
    }
  }
  shake = Math.max(0, shake - dt * 10);
  flash = Math.max(0, flash - dt * 1.6);
  animRudi(dt, 'air');
  if (dieT > 1.15) finish();
}
function update(dt) {
  if (st === 'dying') return updDying(dt);
  t += dt;
  const base = Math.min(maxSpd, 120 + dist / 140);
  spd = base * (P_.zoom > 0 ? 1.35 : 1);
  dist += spd * dt;
  const zi = Math.floor(dist / ZLEN);
  if (zi !== zIdx) {
    prevZ = zIdx % 4;
    zIdx = zi;
    zt = 0;
    R.zone = Math.max(R.zone, zi);
    const Z = ZN[zi % 4];
    banner(Z.n, Z.s);
    setTimeout(mkWalkers, 1400);
    sfx('zone');
    flash = 0.4;
    check('zone');
    zone((zi + 1) % 4);
  }
  if (zt < 1) zt = Math.min(1, zt + dt / 1.4);
  if (dist > zIdx * ZLEN + ZLEN * 0.45 && !ZC[(zIdx + 1) % 4]) {
    const nz = (zIdx + 1) % 4;
    (window.requestIdleCallback || setTimeout)(() => zone(nz));
  }
  for (const k of ['zoom', 'mag', 'dbl', 'inv']) P_[k] = Math.max(0, P_[k] - dt);
  shake = Math.max(0, shake - dt * 14);
  flash = Math.max(0, flash - dt * 1.6);
  for (const f of flakes) {
    f.y += f.s * dt * 0.6;
    f.x -= (f.s + spd * 0.9) * dt;
    if (f.x < -20) {
      f.x = W + 10 + rnd() * 40;
      f.y = rnd() * H;
    }
    if (f.y > H + 10) f.y = -10;
  }
  squashT = Math.max(0, squashT - dt);
  chompT = Math.max(0, chompT - dt);
  barkCD = Math.max(0, barkCD - dt);
  barkFx = Math.max(0, barkFx - dt);
  if ((comboT -= dt) <= 0) combo = 0;
  if (jq > 0) {
    jq -= dt;
    if (!dog.air) {
      dog.vy = -250;
      dog.air = true;
      holdT = 0;
      jq = 0;
      puff(DX + 6, -1, 4, SN);
      sfx('jump');
    } else if (P_.dbl > 0 && !dog.dbl) {
      dog.dbl = true;
      sfx('dbl');
      dog.vy = -235;
      holdT = 0.12;
      jq = 0;
      for (let i = 0; i < 10; i++)
        parts.push({
          x: DX + 12,
          y: dog.h,
          vx: spd * 0.5 + Math.cos(i * 0.63) * 40,
          vy: Math.sin(i * 0.63) * 40,
          life: 0.35,
          c: '#ffd25f',
        });
    }
  }
  if (dog.air) {
    let g = 900;
    if (held && dog.vy < 0 && holdT < 0.2) {
      g = 380;
      holdT += dt;
    }
    if (ducking()) g = 1700;
    dog.vy += g * dt;
    dog.h += dog.vy * dt;
    if (dog.h >= 0) {
      dog.h = 0;
      dog.vy = 0;
      dog.air = false;
      dog.dbl = false;
      squashT = 0.1;
      if (snowAcc > 0.3 && dog.vy > 0) snowAcc *= 0.8;
      puff(DX + 10, -1, 8, SN, 1);
      sfx('land');
      shake = Math.max(shake, 1);
    }
  } else if ((dustT -= dt) < 0) {
    dustT = ducking() ? 0.04 : 0.1;
    puff(ducking() ? DX + 20 : DX + 3, -1, ducking() ? 3 : 2, SN, ducking());
  }
  if (!dog.air && (breathT -= dt) < 0) {
    breathT = 0.8;
    for (let i = 0; i < 3; i++)
      parts.push({
        x: DX + 28,
        y: dog.h - 12 + rnd() * 2,
        vx: spd * 0.5 + 15 + rnd() * 15,
        vy: -6 - rnd() * 6,
        life: 0.45,
        c: '#dfe4f5',
      });
  }
  if (P_.zoom > 0)
    parts.push({
      x: DX + 2,
      y: dog.h - 6 - rnd() * 8,
      vx: -20,
      vy: -10 + rnd() * 20,
      life: 0.3,
      c: ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f', '#a07fc0'][(rnd() * 5) | 0],
    });
  if (dist >= nextObs) spawnObs();
  if (dist >= nextItem) {
    const near = obs.some((o) => o.x > W - 50);
    items.push({
      x: W + 10,
      y: near || rnd() < 0.4 ? -40 : -13,
      k: rnd() < 0.025 ? 'socke' : rnd() < 0.15 ? 'ball' : 'treat',
    });
    nextItem = dist + 180 + rnd() * 280;
  }
  if (dist >= nextPow) {
    items.push({
      x: W + 10,
      y: -36,
      k: lives < 3 && rnd() < 0.35 ? 'herz' : ['mantel', 'zoom', 'mag', 'dbl'][(rnd() * 4) | 0],
    });
    nextPow = dist + 1600 + rnd() * 1600;
  }
  for (const o of obs) {
    o.x -= (spd + (o.flee ? 0 : OB[o.k].sp || 0)) * dt;
    if (o.flee) {
      o.x += o.fvx * dt;
      o.fy += o.fvy * dt;
      if (o.spin) o.fvy += 300 * dt;
    }
    OB[o.k].upd && OB[o.k].upd(o, dt);
  }
  for (const b of items) {
    b.x -= spd * dt;
    if (P_.mag > 0 && (b.k === 'treat' || b.k === 'ball') && b.x < DX + 140 && b.x > DX - 10) {
      b.x += (DX + 14 - b.x) * 6 * dt;
      b.y += (dog.h - 10 - b.y) * 6 * dt;
    }
  }
  for (const p of parts) {
    p.x += (p.vx - spd * 0.5) * dt;
    p.y += p.vy * dt;
    p.vy += (p.g != null ? p.g : 110) * dt;
    p.life -= dt;
  }
  for (const p of pops) {
    p.y -= (18 + 70 * Math.max(0, p.life - 0.7)) * dt;
    p.life -= dt;
  }
  tr.x -= (spd * 0.6 + 70) * dt;
  if (tr.x < -140) tr.x = W + 200 + rnd() * 700;
  tram.x -= (spd * 0.6 + 40) * dt;
  if (tram.x < -130) tram.x = W + 300 + rnd() * 900;
  if (zIdx % 4 === 3 && tram.x > -60 && tram.x < W - 40 && rnd() < dt * 1.2)
    spark = { x: tram.x + 56, y: G - 30, i: 1 };
  if (spark) {
    spark.i -= dt * 5;
    spark.x -= (spd * 0.6 + 40) * dt;
    if (spark.i <= 0) spark = null;
  }
  boat.x += (25 - spd * 0.12) * dt;
  if (boat.x < -80) boat.x = W + 40;
  if (boat.x > W + 90) boat.x = -70;
  if (!flock && rnd() < dt * 0.06) flock = { x: W + 30, y: G * (0.12 + rnd() * 0.25) };
  if (flock) {
    flock.x -= (16 + spd * 0.05) * dt;
    if (flock.x < -40) flock = null;
  }
  plane.x -= 9 * dt;
  if (plane.x < -12) {
    plane.x = W + 300;
    plane.y = G * (0.06 + rnd() * 0.14);
  }
  if (!shoot && rnd() < dt * 0.07)
    shoot = { x: W * 0.3 + rnd() * W * 0.7, y: 4 + rnd() * G * 0.25, life: 0.6 };
  if (shoot && (shoot.life -= dt) < 0) shoot = null;
  updWorld(dt);
  updCharm(dt);
  updDecos(dt);
  for (const f of snow) {
    f.y += f.s * dt;
    f.x -= (wind + spd * (f.z ? 0.45 : 0.2)) * dt;
    if (f.y > H) {
      f.y = -2;
      f.x = rnd() * W;
    }
    if (f.x < -2) f.x += W + 4;
  }
  if (PORT && ZN[zIdx % 4].b !== zSpree && ZN[zIdx % 4].b !== zFeld) {
    if ((carT -= dt) < 0) {
      carT = 2.5 + rnd() * 5;
      cars.push({
        x: W + 40,
        c: ['#9fc3d8', '#e9dcc0', '#c84a4a', '#efe3b0'][(rnd() * 4) | 0],
        v: 80 + rnd() * 60,
        bus: rnd() < 0.3,
      });
    }
  }
  for (const c of cars) c.x -= (spd + c.v) * dt;
  cars = cars.filter((c) => c.x > -80);
  obs = obs.filter((o) => o.x > -40 && o.x < W + 80 && o.fy > -H);
  parts = parts.filter((p) => p.life > 0);
  pops = pops.filter((p) => p.life > 0);
  const d = dogBox();
  items = items.filter((b) => {
    if (b.x < -12) return false;
    const pu = b.k !== 'treat' && b.k !== 'ball' && b.k !== 'socke';
    if (!hit(d, { x: b.x - (pu ? 2 : 0), y: b.y - (pu ? 2 : 0), w: pu ? 12 : 7, h: pu ? 12 : 5 }))
      return true;
    if (pu) {
      R.power++;
      sfx('power');
      flash = 0.6;
      check('power');
      const nm = {
        mantel: 'Hundemantel!',
        herz: 'Extra-Leben!',
        zoom: 'Zoomies!',
        mag: 'Fleischwurst!',
        dbl: 'Quietsche-Ente!',
      }[b.k];
      if (b.k === 'herz') {
        lives = Math.min(3, lives + 1);
        renderLives();
        sfx('life');
      } else if (b.k === 'mantel') P_.shield = true;
      else if (b.k === 'zoom') P_.zoom = 4.5;
      else if (b.k === 'mag') P_.mag = 9;
      else P_.dbl = 10;
      pop(nm, b.x - 10, b.y - 6, '#8ccfff');
      for (let i = 0; i < 12; i++)
        parts.push({
          x: b.x + 4,
          y: b.y + 4,
          vx: spd * 0.5 + Math.cos(i * 0.52) * 60,
          vy: Math.sin(i * 0.52) * 60,
          life: 0.4,
          c: '#8ccfff',
        });
      return false;
    }
    combo = comboT > 0 ? Math.min(5, combo + 1) : 1;
    comboT = 1.8;
    R.combo = Math.max(R.combo, combo);
    check('combo');
    if (b.k === 'socke') socks++;
    sfx(b.k === 'treat' ? 'treat' : 'ball', combo);
    chompT = 0.14;
    const v = (b.k === 'socke' ? 100 : b.k === 'ball' ? 50 : 25) * combo * (P_.zoom > 0 ? 2 : 1);
    bonus += v;
    R.treats++;
    check('treats');
    for (let i = 0; i < 8; i++)
      parts.push({
        x: b.x + 3,
        y: b.y + 2,
        vx: Math.cos(i * 0.785) * 50,
        vy: Math.sin(i * 0.785) * 50,
        life: 0.3,
        c: '#ffd27a',
      });
    pop(b.k === 'socke' ? 'SOCKE GEKLAUT! +' + v : '+' + v, b.x - 4, b.y - 4);
    return false;
  });
  for (const o of obs) {
    if (o.flee) continue;
    let hitIt = false;
    for (const [a, b, w, h] of OB[o.k].box) {
      const q = { x: o.x + a + 1, y: b + o.fy + 1, w: w - 2, h: h - 1 };
      if (q.x < d.x + d.w && q.x + q.w > d.x) {
        const gp = q.y + q.h <= d.y ? d.y - (q.y + q.h) : q.y >= d.y + d.h ? q.y - (d.y + d.h) : -1;
        o.gap = Math.min(o.gap, gp);
      }
      if (hit(d, q)) hitIt = true;
    }
    if (hitIt) {
      if (P_.zoom > 0) {
        smash(o);
        continue;
      }
      if (P_.inv > 0) continue;
      if (P_.shield) {
        sfx('shield');
        shake = 4;
        flash = 0.5;
        P_.shield = false;
        P_.inv = 1.2;
        smash(o);
        pop('Mantel hat gehalten!', DX - 6, dog.h - 30, '#8ccfff');
        continue;
      }
      if (hurt(o)) return;
      continue;
    }
    if (!o.counted && o.x + OB[o.k].mw < DX + 5) {
      o.counted = true;
      if (o.k === 'scooter') {
        R.scooter++;
        check('scooter');
      }
      if (o.k === 'rad' || o.k === 'skater') {
        R.rider++;
        check('rider');
      }
      if (o.gap >= 0 && o.gap < 4) {
        sfx('near');
        R.near++;
        bonus += 10;
        pop('Knapp! +10', DX - 4, dog.h - 30, '#b6ff5f');
        check('near');
      }
    }
  }
  animRudi(dt, dog.air ? 'air' : ducking() ? 'duck' : 'run');
  score = Math.floor(dist / 10) + bonus;
  R.score = score;
  const s = String(score);
  if (s !== shown) {
    shown = s;
    sc.textContent = s;
    check('score');
  }
  const cbs = combo > 1 ? 'COMBO ×' + combo : '';
  if (cb.textContent !== cbs) cb.textContent = cbs;
  const ps = [
    P_.shield ? 'MANTEL' : '',
    P_.zoom > 0 ? 'ZOOMIES ' + Math.ceil(P_.zoom) : '',
    P_.mag > 0 ? 'WURST ' + Math.ceil(P_.mag) : '',
    P_.dbl > 0 ? 'ENTE ' + Math.ceil(P_.dbl) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  if (ps !== pwS) {
    pwS = ps;
    pw.textContent = ps;
  }
  const cd = Math.ceil((barkCD / 2.2) * 10) / 10;
  if (cd !== cdS) {
    cdS = cd;
    bW.style.setProperty('--cd', cd);
  }
}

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
    cx = W / 2,
    o0 = (off * S) % tw;
  for (let r = 0; r < rows; r++) {
    const s = 1 + (r / rows) * k,
      sw = (W * S) / s;
    x.drawImage(gw, o0 + (W * S - sw) / 2, r, sw, 1, 0, G + r / S, W, 1 / S);
  }
}
function Z_fg() {
  const Z = ZC[zIdx % 4];
  return Z && Z.fg;
}
function tileFG(off) {
  const Z = ZC[zIdx % 4];
  x.globalAlpha = 0.92;
  tile(Z.fg, off * 1.45, 0);
  x.globalAlpha = 1;
}
function persp(y) {
  return 1 + ((y - G) / (H - G)) * PK();
}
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
  const Z = ZC[zIdx % 4],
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
      jog: zIdx % 4 === 2 && r(12) < 0.5,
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
    }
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
    const sx = ((((w.x0 + t * w.v - dist * 0.6) % span) + span) % span) - 40;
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
  if (!gpig && rnd() < dt * 0.05 && zIdx % 4 !== 2)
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
  decos = decos.filter((d) => d.x > -30);
  if (!fox && (zIdx % 4 === 1 || zIdx % 4 === 2) && rnd() < dt * 0.04)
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
function lampXs(off) {
  const Z = ZC[zIdx % 4],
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
  let best = null,
    bd = 1e9;
  for (const p of LX) {
    const d = ox - p;
    if (Math.abs(d) < Math.abs(bd)) {
      bd = d;
      best = p;
    }
  }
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
  const gr = g.createLinearGradient(0, 0, 0, rows);
  gr.addColorStop(0, 'rgba(0,0,0,.55)');
  gr.addColorStop(0.5, 'rgba(0,0,0,.18)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, refC.width, rows);
  x.globalAlpha = [0.55, 0.85, 0.4, 0.6][zIdx % 4];
  x.drawImage(refC, 0, 0, refC.width, rows, 0, G, W, h);
  x.globalAlpha = 1;
}
function godRays(LX) {
  const Z = ZC[zIdx % 4];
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
function drawItem(b) {
  const X = hp(b.x),
    Y = hp(G + b.y + Math.sin(b.x / 9) * 1.5);
  if (b.k === 'treat') {
    const k = ((t * 7 + b.x * 0.08) | 0) % 4;
    drawHD(
      hd('bone' + k, 11, 8, 2, 2, ['#f4e4c1', '#d9c49a', '#fff8e6'], (g) => {
        g.translate(3.5, 2);
        g.scale([1, 0.72, 0.36, 0.72][k], 1);
        for (const [a, c] of [
          [-3, -1],
          [-3, 1],
          [3, -1],
          [3, 1],
        ])
          V.el(g, a, c, 1.35, 1.35, '#f4e4c1');
        V.rr(g, -3, -0.9, 6, 1.8, 0.6, '#f4e4c1');
        V.ln(g, [-2.4, -0.3, 2.4, -0.3], 0.4, '#fff8e6');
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
  const wb = Math.round(Math.sin(t * 5 + b.x * 0.1)),
    ha = t * 3;
  x.globalAlpha = 0.3 + 0.1 * Math.sin(t * 6);
  rect(X - 2 - wb, Y - 2 + wb, 12 + 2 * wb, 12 - 2 * wb, '#8ccfff');
  x.globalAlpha = 1;
  rect(X - 1 - wb, Y - 3 + wb, 10 + 2 * wb, 1, '#fff');
  rect(X - 1 - wb, Y + 10 - wb, 10 + 2 * wb, 1, '#fff');
  rect(X - 3 - wb, Y - 1 + wb, 1, 10 - 2 * wb, '#fff');
  rect(X + 10 + wb, Y - 1 + wb, 1, 10 - 2 * wb, '#fff');
  rect((X + 4 + Math.cos(ha) * 6) | 0, (Y + 4 + Math.sin(ha) * 6) | 0, 2, 1, '#fff');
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
  } else {
    rect(X + 3, Y + 4, 5, 3, '#ffd25f');
    rect(X + 1, Y + 2, 3, 3, '#ffd25f');
    rect(X, Y + 3, 1, 1, '#ff8a2e');
    rect(X + 2, Y + 3, 1, 1, '#111');
    rect(X + 7, Y + 3, 1, 1, '#ffd25f');
  }
}
function draw() {
  const off = dist;
  x.setTransform(S, 0, 0, S, 0, 0);
  x.imageSmoothingEnabled = false;
  di(sky, 0, 0);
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
  const cz = zIdx % 4;
  x.save();
  if (shake > 0) x.translate(((rnd() - 0.5) * shake) | 0, ((rnd() - 0.5) * shake) | 0);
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
  night = Math.min(1, dist / 16000);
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
  LXc = lampXs(off);
  night = Math.min(1, dist / 16000);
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
  const LX = lampXs(off);
  LXc = LX;
  night = Math.min(1, dist / 16000);
  for (const o of obs)
    if (!OB[o.k].fly && !o.flee) {
      const w = OB[o.k].mw + 8;
      x.drawImage(shadow, (o.x - 4) | 0, G - 2, w, 6);
      castShadow(o.x + w / 2 - 4, w, LX);
    }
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
    const rc = ['#ff5f5f', '#ffa14d', '#ffd25f', '#b6ff5f', '#5fd3ff', '#a07fc0'];
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++)
        rect(DX - 20 + k * 4, (G + dog.h - 13 + i + Math.sin(t * 14 + k) * 1.2) | 0, 4, 1, rc[i]);
  }
  if (P_.mag > 0) {
    x.globalAlpha = 0.18 + 0.08 * Math.sin(t * 8);
    x.strokeStyle = '#ff9ab0';
    x.beginPath();
    x.arc(DX + 14, G + dog.h - 10, 30 + Math.sin(t * 6) * 3, 0, 7);
    x.stroke();
    x.globalAlpha = 1;
  }
  const s = dog.air ? 'air' : ducking() && st === 'run' ? 'duck' : 'run';
  if (st === 'dying' || st === 'over')
    rudiRot(DX + 13 + dieX, G + dog.h - 10 + (3 * dieA) / Math.PI, dieA);
  else if (st === 'start') rudi(DX, G, 'sit', 0);
  else if (!(P_.inv > 0 && ((t * 12) | 0) % 2)) rudi(DX, hp(G + dog.h), s);
  if (P_.dbl > 0 && !dog.dbl) rect(DX + 8, (G + dog.h - 26) | 0, 3, 2, '#ffd25f');
  if (barkFx > 0) {
    const k = 1 - barkFx / 0.35;
    x.strokeStyle = 'rgba(140,207,255,' + (1 - k) + ')';
    x.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      x.beginPath();
      x.arc(DX + 27, G + dog.h - 14, 6 + k * 40 + i * 7, -0.6, 0.6);
      x.stroke();
    }
  }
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
  if (P_.zoom > 0) {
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
    x.globalAlpha = Math.min(0.5, flash);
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

/* ---------- flow ---------- */
const MIN_FRAME = 10.5;
function loop(ts) {
  if (st !== 'run' && st !== 'dying') return;
  raf = requestAnimationFrame(loop);
  if (ts - last < MIN_FRAME) return;
  const dt = Math.max(0, Math.min(0.033, (ts - last) / 1000));
  last = ts;
  update(dt);
  if (st === 'run' || st === 'dying') draw();
}
function run() {
  st = scr.dataset.st = 'run';
  ov.hidden = true;
  last = performance.now();
  raf = requestAnimationFrame(loop);
  musicStart();
}
function start() {
  for (let i = 0; i < 3; i++)
    if (mDone[act[i]]) {
      const pool = MK.filter((k) => !act.includes(k));
      act[i] = pool[(rnd() * pool.length) | 0];
    }
  store.set('rudiMis', act);
  reset();
  step = 0;
  zone(0);
  mkWalkers();
  run();
  sfx('start');
  const Z = ZN[0];
  banner(Z.n, Z.s);
}
function over() {
  st = 'dying';
  dieT = 0;
  dieA = 0;
  dieX = 0;
  dog.vy = -240;
  dog.air = true;
  musicStop();
  sfx('hit');
  shake = 6;
  flash = 0.35;
  for (let i = 0; i < 14; i++)
    parts.push({
      x: DX + 18,
      y: dog.h - 10,
      vx: spd * 0.5 + Math.cos(i * 0.45) * 70,
      vy: Math.sin(i * 0.45) * 70 - 30,
      life: 0.6,
      c: i % 2 ? '#ffd27a' : '#fff',
    });
}
function finish() {
  st = scr.dataset.st = 'over';
  cancelAnimationFrame(raf);
  draw();
  const rec = score > best;
  if (score > myBest && !nick) pend = { sc: score, zone: R.zone | 0, treats: R.treats | 0 };
  else lbSubmit(score, R.zone | 0, R.treats | 0);
  if (rec) {
    best = score;
    store.set('rudiBest', best);
    hi.textContent = 'REKORD ' + best;
  }
  bank += R.treats + mReward;
  store.set('rudiBank', bank);
  renderFits();
  ovT.textContent = rec
    ? 'Neuer Rekord!'
    : ['Rudi ist gestolpert!', 'Autsch, Rudi!', "Platt wie 'ne Stulle!", "Rudi braucht 'ne Pause."][
        (rnd() * 4) | 0
      ];
  ovP.textContent =
    score +
    ' Punkte · ' +
    R.treats +
    ' Leckerlis' +
    (socks ? ' · ' + socks + ' Socke' + (socks > 1 ? 'n' : '') + ' geklaut' : '') +
    ' · bis ' +
    ZN[zIdx % 4].n +
    (mReward ? ' · +' + mReward + ' Missionsbonus' : '');
  renderMis();
  const done = act.filter((id) => mDone[id]);
  for (let i = 0; i < 3; i++)
    if (mDone[act[i]]) {
      const pool = MK.filter((k) => !act.includes(k));
      act[i] = pool[(rnd() * pool.length) | 0];
    }
  store.set('rudiMis', act);
  mDone = {};
  done.forEach((id) => (mDone[id] = 0));
  ovC.textContent = 'Tippen für neue Runde';
  ov.hidden = false;
  lock = performance.now() + 500;
  if (pend) nfShow();
  else nfDone();
}
function pause() {
  if (st !== 'run') return;
  st = scr.dataset.st = 'pause';
  cancelAnimationFrame(raf);
  musicStop();
  if (AC && AC.state === 'running') AC.suspend().catch(() => {});
  draw();
  nf.hidden = nfC.hidden = true;
  ovT.textContent = 'Pause';
  ovP.textContent = 'Rudi schnüffelt kurz an einer Laterne.';
  renderMis();
  ovC.textContent = 'Tippen zum Weiterspielen';
  ov.hidden = false;
}
function press() {
  audioInit();
  if (st === 'dying' || !nf.hidden) return;
  if (st === 'pause') return run();
  if (st !== 'run') {
    if (performance.now() < lock) return;
    return start();
  }
  jq = 0.12;
  held = true;
}
