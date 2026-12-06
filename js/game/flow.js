/*
 * Rudi Runs – round flow: main loop (frame cap), idle rendering on the start and game-over
 * screens, start, game over, pause and input.
 */
/* ---------- flow ---------- */
// the game counts as visible while at least half of it is in view; scrolled further away (the
// menu below it on desktop), a round pauses instead of running on unseen
let scrVis = true;
if (window.IntersectionObserver)
  new IntersectionObserver(
    (e) => {
      scrVis = e[0].intersectionRatio >= 0.5;
      if (!scrVis) pause();
    },
    { threshold: 0.5 },
  ).observe(scr);
// the overlays rest after a minute without a tap or key: the attract run, the game-over scene
// and the overlay's Rudi keep their last picture instead of drawing on for a screen nobody
// watches. The next input brings them back where they stopped
const REST = 60000;
let actT = performance.now();
const resting = () => performance.now() - actT > REST,
  stir = () => (actT = performance.now());
for (const ev of ['pointerdown', 'keydown'])
  addEventListener(ev, stir, { capture: true, passive: true });
/* attract mode: behind the start screen Rudi runs through Kreuzberg by himself. Runs at ~30 fps,
   only while the start screen is visible, never in the calm picture; silent, no missions. */
let draf = 0,
  dlast = 0;
const demoOK = () =>
  st === 'start' &&
  !ov.hidden &&
  !document.hidden &&
  scrVis &&
  !document.body.classList.contains('mo') &&
  !document.documentElement.classList.contains('calm');
function demoStart() {
  demo = true;
  reset();
  mkWalkers();
  dlast = performance.now();
  draf = requestAnimationFrame(demoLoop);
}
function demoStop() {
  if (!demo) return;
  demo = false;
  cancelAnimationFrame(draf);
  reset();
}
// jumps shortly before each obstacle and holds the jump for wide or tall ones
function demoBot() {
  let nx = null;
  for (const o of obs) if (!o.flee && o.x + OB[o.k].mw > DX && (!nx || o.x < nx.x)) nx = o;
  const d = nx ? nx.x - (DX + 23) : 99;
  held = d < spd * 0.16 + 4 && (OB[nx.k].mw > 11 || OB[nx.k].box.some((b) => b[1] < -16));
  if (d < spd * 0.13 + 3) jq = 0.12;
}
// start from the attract run: the world keeps running and becomes the round. The scroll is carried
// over, so scenery, walkers and Rudi stay where they are; distance, score and zone start at 0.
function handover() {
  const d = dist;
  demo = false;
  cancelAnimationFrame(draf);
  dOff += d;
  dist = 0;
  nextObs = Math.max(nextObs - d, 170);
  nextItem -= d;
  nextDeco -= d;
  nextPow = 900;
  // what reaches Rudi within 2 s is jumped by the autopilot; the first obstacle that is the
  // player's is at least 2 s away, about as much time as at a normal start
  // (the second obstacle of a pair always goes with the first)
  let prev = false;
  for (const o of obs) prev = o.dm = o.x - DX < spd * 2 || (o.pair && prev);
  auto = obs.some((o) => o.dm);
  botHold = held;
  held = false;
  resetRun();
}
// autopilot for the obstacles taken over from the attract run; the player can jump at any time
function autoBot() {
  let nx = null;
  for (const o of obs) if (o.dm && !o.flee && o.x + OB[o.k].mw > DX && (!nx || o.x < nx.x)) nx = o;
  if (!nx) {
    auto = false;
    return;
  }
  if (!dog.air && nx.x - (DX + 23) < spd * 0.13 + 3) {
    jq = 0.12;
    botHold = OB[nx.k].mw > 11 || OB[nx.k].box.some((b) => b[1] < -16);
  }
}
function demoLoop(ts) {
  if (!demoOK()) return demoStop();
  // at rest the run halts as it is (demo stays on, the world is kept), see the timer below
  if (resting()) return (draf = 0);
  draf = requestAnimationFrame(demoLoop);
  if (ts - dlast < 31) return;
  const dt = Math.min(0.034, (ts - dlast) / 1000);
  dlast = ts;
  demoBot();
  update(dt);
  // stays in Kreuzberg without a seam: distance steps back while dOff steps forward, so the
  // scroll (scenery, walkers, clouds) runs on; turns before the next zone is prepared (0.45 ZLEN)
  if (dist > 1700) {
    dist -= 1200;
    dOff += 1200;
    nextObs -= 1200;
    nextItem -= 1200;
    nextDeco -= 1200;
  }
  draw();
}
setInterval(() => {
  if (
    ov.hidden ||
    document.hidden ||
    !scrVis ||
    document.body.classList.contains('mo') ||
    resting()
  )
    return;
  ht += 0.1;
  hero();
  if (st === 'start') {
    if (demo) {
      // back from rest: the attract run goes on where it halted
      if (!draf) {
        dlast = performance.now();
        draf = requestAnimationFrame(demoLoop);
      }
      return;
    }
    if (demoOK()) return demoStart();
    t = ht;
    draw();
  } else if (st === 'over') {
    t += 0.1;
    draw();
  }
}, 100);
// frame rate setting: 60 caps at 60 frames per second (every other frame at 120 Hz, 2 of 3 at
// 90 Hz), 120 renders every frame the display offers. `due` is the ideal time of the last frame;
// it never runs ahead of the real one, so a display slightly faster than 60 Hz drops nothing
const FRAME_60 = 1000 / 60;
let MIN_FRAME = store.get('rudiFps', 120) === 60 ? FRAME_60 : 0,
  due = 0;
function loop(ts) {
  if (st !== 'run' && st !== 'dying') return;
  raf = requestAnimationFrame(loop);
  if (MIN_FRAME) {
    const el = ts - due;
    if (el < MIN_FRAME - 1) return;
    due = Math.min(ts, due + MIN_FRAME * Math.floor((el + 1) / MIN_FRAME));
  }
  const dt = Math.max(0, Math.min(0.033, (ts - last) / 1000));
  last = ts;
  update(dt);
  if (st === 'run' || st === 'dying') draw();
}
// leaving the start or game-over screen, the overlay fades out while the round already runs;
// the HUD and the level banner follow once it is gone
let ovTm = 0;
function ovDone() {
  clearTimeout(ovTm);
  ov.classList.remove('out');
}
function hudIn(then) {
  scr.dataset.st = 'run';
  scr.classList.add('hin');
  setTimeout(() => scr.classList.remove('hin'), 450);
  if (then) then();
}
function run(fade, then) {
  st = 'run';
  last = due = performance.now();
  raf = requestAnimationFrame(loop);
  musicStart();
  ovDone();
  if (fade) {
    ov.classList.add('out');
    ovTm = setTimeout(() => {
      ovDone();
      if (st !== 'run') return;
      ov.hidden = true;
      hudIn(then);
    }, 320);
  } else {
    scr.dataset.st = 'run';
    ov.hidden = true;
    if (then) then();
  }
}
// a goal the records already beat (farthest run, best score) is no goal any more
function misBeaten(id) {
  const [, k, n] = MS[id];
  return (k === 'zone' && Math.floor(bestD / ZLEN) >= n) || (k === 'score' && best >= n);
}
// missions done in the round, or beaten by a record, give way to new ones still to reach; only
// if none is left does any mission come back
function rollMissions() {
  for (let i = 0; i < 3; i++)
    if (mDone[act[i]] || misBeaten(act[i])) {
      const free = MK.filter((k) => !act.includes(k)),
        open = free.filter((k) => !misBeaten(k)),
        pool = open.length ? open : free;
      act[i] = pool[(rnd() * pool.length) | 0];
    }
  store.set('rudiMis', act);
}
function start() {
  lbStart();
  rollMissions();
  if (demo) handover();
  else {
    reset();
    mkWalkers();
  }
  step = 0;
  zone(0);
  zpName();
  sfx('start');
  const Z = ZN[0];
  run(true, () => banner(Z.n, Z.s, 1));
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
  buzz([70, 50, 110]);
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
  stir();
  ovDone();
  st = scr.dataset.st = 'over';
  cancelAnimationFrame(raf);
  draw();
  audioIdle();
  const rec = score > best;
  // a Top-10 run without a name waits locally: never sent as an anonymous entry
  pend = !nick && lbFits(score) && runOK !== false;
  lbSubmit(score, R.zone | 0, R.treats | 0);
  if (rec) {
    best = score;
    store.set('rudiBest', best);
    hi.textContent = 'REKORD ' + fmt(best);
    $('stB').textContent = fmt(best);
    lbMe();
  }
  if (dist > bestD) {
    bestD = dist | 0;
    store.set('rudiBestD', bestD);
  }
  bank += R.treats + mReward;
  store.set('rudiBank', bank);
  misBest();
  cloudSave();
  renderFits();
  heroMood(rec ? 'joy' : 'daze');
  ovT.textContent = rec
    ? 'Neuer Rekord!'
    : ['Rudi ist gestolpert!', 'Autsch, Rudi!', "Platt wie 'ne Stulle!", "Rudi braucht 'ne Pause."][
        (rnd() * 4) | 0
      ];
  // the result in big type (a record glows)
  $('ovGS').textContent = fmt(score);
  $('ovGT').textContent = fmt(R.treats);
  $('ovG').classList.toggle('rec', rec);
  renderMis();
  rollMissions();
  mDone = {};
  misFlip();
  ovC.textContent = 'Nochmal laufen';
  ov.hidden = false;
  lock = performance.now() + 500;
  if (pend) nfShow();
  else nfDone();
}
function pause() {
  if (st !== 'run') return;
  stir();
  ovDone();
  st = scr.dataset.st = 'pause';
  cancelAnimationFrame(raf);
  audioOff();
  draw();
  nf.hidden = true;
  heroMood('sleep');
  ovT.textContent = 'Pause';
  ovP.textContent = 'Rudi macht ein kurzes Nickerchen.';
  renderMis();
  ovC.textContent = 'Weiterspielen';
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
