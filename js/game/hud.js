/*
 * Rudi Runs – missions, outfits and HUD (power-up icons, lives, mission list).
 */
/* ---------- missions & outfits ---------- */
const MS = {
  t15: ['Sammle 15 Leckerlis in einer Runde', 'treats', 15],
  t30: ['Sammle 30 Leckerlis in einer Runde', 'treats', 30],
  sc5: ['Spring über 5 E-Scooter', 'scooter', 5],
  z1: ['Lauf bis zum Spreeufer', 'zone', 1],
  z2: ['Lauf bis zum Tempelhofer Feld', 'zone', 2],
  z3: ['Lauf bis zum Alexanderplatz', 'zone', 3],
  z4: ['Lauf bis zum Brandenburger Tor', 'zone', 4],
  z6: ['Lauf bis zur East Side Gallery', 'zone', 6],
  z9: ['Lauf bis zum Kurfürstendamm', 'zone', 9],
  nm3: ['Schaff 3 knappe Sprünge', 'near', 3],
  p2: ['Sammle 2 Power-ups in einer Runde', 'power', 2],
  c5: ['Erreiche Combo ×5', 'combo', 5],
  r4: ['Spring über 4 Radfahrer oder Skater', 'rider', 4],
  s1500: ['Mach 1500 Punkte', 'score', 1500],
  // [text, counter in R, target, reward in treats (default 50)]
  t50: ['Sammle 50 Leckerlis in einer Runde', 'treats', 50, 100],
  b5: ['Fang 5 Bälle in einer Runde', 'ball', 5],
  so2: ['Klau 2 Socken in einer Runde', 'sock', 2, 100],
  z5: ['Lauf bis zur Museumsinsel', 'zone', 5, 75],
  z7: ['Lauf bis zum Mauerpark', 'zone', 7, 100],
  z8: ['Lauf bis zum Potsdamer Platz', 'zone', 8, 125],
  z10: ['Schaff eine ganze Runde durch Berlin', 'zone', 10, 250],
  nm8: ['Schaff 8 knappe Sprünge', 'near', 8, 75],
  sm3: ['Räum 3 Hindernisse mit Zoomies oder Mantel ab', 'smash', 3, 75],
  pr3: ['Spring über 3 Doppel-Hindernisse', 'pair', 3, 100],
  dj5: ['Mach 5 Doppelsprünge mit der Quietsche-Ente', 'dj', 5, 75],
  cl2: ['Lauf ohne Treffer bis zum Tempelhofer Feld', 'clean', 2, 75],
  cl4: ['Lauf ohne Treffer bis zum Brandenburger Tor', 'clean', 4, 150],
  s5000: ['Mach 5000 Punkte', 'score', 5000, 150],
};
// the same missions in short for their cards: [goal in big type, label]. Zone goals (z1–z9) need
// none: misShort shows them as LEVEL n with the place below
const MSH = {
  t15: ['15', 'Leckerlis in einer Runde'],
  t30: ['30', 'Leckerlis in einer Runde'],
  t50: ['50', 'Leckerlis in einer Runde'],
  sc5: ['5×', 'über E-Scooter springen'],
  z10: ['Runde', 'einmal ganz durch Berlin'],
  nm3: ['3×', 'knapp drüber springen'],
  nm8: ['8×', 'knapp drüber springen'],
  p2: ['2', 'Power-ups in einer Runde'],
  c5: ['×5', 'Combo erreichen'],
  r4: ['4×', 'über Rad oder Skater springen'],
  s1500: ['1.500', 'Punkte in einer Runde'],
  s5000: ['5.000', 'Punkte in einer Runde'],
  b5: ['5', 'Bälle fangen'],
  so2: ['2', 'Socken klauen'],
  sm3: ['3×', 'Hindernisse abräumen'],
  pr3: ['3×', 'über Doppel-Hindernisse'],
  dj5: ['5×', 'Doppelsprung mit der Ente'],
  cl2: ['Sauber', 'ohne Treffer bis Tempelhof'],
  cl4: ['Sauber', 'ohne Treffer bis Brandenburger Tor'],
};
const MK = Object.keys(MS);
if (!Array.isArray(act) || act.length !== 3 || act.some((k) => !MS[k])) act = ['t15', 'z1', 'sc5'];
// best value of each active mission over the rounds it was active (js/game/flow.js, misBest)
let mBest = store.get('rudiMisB', {});
if (!mBest || typeof mBest !== 'object' || Array.isArray(mBest)) mBest = {};
const FITS = [
  ['none', 'Ohne', 0],
  ['muetze', 'Mütze', 100],
  ['schal', 'Schal', 250],
  ['brille', 'Sonnenbrille', 500],
  ['krone', 'Krone', 1000],
  ['fliege', 'Fliege', 1500],
  ['cap', 'Basecap', 2000],
  ['kopfhoerer', 'Kopfhörer', 2500],
  ['partyhut', 'Partyhut', 4000],
  ['schein', 'Heiligenschein', 7000],
];
if (!FITS.some((f) => f[0] === fit && bank >= f[2])) fit = 'none';
const FART = {
  muetze: 'zur Mütze',
  schal: 'zum Schal',
  brille: 'zur Sonnenbrille',
  krone: 'zur Krone',
  fliege: 'zur Fliege',
  cap: 'zur Basecap',
  kopfhoerer: 'zum Kopfhörer',
  partyhut: 'zum Partyhut',
  schein: 'zum Heiligenschein',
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
// outfits unlocked that the player has seen in the menu; one more shows a dot on the burger
const fitsOpen = () => FITS.filter((f) => bank >= f[2]).length;
let fitSeen = +store.get('rudiFitSeen', -1),
  pgI = -2;
if (fitSeen < 0) store.set('rudiFitSeen', (fitSeen = fitsOpen()));
function fitDot() {
  const nw = fitsOpen() > fitSeen,
    b = $('tMenu');
  b.classList.toggle('dot', nw);
  b.setAttribute('aria-label', nw ? 'Menü öffnen, neues Outfit' : 'Menü öffnen');
}
// the menu opens: new outfits are seen, and the row (phones: scrolls sideways) starts at the
// last one unlocked, the next one beside it
function fitsShown() {
  store.set('rudiFitSeen', (fitSeen = fitsOpen()));
  fitDot();
  const el = $('fits');
  el.scrollLeft = el.children[fitSeen - 1].offsetLeft - el.firstChild.offsetLeft;
}
// a treat on a 44 × 44 canvas
function treatIcon(c) {
  const g = c.getContext('2d'),
    m = x,
    ot = t;
  g.imageSmoothingEnabled = false;
  g.setTransform(4, 0, 0, 4, 0, 12);
  x = g;
  t = 0;
  misItem('treat');
  x = m;
  t = ot;
}
const FLOCK =
  '<svg viewBox="0 0 7 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 0h3v1h1v2H5V1H2v2H1V1h1zM0 3h7v5H0z"/><path fill="#23265c" d="M3 5h1v2H3z"/></svg>';
function renderFits() {
  if (!eggB.classList.contains('up')) eggPic(false);
  const el = $('fits');
  if (!el.firstChild) {
    // the treats in front of the account and of the round's result, drawn once
    treatIcon($('bankC'));
    treatIcon($('ovGC'));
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
    // locked: a lock and the price; unlocked: what a tap does
    if (lk)
      b.lastChild.innerHTML =
        FLOCK + fmt(c) + '<span class="sr"> Leckerlis, noch nicht freigeschaltet</span>';
    else b.lastChild.textContent = fit === id ? 'Angezogen' : 'Anziehen';
  });
  $('bankN').textContent = fmt(bank);
  const ni = FITS.findIndex((f) => f[2] > bank),
    pr = ni > 0 ? FITS[ni - 1][2] : 0;
  // Rudi in the next outfit beside the progress
  if (ni !== pgI) {
    const c = $('pgC');
    pgI = ni;
    c.hidden = ni < 0;
    if (ni >= 0) fitThumb(c, FITS[ni][0]);
  }
  const pc = ni < 0 ? 100 : ((bank - pr) / (FITS[ni][2] - pr)) * 100;
  $('pgB').style.width = pc + '%';
  // the same words in the menu and on the start screen
  const nx =
    ni < 0
      ? 'Alle Outfits freigeschaltet'
      : 'Noch ' + fmt(FITS[ni][2] - bank) + ' Leckerlis bis ' + FART[FITS[ni][0]];
  $('pgT').textContent = nx;
  $('stK').textContent = fmt(bank);
  $('stN').textContent = nx;
  $('stP').style.transform = 'scaleX(' + pc / 100 + ')';
  fitDot();
}
function puIcons() {
  const m = x,
    ot = t;
  t = 0;
  document.querySelectorAll('canvas[data-k]').forEach((c) => {
    const g = c.getContext('2d');
    g.setTransform(4, 0, 0, 4, 0, 0);
    g.imageSmoothingEnabled = false;
    x = g;
    drawItem({ x: 2, y: 2 - G, k: c.dataset.k, bare: 1 });
  });
  x = m;
  t = ot;
}
// the overlay's Rudi, drawn 10 times a second while it shows (flow.js), in one of four moods:
// sit (start screen), sleep (pause: lies on the ground, z's rise), joy (new record: hops with
// his tongue out, sparks around him) and daze (crash: lies flat, stars circle his head).
// The calm picture keeps him on the ground and the z's and stars in place
let ht = 0,
  heroM = 'sit';
function hero() {
  const hc = $('hero'),
    hg = hc.getContext('2d'),
    m = x,
    ot = t,
    mv = !calm;
  hg.setTransform(2, 0, 0, 2, 0, 0);
  hg.clearRect(0, 0, 32, 30);
  x = hg;
  t = ht;
  if (heroM === 'sleep' || heroM === 'daze') {
    rudiLie(3, 29, heroM);
    x.fillStyle = heroM === 'sleep' ? '#b8bde0' : '#ffd25f';
    for (let i = 0; i < 3; i++)
      if (heroM === 'sleep') {
        // z's rise up and to the right from his head, one after the other
        const k = mv ? (ht / 2.4 + i / 3) % 1 : 0.15 + i * 0.3,
          zx = 21 + k * 6,
          zy = 19 - k * 14;
        x.globalAlpha = Math.sin(k * Math.PI);
        x.fillRect(zx, zy, 2, 0.5);
        x.fillRect(zx + 1, zy + 0.5, 0.5, 0.5);
        x.fillRect(zx + 0.5, zy + 1, 0.5, 0.5);
        x.fillRect(zx, zy + 1.5, 2, 0.5);
      } else {
        // three stars circle above his head
        const a = (mv ? ht * 4 : 0.6) + i * 2.09,
          sx = 20 + Math.cos(a) * 5,
          sy = 15 + Math.sin(a) * 1.6;
        x.fillRect(sx - 1, sy, 2.5, 0.5);
        x.fillRect(sx, sy - 1, 0.5, 2.5);
        x.fillRect(sx - 0.5, sy - 0.5, 1.5, 1.5);
      }
    x.globalAlpha = 1;
  } else if (heroM === 'joy') {
    const up = mv ? Math.max(0, Math.sin(ht * 6)) * 5 : 0;
    // his shadow stays on the ground and shrinks while he is up
    x.globalAlpha = 0.35 - up * 0.04;
    x.fillStyle = '#0c0d26';
    x.beginPath();
    x.ellipse(15, 29.2, 8 - up * 0.6, 1, 0, 0, 7);
    x.fill();
    x.globalAlpha = 1;
    rudi(7, 29 - up, 'sit', { tongue: 1, ear: -0.9, tail: Math.sin(ht * 20) });
    // golden sparks blink around him
    x.fillStyle = '#ffd25f';
    for (let i = 0; i < 4; i++) {
      if (mv && ((ht * 10 + i * 3) | 0) % 6 > 2) continue;
      const sx = [3, 27, 5, 28][i],
        sy = [8, 6, 17, 16][i];
      x.fillRect(sx - 0.5, sy, 1.5, 0.5);
      x.fillRect(sx, sy - 0.5, 0.5, 1.5);
    }
  } else rudi(7, 29, 'sit', 0);
  t = ot;
  x = m;
}
// sets the overlay's Rudi to a mood and draws him at once
function heroMood(k) {
  heroM = k;
  hero();
}
// the menu's pictures of Rudi, drawn once (no loop): his head in front of the title in the menu
// bar, and Rudi asleep on the ground above the version. Easter egg: a tap wakes him for a moment,
// he lifts his head, barks and hops, then he dozes off again
const eggB = $('egg'),
  eggG = $('eggC').getContext('2d');
let eggT = 0;
// 32 × 20 picture (64 × 40 pixels), in his chosen outfit
function eggPic(awake) {
  const m = x;
  eggG.setTransform(2, 0, 0, 2, 0, 0);
  eggG.clearRect(0, 0, 32, 20);
  x = eggG;
  rudiLie(3, 19, awake ? 'wake' : 'sleep');
  x = m;
}
// the head alone (no body), drawn on the egg's canvas and cut from it
function menuRudi() {
  const m = x;
  eggG.setTransform(2, 0, 0, 2, 0, 0);
  eggG.clearRect(0, 0, 32, 20);
  x = eggG;
  pixLive(RB, (g) => rudiHead(g, 14.6, -17.4, -0.18, -0.2, 0, 0, 0, 0), RPAL, {});
  drawHD(RB, 7, 29);
  x = m;
  $('mHead').getContext('2d').drawImage(eggG.canvas, 35, 14, 23, 19, 0, 0, 23, 19);
  eggPic(false);
}
eggB.addEventListener('click', () => {
  clearTimeout(eggT);
  eggPic(true);
  sfx('wuff');
  buzz(20);
  eggB.classList.remove('up');
  void eggB.offsetWidth;
  eggB.classList.add('up');
  eggT = setTimeout(() => {
    eggB.classList.remove('up');
    eggPic(false);
  }, 1600);
});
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
  R.hits++;
  if (snowAcc > 0.2) shakeR = 0.6;
  renderLives(1);
  combo = 0;
  comboT = 0;
  if (lives <= 0) {
    over();
    return true;
  }
  sfx('hurt');
  buzz(40);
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
/* ---------- mission cards (start, pause, game over) ---------- */
// tiny pixel pictures for missions without a game sprite: rows of palette letters, '.' is clear
const MPC = {
  o: '#2a0c10',
  r: '#ff5a4a',
  h: '#ffb0a0',
  w: '#fff3e0',
  y: '#ffd25f',
  d: '#7a3a10',
  f: '#ff7a2e',
};
const MPX = {
  pin: [
    '..ooooo..',
    '.orrrrro.',
    'orhhrrrro',
    'orhwwwrro',
    'orrwwwrro',
    'orrwwwrro',
    '.orrrrro.',
    '..orrro..',
    '...oro...',
    '....o....',
  ],
  star: [
    '....d....',
    '...dyd...',
    'ddddyyddd',
    'dyyyyyyyd',
    '.dyyyyyd.',
    '..dyyyd..',
    '.dyydyyd.',
    '.dyd.dyd.',
    '.dd...dd.',
  ],
  fire: [
    '...o...',
    '..oyo..',
    '.oyyo..',
    '.oyyyo.',
    'oyyfyyo',
    'oyfffyo',
    'oyfffyo',
    '.oyffo.',
    '..ooo..',
  ],
};
function pxArt(k, X, Y) {
  MPX[k].forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (r[i] !== '.') rect(X + i, Y + j, 1, 1, MPC[r[i]]);
  });
}
// the card's picture on an 88 × 88 canvas, per kind: [scale, x offset, y offset, draw]. Items at
// 8×, obstacles at 3–5× and flat (no lighting); t50 has the golden treat
const misItem = (k, gold, bare = 1) => drawItem({ x: 2, y: -G, k, bare, gold });
const MART = {
  treats: [8, -8, 16, (id) => misItem('treat', id === 't50')],
  ball: [8, 0, 20, () => misItem('ball')],
  sock: [8, 4, 8, () => misItem('socke')],
  smash: [8, 4, 8, () => misItem('zoom')],
  dj: [8, 0, 8, () => misItem('dbl')],
  clean: [8, 4, 12, () => misItem('herz')],
  power: [5, 16, 22, () => misItem('mag', 0, 0)],
  zone: [8, 8, 4, () => pxArt('pin', 0, 0)],
  score: [8, 8, 8, () => pxArt('star', 0, 0)],
  combo: [8, 16, 8, () => pxArt('fire', 0, 0)],
  scooter: [4, 10, 0, () => drawHD(SPR.scooter(), 2, 21)],
  rider: [3, 4, -2, () => drawHD(SPR.rad(2, '#d8343a'), 4, 29)],
  pair: [4, 4, 0, () => (drawHD(SPR.poller(), 2, 21), drawHD(SPR.tonne(), 9, 21))],
  // a bollard and Rudi's jump just clear of its top
  near: [
    5,
    12,
    2,
    () => {
      drawHD(SPR.poller(), 4, 17);
      for (const [a, b] of [
        [0, 7],
        [1, 4],
        [3, 2],
        [6, 1],
        [9, 2],
        [11, 4],
        [12, 7],
      ])
        rect(a, b, 1, 1, '#b6ff5f');
    },
  ],
};
function misArt(c, id) {
  const g = c.getContext('2d'),
    m = x,
    ot = t,
    [n, ox, oy, fn] = MART[MS[id][1]];
  g.clearRect(0, 0, 88, 88);
  g.imageSmoothingEnabled = false;
  g.setTransform(n, 0, 0, n, ox, oy);
  x = g;
  t = 0;
  fn(id);
  x = m;
  t = ot;
}
// the cards: picture, goal in big type, short label, progress and reward. Progress is the best
// value so far on the start screen and this round's value in the pause and after the round.
// Missions done in the round glow and get a stamp; after the round they pop in one by one
// one card: goal, label, progress v of n and reward; cls marks done (ok, new) or just in (fresh)
// short form for a card: [kicker, goal in big type, label]; a zone goal is LEVEL n as the zone
// banner counts it (zone index + 1), with the place's name below
function misShort(id) {
  const [, k, n] = MS[id];
  return k === 'zone' && n < NZ ? ['LEVEL', String(n + 1), ZN[n].n] : ['', ...MSH[id]];
}
function misCard(id, i, live, cls) {
  const [txt, k, n, r0] = MS[id],
    [kick, w, lb] = misShort(id),
    rw = r0 || 50,
    ok = !!mDone[id],
    // a zone goal's best is also the farthest run ever (bestD), so runs from before the mission
    // came up count as well; it stays below the goal (rollMissions drops goals beaten)
    b = Math.max(mBest[id] | 0, k === 'zone' ? Math.floor(bestD / ZLEN) : 0),
    v = ok ? n : Math.min(n, (live ? R[k] : b) | 0),
    // zones reached count in levels too (Kreuzberg is level 1); the lap in zones (z10)
    lv = (k === 'zone' || k === 'clean') && n < NZ ? 1 : 0,
    // on the start screen a level goal never reached shows no "1/n": Kreuzberg is no progress
    none = !live && lv && !v,
    pv = ok
      ? 'Geschafft!'
      : none
        ? '–'
        : (!live && v ? 'Best ' : '') +
          (k === 'score' ? fmt(v) + '/' + fmt(n) : v + lv + '/' + (n + lv));
  return (
    '<li class="' +
    cls +
    '" style="--i:' +
    i +
    '"><span class="sr">' +
    (cls === 'fresh' ? 'Neue Mission: ' : '') +
    txt +
    ', ' +
    pv +
    ', +' +
    rw +
    ' Leckerlis</span><canvas width="88" height="88" aria-hidden="true"></canvas><b aria-hidden="true" class="' +
    (w.length > 6 ? 'l' : w.length > 4 ? 'm' : '') +
    '">' +
    (kick ? '<span class="k">' + kick + '</span>' : '') +
    w +
    '</b><small aria-hidden="true">' +
    lb +
    '</small><i aria-hidden="true"><u style="transform:scaleX(' +
    (none ? 0 : (v + lv) / (n + lv)) +
    ')"></u></i><small class="pv" aria-hidden="true">' +
    pv +
    '</small><em aria-hidden="true">+' +
    rw +
    '</em>' +
    (ok ? MSTAMP : cls === 'fresh' ? '<span class="nw" aria-hidden="true">NEU</span>' : '') +
    '</li>'
  );
}
// the cards: picture, goal in big type, short label, progress and reward. Progress is the best
// value so far on the start screen and this round's value in the pause and after the round.
// Missions done in the round glow and get a stamp; after the round they pop in one by one
function renderMis() {
  hero();
  const live = st !== 'start',
    over = st === 'over';
  ovM.innerHTML = act
    .map((id, i) => misCard(id, i, live, mDone[id] ? 'ok' + (over ? ' new' : '') : ''))
    .join('');
  ovM.querySelectorAll('canvas').forEach((c, i) => misArt(c, act[i]));
  const open = act.reduce((a, id) => a + (mDone[id] ? 0 : MS[id][3] || 50), 0);
  ovMs.textContent =
    over && mReward ? '+' + mReward + ' verdient' : open ? 'bis zu +' + open + ' Leckerlis' : '';
}
// after the round, once missions are rolled (flow.js): a card done turns away a moment after its
// stamp and comes back as the mission that takes its place. Driven by the CSS animation's end,
// so a card hidden behind the name prompt waits until it shows
function misFlip() {
  for (const li of ovM.querySelectorAll('li.ok')) {
    const i = +li.style.getPropertyValue('--i');
    li.classList.add('flip');
    li.addEventListener('animationend', (e) => {
      if (e.target !== li || !/^misOut/.test(e.animationName) || !li.isConnected) return;
      li.insertAdjacentHTML('afterend', misCard(act[i], i, false, 'fresh'));
      misArt(li.nextSibling.querySelector('canvas'), act[i]);
      li.remove();
    });
  }
}
const ovMs = $('ovMs'),
  MSTAMP =
    '<svg class="stamp" viewBox="-1 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><rect x="-1" width="9" height="9" rx="2" fill="#ffd27a"/><path fill="#2a1606" d="M6 2h1v1H6zM5 3h2v1H5zM0 4h1v1H0zM4 4h2v1H4zM0 5h2v1H0zM3 5h2v1H3zM1 6h3v1H1zM2 7h1v1H2z"/></svg>';
// after a round: the best value of each mission still open; done ones leave the list
function misBest() {
  for (const id of act) {
    if (mDone[id]) delete mBest[id];
    else mBest[id] = Math.max(mBest[id] | 0, R[MS[id][1]] | 0);
  }
  for (const id in mBest) if (!act.includes(id)) delete mBest[id];
  store.set('rudiMisB', mBest);
}
/* ---------- progress to the next zone ---------- */
const zp = $('zp'),
  zpB = $('zpB');
let zpP = -1;
// new zone: the line starts over
function zpName() {
  zpP = -1;
  zpUpd();
}
// whole percent steps only, so the bar touches the DOM about 100 times per zone
function zpUpd() {
  const p = Math.min(100, Math.floor(((dist - zIdx * ZLEN) / ZLEN) * 100));
  if (p === zpP) return;
  zpP = p;
  zpB.style.transform = 'scaleX(' + p / 100 + ')';
  zp.style.setProperty('--f', p / 100);
}
