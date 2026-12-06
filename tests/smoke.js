// Smoke test: loads the game in Chromium (desktop + phone), plays a round until game over,
// enters a name, checks pause/sound/menu and the leaderboard. Supabase is mocked, nothing is sent.
// Run locally: npm install --no-save playwright && npx playwright install chromium && node tests/smoke.js
const fs = require('fs');
const path = require('path');
const missing = [];
// lets context.route() also answer requests made by the service worker (offline check)
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = '1';
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'https://rudi.test';
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
  'content-type': 'application/json',
};
const ROWS = [
  { id: 1, nick: 'Lutz', score: 15200, zone: 3 },
  { id: 2, nick: 'René', score: 9800, zone: 2 },
];

const SAVE = {
  v: 1,
  bank: 1234,
  best: 5000,
  bestD: 9000,
  fit: 'muetze',
  nick: 'Rudi',
  pid: '11111111-2222-4333-8444-555555555555',
};

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '✓' : '✗'} ${label}`);
  if (!ok) failures++;
};

// release version: js/core.js and the newest CHANGELOG.md entry must match
const VERSION = fs
  .readFileSync(path.join(ROOT, 'js/core.js'), 'utf8')
  .match(/const VERSION = '([^']+)'/)[1];
const LOGGED = (fs
  .readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8')
  .match(/^## \[([^\]]+)\]/m) || [])[1];
check(VERSION === LOGGED, `version ${VERSION} matches CHANGELOG.md (${LOGGED})`);

async function mockNetwork(page, posts, saves = [], calls = {}) {
  await page.route('**/*', (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === HOST) {
      const file = path.join(ROOT, url.pathname.slice(1) || 'index.html');
      if (!fs.existsSync(file)) {
        missing.push(url.pathname);
        return route.fulfill({ status: 404, body: '' });
      }
      return route.fulfill({ path: file });
    }
    if (url.host.endsWith('supabase.co')) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
      for (const fn of ['rudi_start', 'rudi_forget'])
        if (url.pathname.endsWith(fn)) {
          (calls[fn] = calls[fn] || []).push(req.postDataJSON());
          return route.fulfill({ status: 200, headers: CORS, body: 'true' });
        }
      if (url.pathname.endsWith('rudi_run')) {
        posts.push(req.postDataJSON());
        return route.fulfill({
          status: 200,
          headers: CORS,
          body: JSON.stringify({ id: 100 + posts.length, rank: 3 }),
        });
      }
      if (url.pathname.endsWith('rudi_save')) {
        saves.push(req.postDataJSON());
        return route.fulfill({ status: 200, headers: CORS, body: 'true' });
      }
      if (url.pathname.endsWith('rudi_load')) {
        const ok = req.postDataJSON().p_code === 'ABCD2345';
        return route.fulfill({
          status: 200,
          headers: CORS,
          body: JSON.stringify(ok ? SAVE : null),
        });
      }
      return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify(ROWS) });
    }
    return route.abort(); // no third-party requests expected
  });
}

async function run(label, options) {
  console.log(`\n— ${label}`);
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  const posts = [];
  const saves = [];
  const calls = {};
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    const h = new URL(r.url()).host;
    if (h !== 'rudi.test' && !h.endsWith('supabase.co')) external.push(h);
  });
  await mockNetwork(page, posts, saves, calls);
  await page.goto(`${HOST}/index.html`);
  await page.waitForTimeout(800);

  const state = () => page.evaluate(() => document.getElementById('screen').dataset.st || 'start');
  const mobile = !!options.isMobile;

  check((await page.locator('#lbL li').count()) === 10, 'Top 10 shows 10 rows');
  check(
    await page.evaluate(() => document.fonts.check('8px "Press Start 2P"')),
    'self-hosted pixel font loaded',
  );
  check(
    (await page.textContent('#ver')) === 'Rudi Runs ' + VERSION,
    `version ${VERSION} shown in the menu`,
  );
  check(
    (await page.locator('#ovM li canvas').count()) === 3 &&
      (await page.evaluate(() => MK.every((k) => misShort(k)[1] && misShort(k)[2]))),
    'three mission cards with pictures, a short form for every mission',
  );
  check(
    (await page.textContent('#lbMeB')) === '0' && (await page.isVisible('#ovS')) === !mobile,
    'own record above the Top 10; record and treats on the start screen only without touch',
  );
  check(
    await page.evaluate(() => {
      const d = bestD,
        a = act.slice();
      bestD = ZLEN * 3;
      act = ['z2', 't15', 'sc5'];
      rollMissions();
      const ok = !act.includes('z2') && act.includes('t15') && !act.some(misBeaten);
      bestD = d;
      act = a;
      store.set('rudiMis', act);
      return ok;
    }),
    'a mission already beaten by a record is swapped for one still to reach',
  );

  // start a round and let Rudi run into the first obstacle
  if (mobile) {
    const ev = (type, y) =>
      page.evaluate(
        ([type, y]) =>
          document
            .getElementById('screen')
            .dispatchEvent(
              new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: 60, clientY: y }),
            ),
        [type, y],
      );
    // the iOS swipe to the home screen: a touch that is cancelled or slides away starts nothing
    await ev('pointerdown', 300);
    await ev('pointercancel', 300);
    await ev('pointerdown', 300);
    await ev('pointerup', 150);
    await page.waitForTimeout(400);
    check((await state()) === 'start', 'swipe up does not start a round');
    await ev('pointerdown', 300);
    await ev('pointerup', 302);
  } else await page.keyboard.press('Space');
  // the HUD switches to 'run' once the overlay has faded out (320 ms timer): wait for it, so a
  // slow CI runner does not fail here
  await page
    .waitForFunction(() => document.getElementById('screen').dataset.st === 'run', null, {
      timeout: 3000,
    })
    .catch(() => {});
  check((await state()) === 'run', 'round starts');

  await page.click('#tP');
  check((await state()) === 'pause', 'pause icon pauses');
  // touch: sound and music live in the burger menu's bar, left of the close button
  if (mobile) {
    check(
      await page.evaluate(() => document.getElementById('tM').nextElementSibling.id === 'mClose'),
      'sound and music sit in the menu bar',
    );
    await page.click('#tMenu');
    await page.waitForTimeout(350);
  }
  await page.click('#tS');
  check((await page.getAttribute('#tS', 'aria-pressed')) === 'false', 'sound icon toggles');
  if (mobile) {
    await page.click('#mClose');
    await page.waitForTimeout(350);
  }
  await page.click('#tP');
  check((await state()) === 'run', 'play icon resumes');

  // desktop: scrolled down to the menu below the game, the round pauses instead of running unseen
  if (!mobile) {
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page
      .waitForFunction(() => document.getElementById('screen').dataset.st === 'pause', null, {
        timeout: 2000,
      })
      .catch(() => {});
    check((await state()) === 'pause', 'scrolling away from the game pauses the round');
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.click('#tP');
  }

  // background and back (iOS home screen): pauses, frees WebGL and builds it anew
  const bg = (h) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, h);
  await bg(true);
  check(
    (await state()) === 'pause' && !(await page.evaluate(() => !!document.querySelector('.glc'))),
    'background pauses and frees WebGL',
  );
  await bg(false);
  check(
    (await state()) === 'pause' &&
      (await page.evaluate(() => !GLP || document.querySelectorAll('.glc').length === 1)),
    'return keeps the round paused, WebGL rebuilt once',
  );
  await page.click('#tP');

  await page.waitForFunction(() => document.getElementById('screen').dataset.st === 'over', null, {
    timeout: 90000,
  });
  check(await page.isVisible('#nf'), 'name prompt appears after first record');
  await page.fill('#nfI', 'René');
  await page.click('#nf button[type=submit]');
  await page.waitForTimeout(600);
  check(
    posts.length === 1 && posts[0].p_nick === 'René' && /^[0-9a-f-]{36}$/.test(posts[0].p_run),
    'Top-10 run is sent with the entered name and a run id',
  );
  check(
    (calls.rudi_start || []).some((c) => c.p_run === posts[0].p_run),
    'the run was registered with the database when it started',
  );
  check(
    (await page.isVisible('#shr')) && !(await page.isVisible('#ovR')),
    'share button shows on game over, no Top-10 gap while places are free',
  );
  check(
    (await page.inputValue('#svNI')) === 'René' &&
      (await page.textContent('#ovRk')) === 'Platz 3 · Top 10',
    'name in the menu under "Spielstand", the Top-10 place as a badge under the points',
  );
  await page.waitForTimeout(1800);
  const sv = saves[saves.length - 1];
  check(
    !!sv && /^[A-Z2-9]{8}$/.test(sv.p_code) && sv.p_data.nick === 'René' && sv.p_data.best > 0,
    'progress is backed up under the save code',
  );
  check(
    (await page.locator('#ovM li').count()) === 3 &&
      !!sv.p_data.mb &&
      typeof sv.p_data.mb === 'object',
    'mission cards after the round, best values backed up',
  );
  check(
    (await page.textContent('#svC')) === 'RUDI-' + sv.p_code.slice(0, 4) + '-' + sv.p_code.slice(4),
    'save code is shown in the menu',
  );

  if (mobile) {
    const gap = await page.evaluate(() => {
      const r = document.getElementById('screen').getBoundingClientRect();
      return Math.max(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom);
    });
    check(gap < 1, `game fills the whole screen, no margins (${gap}px)`);
    const burger = await page.locator('#tMenu').boundingBox();
    // a near miss on the burger: the click may still reach the button, the tap must not start a round
    await page.waitForTimeout(500);
    await page.touchscreen.tap(burger.x - 10, burger.y + burger.height / 2);
    await page.waitForTimeout(400);
    check((await state()) === 'over', 'a tap beside the burger keeps the game-over screen');
    // share sheet closed by a tap that iOS passes on to the page: no new round
    await page.evaluate(() => {
      navigator.share = () =>
        new Promise((_, no) => setTimeout(() => no(new DOMException('', 'AbortError')), 300));
    });
    const vp = page.viewportSize(),
      mid = { x: vp.width / 2, y: vp.height * 0.15 };
    await page.tap('#shr');
    await page.waitForTimeout(100);
    await page.touchscreen.tap(mid.x, mid.y);
    await page.waitForTimeout(250);
    await page.touchscreen.tap(mid.x, mid.y);
    await page.waitForTimeout(400);
    check((await state()) === 'over', 'closing the share sheet does not start a round');
    await page.tap('#tMenu');
    await page.waitForTimeout(400);
    check(await page.evaluate(() => document.body.classList.contains('mo')), 'burger menu opens');
    const close = await page.locator('#mClose').boundingBox();
    check(
      Math.abs(close.x - burger.x) < 1 && Math.abs(close.y - burger.y) < 1,
      'close button sits where the burger button is',
    );
    check((await page.getAttribute('#menu', 'role')) === 'dialog', 'menu is a dialog');
    await page.tap('#mClose');
    await page.waitForTimeout(400);
    check(
      !(await page.evaluate(() => document.body.classList.contains('mo'))),
      'burger menu closes',
    );
    const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    check(h <= 2, `page fits the screen (overflow ${h}px)`);
  } else {
    check(!(await page.isVisible('#tMenu')), 'no burger menu on desktop');
  }

  // the media-query change event arrives with the next frame, so wait for it
  const iconsFor = async (colorScheme, icon, manifest) => {
    await page.emulateMedia({ colorScheme });
    return page
      .waitForFunction(
        ([i, m]) =>
          document.getElementById('aIcon').getAttribute('href') === i &&
          document.getElementById('mf').getAttribute('href') === m,
        [icon, manifest],
        { timeout: 3000 },
      )
      .then(
        () => true,
        () => false,
      );
  };
  check(
    (await iconsFor('light', 'icon-light-180.png', 'manifest-light.webmanifest')) &&
      (await iconsFor('dark', 'icon-180.png', 'manifest.webmanifest')),
    'app icon follows light/dark mode',
  );

  // calm picture: follows the system's reduce-motion until chosen in the menu, then sticks
  const calm = () => page.evaluate(() => document.documentElement.classList.contains('calm'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  check(await calm(), 'calm picture follows reduce-motion');
  await page.evaluate(() => document.querySelector('input[name=calm][value="0"]').click());
  check(!(await calm()), 'calm picture can be switched off in the menu');
  await page.reload();
  check(
    !(await calm()) && (await page.isChecked('input[name=calm][value="0"]')),
    'calm setting is kept',
  );

  // restore from a code (dialog confirmed), then the page reloads with the saved progress
  page.once('dialog', (d) => d.accept());
  await page.evaluate(() => {
    document.getElementById('svI').value = 'rudi-abcd-2345';
    document.getElementById('svF').requestSubmit();
  });
  await page.waitForLoadState('load');
  await page.waitForTimeout(800);
  check(
    (await page.textContent('#stK')) === '1.234' &&
      (await page.evaluate(
        () => PID === '11111111-2222-4333-8444-555555555555' && nick === 'Rudi',
      )),
    'save code restores treats, player id and name',
  );

  // privacy: "Meine Daten löschen" (dialog confirmed) deletes in the database, then resets the device
  page.once('dialog', (d) => d.accept());
  await page.evaluate(() => {
    document.querySelector('input[name=calm][value="1"]').click();
    document.getElementById('prD').click();
  });
  await page.waitForLoadState('load');
  await page.waitForTimeout(800);
  check(
    (calls.rudi_forget || []).some((c) => c.p_player === '11111111-2222-4333-8444-555555555555') &&
      (await page.textContent('#stK')) === '0' &&
      (await page.evaluate(
        () => PID !== '11111111-2222-4333-8444-555555555555' && !nick && calm === 1,
      )),
    'delete my data: removed in the database and on the device, settings kept',
  );

  // easter egg: a tap wakes the sleeping Rudi above the version, he dozes off again
  await page.evaluate(() => document.getElementById('egg').click());
  const woke = await page.evaluate(() => document.getElementById('egg').classList.contains('up'));
  await page.waitForTimeout(1800);
  check(
    woke && !(await page.evaluate(() => document.getElementById('egg').classList.contains('up'))),
    'a tap wakes Rudi above the version, then he sleeps again',
  );

  check(external.length === 0, `no third-party requests ${external.join(', ')}`);
  check(missing.length === 0, `all files found ${missing.join(', ')}`);
  check(errors.length === 0, `no JavaScript errors ${errors.join(' | ')}`);
  await browser.close();
}

// Offline: first visit installs the service worker, then every request fails and the game
// must still load completely from its cache.
async function offline() {
  console.log('\n— Offline (service worker)');
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  let online = true;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (!online || url.origin !== HOST) return route.abort('internetdisconnected');
    const file = path.join(ROOT, url.pathname.slice(1) || 'index.html');
    return fs.existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${HOST}/`);
  await page.evaluate(() => navigator.serviceWorker.ready);
  check(
    await page.evaluate(async () => (await caches.keys()).length === 1),
    'service worker installed',
  );
  online = false;
  await page.reload();
  await page.waitForTimeout(800);
  check(
    await page.evaluate(() => typeof draw === 'function' && typeof ZN === 'object'),
    'game loads offline',
  );
  check(
    await page.evaluate(() => document.fonts.check('8px "Press Start 2P"')),
    'pixel font loads offline',
  );
  await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  check(
    (await page.evaluate(() => document.getElementById('screen').dataset.st)) === 'run',
    'round starts offline',
  );
  check(errors.length === 0, `no JavaScript errors ${errors.join(' | ')}`);
  await browser.close();
}

(async () => {
  await run('Desktop 1280×800', { viewport: { width: 1280, height: 800 } });
  await run('iPhone 13', { ...devices['iPhone 13'] });
  await run('Pixel 7 landscape', { ...devices['Pixel 7 landscape'] });
  await offline();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})();
