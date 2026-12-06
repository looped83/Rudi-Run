/*
 * Rudi Runs – ui: input (pointer + keyboard), HUD icons, mobile menu, resize handling and boot.
 */
// in a round a touch jumps at once; on the start, pause and game-over screens only a real tap
// (released in place, not cancelled) counts, so the iOS swipe up to the home screen, which
// begins as a touch on the game, never starts or resumes a round.
// A tap just beside a button counts for nothing: touch browsers may still send its click to the
// button (touch adjustment) while the pointer reaches the game, so a near miss on the burger
// would start a round and the menu pause it at once.
let tap = null;
const nearBtn = (x, y) => {
  for (const b of scr.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (r.width && x > r.left - 24 && x < r.right + 24 && y > r.top - 24 && y < r.bottom + 24)
      return true;
  }
  return false;
};
scr.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (st === 'run') press();
  else if (!nearBtn(e.clientX, e.clientY))
    tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
});
const up = (e) => {
  held = false;
  const p = tap;
  tap = null;
  if (
    p &&
    e.type === 'pointerup' &&
    e.pointerId === p.id &&
    Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12 &&
    e.timeStamp - p.t < 600
  )
    press();
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (isMo()) {
    if (e.code === 'Escape') menuSet(false);
    return;
  }
  if (!scrVis && st !== 'run') return;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) press();
  } else if (e.code === 'KeyM') toggleMute();
  else if (e.code === 'KeyP' || e.code === 'Escape') pause();
});
addEventListener('keyup', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) held = false;
});
for (const ev of ['pointerup', 'touchend', 'click', 'keydown'])
  document.addEventListener(ev, audioInit, { capture: true, passive: true });
document.querySelector('.hb').addEventListener('pointerdown', (e) => e.stopPropagation());
// start button: same as tapping the screen, but reachable by keyboard and screen readers
ovC.addEventListener('pointerdown', (e) => e.stopPropagation());
ovC.addEventListener('click', press);
const tMenu = $('tMenu'),
  isMo = () => document.body.classList.contains('mo');
const menuEl = $('menu'),
  cabEl = document.querySelector('.cab');
function menuSet(o) {
  document.body.classList.toggle('mo', o);
  tMenu.setAttribute('aria-expanded', o);
  cabEl.inert = o;
  if (o) {
    menuEl.setAttribute('role', 'dialog');
    menuEl.setAttribute('aria-modal', 'true');
    menuEl.setAttribute('aria-label', 'Menü');
  } else ['role', 'aria-modal', 'aria-label'].forEach((a) => menuEl.removeAttribute(a));
  if (o) {
    pause();
    lbFresh(30000);
    fitsShown();
    $('mClose').focus({ preventScroll: true });
  } else tMenu.focus({ preventScroll: true });
}
// touch devices have the burger menu: sound and music sit in its bar, left of the close button,
// pause sits in the bottom right corner; elsewhere all three stay in the HUD
{
  const mq = matchMedia('(pointer: coarse)'),
    snd = [$('tS'), $('tM')],
    tP = $('tP'),
    hb = tP.parentNode,
    place = () => {
      // the pause button moves to the bottom right corner of the screen, in thumb reach
      if (mq.matches) {
        $('mClose').before(...snd);
        scr.append(tP);
      } else {
        hb.append(tP, ...snd);
      }
    };
  tP.addEventListener('pointerdown', (e) => e.stopPropagation());
  place();
  mq.addEventListener('change', place);
}
tMenu.addEventListener('click', () => menuSet(true));
$('mClose').addEventListener('click', () => menuSet(false));
$('tP').addEventListener('click', () => {
  if (st === 'run') pause();
  else if (st === 'pause') {
    audioInit();
    run();
  }
});
$('tS').addEventListener('click', toggleMute);
$('tM').addEventListener('click', () => {
  audioInit();
  musicOn = !musicOn;
  store.set('rudiMusic', musicOn);
  sndUI();
});
$('fits').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]');
  if (!b || b.disabled) return;
  fit = b.dataset.f;
  store.set('rudiFit', fit);
  cloudSave();
  renderFits();
  hero();
  if (st !== 'run') draw();
});
const sleep = () => {
  pause();
  audioOff();
  glOff();
};
// iOS may purge the pixels of the cached canvases (scenery, sky, sprites) while the app sleeps;
// they come back transparent and every frame smears over the last. The sky is always opaque,
// so one pixel tells. Rebuilding every cache in place is not reliable, so the page reloads.
function wake() {
  if (!document.hidden && sky && sky.getContext('2d').getImageData(0, 0, 1, 1).data[3] === 0)
    return location.reload();
  glOn();
  if (st !== 'run') draw();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sleep();
  else wake();
});
addEventListener('pagehide', sleep);
addEventListener('pageshow', (e) => {
  if (e.persisted) wake();
});
addEventListener('blur', pause);
let rt = 0;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (layout() && st !== 'run') draw();
  }, 150);
});

glOn();
if (matchMedia('(hover: hover) and (pointer: fine)').matches)
  ovP.textContent = 'Leertaste zum Springen, halten springt höher.';
// the world is placed after the layout, which sets its size; the first frame is drawn below
layout();
reset();
for (const el of document.querySelectorAll('input[name=fps]')) {
  el.checked = +el.value === (MIN_FRAME ? 60 : 120);
  el.addEventListener('change', () => {
    MIN_FRAME = el.value === '60' ? FRAME_60 : 0;
    store.set('rudiFps', +el.value);
  });
}
if (canBuzz) {
  $('vibF').hidden = false;
  for (const el of document.querySelectorAll('input[name=vib]')) {
    el.checked = +el.value === vib;
    el.addEventListener('change', () => {
      vib = +el.value;
      store.set('rudiVib', vib);
      buzz(30);
    });
  }
}
for (const el of document.querySelectorAll('input[name=calm]')) {
  el.checked = +el.value === calm;
  el.addEventListener('change', () => {
    calm = +el.value;
    store.set('rudiCalm', calm);
    document.documentElement.classList.toggle('calm', !!calm);
  });
}
// app icon in the system's light/dark mode: home screens copy the icon once when the app is
// added (iOS never updates it), so the mode at that moment decides between day and night
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
function appIcons() {
  const day = !darkMQ.matches;
  $('aIcon').href = day ? 'icon-light-180.png' : 'icon-180.png';
  $('mf').href = day ? 'manifest-light.webmanifest' : 'manifest.webmanifest';
}
appIcons();
darkMQ.addEventListener('change', appIcons);
// offline play and instant repeat visits; only on https (GitHub Pages), never on a local dev server.
// The worker reports a new release once it has fetched it; a reload then starts it.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.update) $('upd').hidden = false;
  });
}
// game over: share the result, in the share sheet where there is one, else copied as text
shr.addEventListener('pointerdown', (e) => e.stopPropagation());
shr.addEventListener('click', async () => {
  const url = document.querySelector('link[rel=canonical]').href,
    text =
      'Ich hab ' +
      fmt(score) +
      ' Punkte bei Rudi Runs! Rudi ist bis ' +
      ZN[zIdx % NZ].n +
      ' gerannt. Schaffst du mehr?';
  // iOS passes the tap that closes the share sheet on to the game: no round starts while the
  // sheet is open or just after it closed (lock, js/game/flow.js)
  if (navigator.share) {
    lock = Infinity;
    return navigator
      .share({ title: 'Rudi Runs', text, url })
      .catch(() => {})
      .finally(() => (lock = performance.now() + 700));
  }
  try {
    await navigator.clipboard.writeText(text + ' ' + url);
    shr.textContent = 'Kopiert!';
  } catch (e) {
    shr.textContent = 'Ging nicht';
  }
  setTimeout(() => (shr.textContent = 'Teilen'), 2000);
});
$('upd').addEventListener('pointerdown', (e) => e.stopPropagation());
$('upd').addEventListener('click', () => location.reload());
$('ver').textContent = 'Rudi Runs ' + VERSION;
menuRudi();
renderFits();
puIcons();
// missions beaten meanwhile (records from before 1.12.1, a restored save) are swapped at once
rollMissions();
renderMis();
sndUI();
// canvas text (pops, record flag) only appears in a round, long after the font has loaded:
// the start screen needs no second frame for it
draw();
