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
const MK = Object.keys(MS);
if (!Array.isArray(act) || act.length !== 3 || act.some((k) => !MS[k])) act = ['t15', 'z1', 'sc5'];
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
function renderFits() {
  if (!eggB.classList.contains('up')) eggPic(false);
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
  $('bank').innerHTML = 'Konto: <b>' + fmt(bank) + '</b> Leckerlis';
  const ni = FITS.findIndex((f) => f[2] > bank),
    pr = ni > 0 ? FITS[ni - 1][2] : 0;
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
        '</span><em>+' +
        (MS[id][3] || 50) +
        '</em></li>',
    )
    .join('');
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
