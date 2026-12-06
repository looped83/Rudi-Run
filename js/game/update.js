/*
 * Rudi Runs – game state, collisions, spawning and the update step (update, updDying).
 */
/* ---------- state ---------- */
let st = 'start',
  t = 0,
  spd = 120,
  dist = 0,
  score = 0,
  bonus = 0,
  // what the HUD shows: score, combo and a key of the power-up line (DOM touched on change only)
  shown = -1,
  cbN = 0,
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
  // autopilot after the start from the attract run: jumps the obstacles that were already on
  // screen (o.dm), with its own jump hold so it never overrides the player's input
  botHold = false,
  auto = false,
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
  mReward = 0,
  mDone = {},
  R = {},
  P_ = { shield: false, zoom: 0, mag: 0, dbl: 0, inv: 0, slow: 0 },
  // speed without the whistle's slow motion: obstacle spacing uses it, so gaps stay fair after it
  spdN = 120,
  pwK = 0,
  // world scroll carried over from the attract run: scenery keeps its place, the round starts at 0
  dOff = 0;
// the counters of one round; the world (scenery, obstacles, Rudi) is left as it is
function resetRun() {
  socks = 0;
  lives = 3;
  renderLives();
  dieT = 0;
  dieA = 0;
  dieX = 0;
  squashT = 0;
  chompT = 0;
  score = 0;
  bonus = 0;
  shown = -1;
  cbN = 0;
  jq = 0;
  combo = 0;
  comboT = 0;
  mReward = 0;
  mDone = {};
  // banners still waiting from the last round are dropped
  zbQ.length = 0;
  R = {
    treats: 0,
    scooter: 0,
    zone: 0,
    near: 0,
    power: 0,
    combo: 0,
    rider: 0,
    score: 0,
    ball: 0,
    sock: 0,
    smash: 0,
    pair: 0,
    dj: 0,
    hits: 0,
    clean: 0,
  };
  P_ = { shield: false, zoom: 0, mag: 0, dbl: 0, inv: 0, slow: 0 };
  bestPassed = false;
  sc.textContent = '0';
  cb.textContent = '';
  pw.textContent = '';
  pwK = 0;
}
function reset() {
  decos = [];
  nextDeco = 600;
  fox = null;
  prints = [];
  snowAcc = 0;
  shakeR = 0;
  thought = null;
  thinkT = 8;
  spd = 120;
  spdN = 120;
  dist = 0;
  dOff = 0;
  t = 0;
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
  // no power-ups in the attract run, so the round never starts with one already running
  nextPow = demo ? Infinity : 900;
  zIdx = 0;
  prevZ = null;
  zt = 1;
  botHold = false;
  auto = false;
  resetRun();
}
// does box a overlap the rectangle x0, y0, w, h?
const hit = (a, x0, y0, w, h) => a.x < x0 + w && a.x + a.w > x0 && a.y < y0 + h && a.y + a.h > y0;
const dogBox = () => ({ x: DX + 5, y: dog.h - 17, w: 18, h: 17 });
// keeps the entries for which keep() is true, in place: no new array every frame
function prune(a, keep) {
  let n = 0;
  for (const v of a) if (keep(v)) a[n++] = v;
  a.length = n;
  return a;
}
const alive = (p) => p.life > 0,
  TIMED = ['zoom', 'mag', 'dbl', 'inv', 'slow'];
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
// zone banners carry a small "LEVEL n/10" kicker and show at once; other banners (missions,
// zone effects, leaderboard) queue up and follow one after the other, so none hides another
const zbQ = [];
let zbUntil = 0,
  zbTm = 0;
function banner(a, b, lvl) {
  if (demo) return;
  if (lvl) {
    zbShow(a, b, lvl);
    zbUntil = performance.now() + 2400;
  } else zbQ.push([a, b]);
  zbNext();
}
function zbNext() {
  clearTimeout(zbTm);
  if (!zbQ.length) return;
  const wait = zbUntil - performance.now();
  if (wait > 0) {
    zbTm = setTimeout(zbNext, wait);
    return;
  }
  zbShow(...zbQ.shift());
  zbUntil = performance.now() + 2800;
  zbNext();
}
function zbShow(a, b, lvl) {
  zbK.textContent = lvl ? 'LEVEL ' + lvl + '/' + NZ : '';
  zbT.textContent = a;
  zbS.textContent = b;
  zb.classList.toggle('lvl', !!lvl);
  // keep the banner below the HUD (score, zone bar, record, hearts), whatever its layout
  const top = scr.getBoundingClientRect().top;
  let hb = 0;
  for (const e of scr.querySelectorAll('.hud .l > *, .hud .r > *')) {
    const r = e.getBoundingClientRect();
    if (r.height) hb = Math.max(hb, r.bottom - top);
  }
  zb.style.top = Math.max(hb + 10, scr.clientHeight * 0.2) + 'px';
  zb.classList.remove('show');
  void zb.offsetWidth;
  zb.classList.add('show');
}
function check(k) {
  if (demo) return;
  for (const id of act) {
    const [txt, kk, n] = MS[id];
    if (kk === k && !mDone[id] && R[k] >= n) {
      const rw = MS[id][3] || 50;
      mDone[id] = true;
      mReward += rw;
      sfx('mission');
      banner('Mission geschafft!', txt + ' · +' + rw + ' aufs Konto');
    }
  }
}
function smash(o, free) {
  sfx('smash');
  shake = Math.max(shake, 2.5);
  o.flee = true;
  o.fvx = spd + 60;
  o.fvy = -140;
  o.spin = 1;
  if (!free) {
    bonus += 5;
    R.smash++;
    check('smash');
  }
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
// effects of the current zone (ZN[].fx): gravity, spacing, pairs, item odds
const zfx = () => ZN[zIdx % NZ].fx || FX0;
// difficulty once the speed cap is near: tension grows from zone 4 to zone 10, every new lap
// through Berlin adds more; the spacing never drops below what one jump can handle
const lap = () => Math.min(3, Math.floor(zIdx / NZ));
const tension = () => Math.min(1, Math.max(0, (dist - 3 * ZLEN) / (6 * ZLEN))) + lap() * 0.25;
// static ground obstacles: the only ones used for back-to-back pairs
const lowGround = (k) => !OB[k].fly && !OB[k].sp;
function pickObs(ent) {
  let tot = 0;
  for (const [, w] of ent) tot += w;
  let r = rnd() * tot;
  for (const [k, w] of ent) if ((r -= w) < 0) return k;
  return ent[0][0];
}
function spawnObs() {
  const Z = ZN[zIdx % NZ],
    fx = zfx(),
    ent = Object.entries(Z.ob).filter(([k]) => dist >= (OB[k].min || 0)),
    k = pickObs(ent),
    tn = tension(),
    gap = Math.max(0.7, (1 - 0.22 * Math.min(1, tn) - 0.05 * lap()) * (fx.gap || 1)),
    o = { k, x: W + 12, fy: 0, gap: 99 };
  OB[k].init && OB[k].init(o);
  obs.push(o);
  let extra = 0;
  const low = lowGround(k) && ent.filter(([kk]) => lowGround(kk));
  if (low && low.length && rnd() < 0.18 * Math.min(1, tn) + 0.06 * lap() + (fx.pair || 0)) {
    // second obstacle with just enough room to land and jump again (longer on floaty gravity)
    const k2 = pickObs(low),
      off = OB[k].mw + spdN * 0.6 * Math.max(1, 1 / (fx.g || 1)) + 26,
      o2 = { k: k2, x: W + 12 + off, fy: 0, gap: 99, pair: 1 };
    OB[k2].init && OB[k2].init(o2);
    obs.push(o2);
    extra = off;
  }
  nextObs = dist + extra + (spdN * 0.85 + rnd() * spdN * 0.9) * gap + 40 + (OB[k].sp || 0) * 0.7;
  if (!extra && !OB[k].fly && !OB[k].sp && rnd() < (fx.row || 0.3))
    for (let i = 0; i < 5; i++)
      items.push({
        x: W + 12 + OB[k].mw / 2 - 20 + i * 10,
        y: -16 - Math.sin((i / 4) * Math.PI) * 24,
        k: 'treat',
        gold: fx.gold,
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
  prune(parts, alive);
  for (const p of pops) {
    p.y -= 18 * dt;
    p.life -= dt;
  }
  prune(pops, alive);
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
  if (auto) autoBot();
  // every lap through Berlin raises the top speed a little; the attract run keeps the start speed
  const base = demo ? 120 : Math.min(maxSpd * (1 + 0.07 * lap()), 120 + dist / 140);
  spdN = base * (P_.zoom > 0 ? 1.35 : 1);
  // dog whistle: slow motion, easing back to full speed over its last second
  spd = spdN * (1 - 0.35 * Math.min(1, P_.slow));
  dist += spd * dt;
  const zi = Math.floor(dist / ZLEN);
  if (zi !== zIdx) {
    prevZ = zIdx % NZ;
    zIdx = zi;
    zt = 0;
    R.zone = Math.max(R.zone, zi);
    if (!R.hits) R.clean = zi;
    const Z = ZN[zi % NZ];
    banner(Z.n, Z.s, (zi % NZ) + 1);
    if (Z.fx) banner(Z.fx.t, Z.fx.d);
    zpName();
    setTimeout(mkWalkers, 1400);
    sfx('zone');
    flash = 0.4;
    check('zone');
    check('clean');
  }
  if (zt < 1) zt = Math.min(1, zt + dt / 1.4);
  // the next zone is built in small steps in the background, ready long before it starts
  if (dist > zIdx * ZLEN + ZLEN * 0.45) zonePre((zIdx + 1) % NZ);
  for (const k of TIMED) P_[k] = Math.max(0, P_[k] - dt);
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
      R.dj++;
      check('dj');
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
    const gm = zfx().g || 1;
    let g = 900 * gm;
    if ((held || botHold) && dog.vy < 0 && holdT < 0.2) {
      g = 380 * gm;
      holdT += dt;
    }
    dog.vy += g * dt;
    dog.h += dog.vy * dt;
    if (dog.h >= 0) {
      dog.h = 0;
      dog.vy = 0;
      dog.air = false;
      dog.dbl = false;
      botHold = false;
      squashT = 0.1;
      // the landing shakes some of the snow off Rudi's back
      if (snowAcc > 0.3) snowAcc *= 0.8;
      puff(DX + 10, -1, 8, SN, 1);
      sfx('land');
      shake = Math.max(shake, 1);
    }
  } else if ((dustT -= dt) < 0) {
    dustT = 0.1;
    puff(DX + 3, -1, 2, SN);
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
    const near = obs.some((o) => o.x > W - 50),
      fx = zfx();
    items.push({
      x: W + 10,
      y: near || rnd() < 0.4 ? -40 : -13,
      k: rnd() < (fx.sock || 0.025) ? 'socke' : rnd() < (fx.ball || 0.15) ? 'ball' : 'treat',
      gold: fx.gold,
    });
    nextItem = dist + 180 + rnd() * 280;
  }
  if (dist >= nextPow) {
    items.push({
      x: W + 10,
      y: -36,
      k:
        lives < 3 && rnd() < 0.35
          ? 'herz'
          : ['mantel', 'zoom', 'mag', 'dbl', 'pfeife'][(rnd() * 5) | 0],
    });
    nextPow = dist + (1600 + rnd() * 1600) * (zfx().pow || 1);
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
  if (zIdx % NZ === 3 && tram.x > -60 && tram.x < W - 40 && rnd() < dt * 1.2)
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
  if (PORT && ZN[zIdx % NZ].b !== zSpree && ZN[zIdx % NZ].b !== zFeld && !ZN[zIdx % NZ].noCars) {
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
  prune(cars, (c) => c.x > -80);
  prune(obs, (o) => o.x > -40 && o.x < W + 400 && o.fy > -H);
  prune(parts, alive);
  prune(pops, alive);
  const d = dogBox();
  prune(items, (b) => {
    if (b.x < -12) return false;
    const pu = b.k !== 'treat' && b.k !== 'ball' && b.k !== 'socke';
    if (!(pu ? hit(d, b.x - 2, b.y - 2, 12, 12) : hit(d, b.x, b.y, 7, 5))) return true;
    if (pu) {
      R.power++;
      sfx('power');
      buzz(15);
      flash = 0.6;
      check('power');
      if (b.k === 'herz') {
        lives = Math.min(3, lives + 1);
        renderLives();
        sfx('life');
      } else if (b.k === 'mantel') P_.shield = true;
      else if (b.k === 'zoom') P_.zoom = 4.5;
      else if (b.k === 'mag') P_.mag = 9;
      else if (b.k === 'pfeife') P_.slow = 6;
      else P_.dbl = 10;
      pop(PU_NAME[b.k], b.x - 10, b.y - 6, '#8ccfff');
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
    if (b.k === 'socke') {
      socks++;
      R.sock++;
      check('sock');
    } else if (b.k === 'ball') {
      R.ball++;
      check('ball');
    }
    sfx(b.k === 'treat' ? 'treat' : 'ball', combo);
    chompT = 0.14;
    const v =
      (b.k === 'socke' ? 100 : b.k === 'ball' ? 50 : 25) *
      combo *
      (P_.zoom > 0 ? 2 : 1) *
      (b.gold ? 2 : 1);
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
    for (const bx_ of OB[o.k].box) {
      const qx = o.x + bx_[0] + 1,
        qy = bx_[1] + o.fy + 1,
        qw = bx_[2] - 2,
        qh = bx_[3] - 1;
      if (qx < d.x + d.w && qx + qw > d.x) {
        const gp = qy + qh <= d.y ? d.y - (qy + qh) : qy >= d.y + d.h ? qy - (d.y + d.h) : -1;
        o.gap = Math.min(o.gap, gp);
      }
      if (hit(d, qx, qy, qw, qh)) hitIt = true;
    }
    if (hitIt) {
      if (P_.zoom > 0) {
        smash(o);
        continue;
      }
      if (P_.inv > 0 || demo) continue;
      // an obstacle left over from the attract run never costs a life
      if (o.dm) {
        smash(o, 1);
        continue;
      }
      if (P_.shield) {
        sfx('shield');
        buzz(30);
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
    if (!o.counted && !o.dm && o.x + OB[o.k].mw < DX + 5) {
      o.counted = true;
      if (o.k === 'scooter') {
        R.scooter++;
        check('scooter');
      }
      if (o.pair) {
        R.pair++;
        check('pair');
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
  // passing the flag of the farthest run so far
  if (!bestPassed && !demo && bestD >= 300 && dist > bestD) {
    bestPassed = true;
    sfx('mission');
    buzz([30, 40, 30]);
    pop('WEITER ALS JE ZUVOR!', DX - 14);
    pops[pops.length - 1].life = 1.6;
    for (let i = 0; i < 16; i++)
      parts.push({
        x: DX + 30,
        y: -22,
        vx: Math.cos(i * 0.4) * 60 - spd * 0.3,
        vy: Math.sin(i * 0.4) * 60 - 40,
        life: 0.8,
        c: ['#ffd27a', '#ff5f9f', '#5fd3ff', '#fff'][i % 4],
      });
  }
  animRudi(dt, dog.air ? 'air' : 'run');
  zpUpd();
  score = Math.floor(dist / 10) + bonus;
  R.score = score;
  if (score !== shown) {
    shown = score;
    sc.textContent = score;
    check('score');
  }
  const cn = combo > 1 ? combo : 0;
  if (cn !== cbN) {
    cbN = cn;
    cb.textContent = cn ? 'COMBO ×' + cn : '';
  }
  // the power-up line changes only with a shown second: a number as key, the text only then
  const zs = Math.ceil(P_.zoom),
    ms = Math.ceil(P_.mag),
    ds = Math.ceil(P_.dbl),
    ss = Math.ceil(P_.slow),
    pk = (P_.shield ? 1 : 0) + 2 * (zs + 8 * (ms + 16 * (ds + 16 * ss)));
  if (pk !== pwK) {
    pwK = pk;
    pw.textContent = [
      P_.shield ? 'MANTEL' : '',
      zs ? 'ZOOMIES ' + zs : '',
      ms ? 'WURST ' + ms : '',
      ds ? 'ENTE ' + ds : '',
      ss ? 'PFEIFE ' + ss : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }
}
const PU_NAME = {
  mantel: 'Hundemantel!',
  herz: 'Extra-Leben!',
  zoom: 'Zoomies!',
  mag: 'Fleischwurst!',
  dbl: 'Quietsche-Ente!',
  pfeife: 'Hundepfeife!',
};
