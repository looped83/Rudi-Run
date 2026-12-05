/*
 * Rudi-Run – ui: input (pointer + keyboard), HUD icons, mobile menu, resize handling and boot.
 */
scr.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  press();
});
const up = () => {
  held = false;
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
  } else if (e.code === 'KeyM') {
    muted = !muted;
    store.set('rudiMute', muted);
    sndUI();
  } else if (e.code === 'KeyP' || e.code === 'Escape') pause();
});
addEventListener('keyup', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) held = false;
});
for (const ev of ['pointerup', 'touchend', 'click', 'keydown'])
  document.addEventListener(ev, audioInit, { capture: true, passive: true });
document.querySelector('.hb').addEventListener('pointerdown', (e) => e.stopPropagation());
const tMenu = $('tMenu'),
  isMo = () => document.body.classList.contains('mo');
const menuEl = $('menu'),
  cabEl = document.querySelector('.cab');
// device info at the end of the menu: helps to diagnose layout issues from a screenshot
// ("Stand" = Last-Modified of the page actually running, also when served from the SW cache)
function devInfo() {
  const p = document.createElement('div');
  p.style.cssText =
    'position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.append(p);
  const s = getComputedStyle(p),
    ins = ['Top', 'Right', 'Bottom', 'Left'].map((k) => parseInt(s['padding' + k])).join('/'),
    r = scr.getBoundingClientRect(),
    mode = ['fullscreen', 'standalone', 'browser'].find(
      (m) => matchMedia(`(display-mode: ${m})`).matches,
    );
  p.remove();
  $('devI').textContent =
    `Geräte-Info · Stand ${new Date(document.lastModified).toLocaleString('de-DE')} · ` +
    `${mode}${IOS_APP ? ' (iOS-App)' : ''} · inner ${innerWidth}×${innerHeight} · ` +
    `client ${document.documentElement.clientWidth}×${document.documentElement.clientHeight} · ` +
    `screen ${screen.width}×${screen.height} · Spielfeld ${Math.round(r.width)}×${Math.round(r.height)} ` +
    `@${Math.round(r.top)} · Safe Area ${ins} · Spiel ${W}×${H}`;
}
function menuSet(o) {
  document.body.classList.toggle('mo', o);
  tMenu.setAttribute('aria-expanded', o);
  cabEl.inert = o;
  if (o) {
    menuEl.setAttribute('role', 'dialog');
    menuEl.setAttribute('aria-modal', 'true');
    menuEl.setAttribute('aria-label', 'Menü');
  } else ['role', 'aria-modal', 'aria-label'].forEach((a) => menuEl.removeAttribute(a));
  if (o) devInfo();
  if (o) {
    pause();
    lbLoad();
    $('mClose').focus({ preventScroll: true });
  } else tMenu.focus({ preventScroll: true });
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
$('tS').addEventListener('click', () => {
  audioInit();
  muted = !muted;
  store.set('rudiMute', muted);
  sndUI();
});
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
  renderFits();
  hero();
  if (st !== 'run') draw();
});
const sleep = () => {
  pause();
  if (AC && AC.state === 'running') AC.suspend().catch(() => {});
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sleep();
});
addEventListener('pagehide', sleep);
addEventListener('blur', pause);
let rt = 0;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(layout, 150);
});

GLP = initGL();
if (GLP) {
  cv.after(GLP.gc);
  cv.style.visibility = 'hidden';
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches)
  ovP.textContent = "Von Kreuzberg bis zum Ku'damm: Leertaste zum Springen, halten springt höher.";
reset();
layout();
reset();
for (const el of document.querySelectorAll('input[name=fps]')) {
  el.checked = +el.value === (MIN_FRAME ? 60 : 120);
  el.addEventListener('change', () => {
    MIN_FRAME = el.value === '60' ? 10.5 : 0;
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
// offline play and instant repeat visits; only on https (GitHub Pages), never on a local dev server
if ('serviceWorker' in navigator && location.protocol === 'https:')
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
renderFits();
puIcons();
renderMis();
sndUI();
draw();
document.fonts &&
  document.fonts.load('8px "Press Start 2P"').then(() => {
    if (st !== 'run') draw();
  });
