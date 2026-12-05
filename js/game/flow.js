/*
 * Rudi-Run – round flow: main loop (frame cap), idle rendering on the start and game-over
 * screens, start, game over, pause and input.
 */
/* ---------- flow ---------- */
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
// desktop: cap at ~95 fps (120 Hz monitors render 60 fps); touch devices use their full refresh rate
// frame cap: 60 → ~95 fps max (120 Hz displays render 60 fps), 120 → full refresh rate
let MIN_FRAME = store.get('rudiFps', 120) === 60 ? 10.5 : 0;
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
  zpName();
  mkWalkers();
  run();
  sfx('start');
  const Z = ZN[0];
  banner(Z.n, Z.s, 1);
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
  st = scr.dataset.st = 'over';
  cancelAnimationFrame(raf);
  draw();
  const rec = score > best;
  if (score > myBest && !nick) {
    pend = { sc: score, zone: R.zone | 0, treats: R.treats | 0 };
    // kept locally too: sent only once a name is entered, never as an anonymous entry
    lbQueue(pend.sc, pend.zone, pend.treats);
  } else lbSubmit(score, R.zone | 0, R.treats | 0);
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
    ZN[zIdx % NZ].n +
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
