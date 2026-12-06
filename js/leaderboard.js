/*
 * Rudi Runs – leaderboard: Supabase REST calls (read top 10, submit runs via rudi_run RPC),
 * offline queue for unsent records and the name prompt in the game-over overlay.
 * The publishable key is meant to be public; the database only allows reads + the RPCs.
 */
/* ---------- shared leaderboard (Supabase) ---------- */
const SB = 'https://jdjnncjrrreseqxyvyrp.supabase.co/rest/v1/',
  SBK = 'sb_publishable_q9kQ-4MEhCpaHnJZtimiZw_NQ8ZVIKu',
  SBH = { apikey: SBK, 'Content-Type': 'application/json' };
// one call to Supabase: a GET of `path`, or a POST of `body` as JSON. Gives up after 10 s, so a
// hanging request never blocks later ones; throws with the database's reason (e.g. "too_fast")
async function sbFetch(path, body) {
  const ac = new AbortController(),
    tm = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(SB + path, {
      headers: SBH,
      signal: ac.signal,
      ...(body === undefined
        ? { cache: 'no-store' }
        : { method: 'POST', body: JSON.stringify(body) }),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || String(r.status));
    return await r.json();
  } finally {
    clearTimeout(tm);
  }
}
let lbBusy = false,
  lbRows = null,
  // when the list was last loaded, and the run of the round that just ended
  lbAt = 0,
  lbLast = '',
  nick = String(store.get('rudiNick', '') || '').slice(0, 14);
const uuid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
      );
let PID = String(store.get('rudiPid', '') || '');
if (!/^[0-9a-f-]{36}$/.test(PID)) {
  PID = uuid();
  store.set('rudiPid', PID);
}
const lbL = $('lbL'),
  lbM = $('lbM'),
  lbS = $('lbS'),
  ZNM = ZN.map((z) => z.n);
const cleanNick = (v) =>
  String(v || '')
    .replace(/[^\p{L}\p{N} .\-_]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
function lbRender(rows) {
  lbL.textContent = '';
  const el = (t, c, v) => {
    const e = document.createElement(t);
    e.className = c;
    e.textContent = v;
    return e;
  };
  rows.forEach((v, i) => {
    const sc = Number(v.score) | 0,
      li = el('li', '', '');
    li.append(
      el('b', '', String(i + 1)),
      el('span', 'n', cleanNick(v.nick) || '–'),
      el('span', 'z', ZNM[(((Number(v.zone) | 0) % NZ) + NZ) % NZ]),
      el('span', 'p', fmt(sc)),
    );
    lbL.append(li);
  });
  for (let i = rows.length; i < 10; i++) {
    const li = el('li', 'free', '');
    li.append(
      el('b', '', String(i + 1)),
      el('span', 'n', i ? 'noch frei' : 'noch frei – hol dir Platz 1!'),
    );
    lbL.append(li);
  }
}
// the player's own record above the list: its place in it, the place it would reach (not sent,
// e.g. from before the name), or how far it is to place 10
function lbMe() {
  const rows = lbRows || [],
    pl = rows.filter((r) => (Number(r.score) | 0) > best).length + 1,
    mine = rows.some((r) => (Number(r.score) | 0) === best && nick && cleanNick(r.nick) === nick);
  $('lbMeB').textContent = fmt(best);
  $('lbMeR').textContent = !best
    ? 'Noch keiner – lauf los!'
    : !lbRows
      ? ''
      : pl > 10
        ? 'noch ' + fmt((Number(rows[9].score) | 0) - best + 1) + ' bis Platz 10'
        : (mine ? 'Platz ' : 'reicht für Platz ') + pl;
}
async function lbLoad() {
  try {
    lbRows = await sbFetch(
      'rudi_runs?select=id,nick,score,zone&order=score.desc,created_at.asc&limit=10',
    );
    lbAt = Date.now();
    lbRender(lbRows);
    lbMe();
    lbS.textContent = '';
  } catch (e) {
    lbS.textContent = 'gerade nicht erreichbar';
  }
}
// reloads the list only when it is older than `age` ms (menu, return to the app)
function lbFresh(age) {
  if (Date.now() - lbAt > age) lbLoad();
}
// every round registers its run id with the database first (rudi_start), which notes the time:
// only rounds it knows reach the Top 10, checked against how long they ran (supabase/schema.sql).
// runOK: null while the call is under way, then true or false (offline, no connection)
let runId = '',
  runOK = null;
function lbStart() {
  const id = (runId = uuid());
  runOK = null;
  if (navigator.onLine === false) return (runOK = false);
  sbFetch('rpc/rudi_start', { p_player: PID, p_run: id }).then(
    () => id === runId && (runOK = true),
    () => id === runId && (runOK = false),
  );
}
// would this score make the Top 10? (unknown list: let the database decide)
const lbFits = (sc) =>
  sc > 0 && (!lbRows || lbRows.length < 10 || sc > (Number(lbRows[9].score) | 0));
// the database names the reason of a refusal (e.g. "implausible"), see supabase/schema.sql
const lbCall = (p) =>
  sbFetch('rpc/rudi_run', {
    p_player: PID,
    p_nick: nick,
    p_score: p.sc,
    p_zone: p.zone,
    p_treats: p.treats,
    p_run: p.run,
  });
/* runs not sent yet (no name, offline) wait in rudiLbPend, best first, at most 5 */
function lbPend() {
  const p = store.get('rudiLbPend', null);
  if (!p) return [];
  // up to 1.6.8 a single object without run id
  return (Array.isArray(p) ? p : [p]).map((q) => ({ ...q, run: q.run || uuid() }));
}
function lbQueue(sc, zone, treats) {
  if (!lbFits(sc) || runOK === false) return '';
  const q = lbPend(),
    run = runId;
  q.push({ sc, zone, treats, run });
  q.sort((a, b) => b.sc - a.sc);
  store.set('rudiLbPend', q.slice(0, 5));
  return run;
}
function lbDrop(run) {
  const q = lbPend().filter((p) => p.run !== run);
  store.set('rudiLbPend', q.length ? q : null);
}
// every run that makes the Top 10 becomes its own entry; sent only with a name. Below the
// game-over title: how far the run is from the Top 10, or why it does not count
function lbSubmit(sc, zone, treats) {
  ovRk.hidden = true;
  lbLast = lbQueue(sc, zone, treats);
  const r10 = lbRows && lbRows.length >= 10 ? Number(lbRows[9].score) | 0 : 0;
  ovR.textContent =
    sc > 0 && lbFits(sc) && runOK === false
      ? 'Ohne Verbindung gestartet – zählt nicht für die Top 10'
      : r10 && sc <= r10
        ? 'Noch ' + fmt(r10 - sc + 1) + ' Punkte bis in die Top 10'
        : '';
  lbRetry();
}
async function lbRetry() {
  if (lbBusy || !nick || navigator.onLine === false) return;
  lbBusy = true;
  let sent = false;
  for (let q = lbPend(); q.length; q = lbPend()) {
    const p = q[0];
    // keep a generated run id, so a resend after a lost answer is recognised
    store.set('rudiLbPend', q);
    try {
      const res = await lbCall(p);
      lbDrop(p.run);
      sent = true;
      lbM.textContent = '';
      if (res && res.rank > 0) {
        // the round that just ended: its place lands as a third number beside points and treats,
        // with a fanfare, a happy Rudi and, unless it is a record, a title to match (the overlay
        // covers the banners); runs sent later (offline, during a round) get a banner
        if (st === 'over' && p.run === lbLast) {
          ovRk.firstChild.textContent = '#' + res.rank;
          ovRk.hidden = false;
          if (!$('ovG').classList.contains('rec')) ovT.textContent = 'Ab in die Top 10!';
          heroMood('joy');
          sfx('top');
          buzz([30, 60, 30, 60, 80]);
        } else banner('Bestenliste', 'Platz ' + res.rank + ' mit ' + fmt(p.sc) + ' Punkten');
      }
    } catch (e) {
      if (e.message === 'too_fast') {
        await new Promise((f) => setTimeout(f, 3200));
        continue;
      }
      if (['implausible', 'invalid', 'no_start'].includes(e.message)) {
        // refused for good: never resend it
        lbDrop(p.run);
        lbM.textContent = 'Dieser Lauf wurde von der Bestenliste nicht angenommen.';
        continue;
      }
      lbM.textContent = 'Dein Lauf wird nachgereicht, sobald die Verbindung wieder steht.';
      break;
    }
  }
  lbBusy = false;
  if (sent) lbLoad();
}
addEventListener('online', lbRetry);
/* name prompt in game-over overlay: pend = a Top-10 run is waiting for a name */
const ovR = $('ovR'),
  nf = $('nf'),
  nfI = $('nfI'),
  nfS = $('nfS'),
  ovRk = $('ovRk'),
  svNI = $('svNI'),
  svNM = $('svNM'),
  ovMh = $('ovMh'),
  shr = $('shr');
let pend = false;
svNI.value = nick;
function nfShow() {
  nf.hidden = false;
  ovMh.hidden = ovM.hidden = ovC.hidden = shr.hidden = $('ovS').hidden = true;
  if (matchMedia('(pointer:fine)').matches) nfI.focus({ preventScroll: true });
}
function nfDone() {
  nf.hidden = true;
  nfI.blur();
  ovMh.hidden = ovM.hidden = ovC.hidden = shr.hidden = $('ovS').hidden = false;
  lock = Math.max(lock, performance.now() + 400);
  pend = false;
  lbRetry();
}
nf.addEventListener('pointerdown', (e) => e.stopPropagation());
// a new name applies to later runs; entries keep the name they were set under. Asked for
// after the first Top-10 run, changed in the menu under "Spielstand"
function setNick(v) {
  nick = svNI.value = v;
  store.set('rudiNick', v);
  cloudSave();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
nf.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = cleanNick(nfI.value);
  if (v) setNick(v);
  nfDone();
});
nfS.addEventListener('click', nfDone);
$('svN').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = cleanNick(svNI.value);
  svNI.blur();
  if (!v) return (svNM.textContent = 'Bitte gib einen Namen ein.');
  if (v === nick) return (svNM.textContent = 'So heißt du schon.');
  setNick(v);
  lbMe();
  lbRetry();
  svNM.textContent = 'Gespeichert. Neue Einträge in der Top 10 stehen unter „' + v + '“.';
});
lbS.textContent = 'lädt …';
lbMe();
lbLoad();
lbRetry();
// back in the foreground: reload the list only when it is older than a minute
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) lbFresh(60000);
});
