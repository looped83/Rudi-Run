/*
 * Rudi Runs – leaderboard: Supabase REST calls (read top 10, submit runs via rudi_run RPC),
 * offline queue for unsent records and the name prompt in the game-over overlay.
 * The publishable key is meant to be public; the database only allows reads + the RPCs.
 */
/* ---------- shared leaderboard (Supabase) ---------- */
const SB = 'https://jdjnncjrrreseqxyvyrp.supabase.co/rest/v1/',
  SBK = 'sb_publishable_q9kQ-4MEhCpaHnJZtimiZw_NQ8ZVIKu',
  SBH = { apikey: SBK, 'Content-Type': 'application/json' };
// legacy (up to 1.6.8): the personal best, used to mark migrated entries as mine
const myBest = Number(store.get('rudiLbBest', 0)) | 0;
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
// ids of my own entries, to highlight them in the list
const mine = new Set(store.get('rudiMine', []));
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
      me =
        mine.has(Number(v.id)) ||
        (myBest > 0 && !!nick && sc === myBest && cleanNick(v.nick) === nick);
    const li = el('li', me ? 'me' : '', '');
    li.append(
      el('b', '', String(i + 1)),
      el('span', 'n', cleanNick(v.nick) || '–'),
      el('span', 'z', ZNM[(((Number(v.zone) | 0) % NZ) + NZ) % NZ]),
      el('span', 'p', sc.toLocaleString('de-DE')),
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
async function lbLoad() {
  try {
    const ac = new AbortController(),
      t = setTimeout(() => ac.abort(), 10000);
    const r = await fetch(
      SB + 'rudi_runs?select=id,nick,score,zone&order=score.desc,created_at.asc&limit=10',
      { headers: SBH, signal: ac.signal, cache: 'no-store' },
    );
    clearTimeout(t);
    if (!r.ok) throw 0;
    lbRows = await r.json();
    lbAt = Date.now();
    lbRender(lbRows);
    lbS.textContent = 'live';
  } catch (e) {
    lbS.textContent = 'gerade nicht erreichbar';
  }
}
// would this score make the Top 10? (unknown list: let the database decide)
const lbFits = (sc) =>
  sc > 0 && (!lbRows || lbRows.length < 10 || sc > (Number(lbRows[9].score) | 0));
async function lbCall(p) {
  const r = await fetch(SB + 'rpc/rudi_run', {
    method: 'POST',
    headers: SBH,
    body: JSON.stringify({
      p_player: PID,
      p_nick: nick,
      p_score: p.sc,
      p_zone: p.zone,
      p_treats: p.treats,
      p_run: p.run,
    }),
  });
  // the database names the reason (e.g. "implausible"), see supabase/schema.sql
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || String(r.status));
  return r.json();
}
/* runs not sent yet (no name, offline) wait in rudiLbPend, best first, at most 5 */
function lbPend() {
  const p = store.get('rudiLbPend', null);
  if (!p) return [];
  // up to 1.6.8 a single object without run id
  return (Array.isArray(p) ? p : [p]).map((q) => ({ ...q, run: q.run || uuid() }));
}
function lbQueue(sc, zone, treats) {
  if (!lbFits(sc)) return '';
  const q = lbPend(),
    run = uuid();
  q.push({ sc, zone, treats, run });
  q.sort((a, b) => b.sc - a.sc);
  store.set('rudiLbPend', q.slice(0, 5));
  return run;
}
function lbDrop(run) {
  const q = lbPend().filter((p) => p.run !== run);
  store.set('rudiLbPend', q.length ? q : null);
}
// every run that makes the Top 10 becomes its own entry; sent only with a name
function lbSubmit(sc, zone, treats) {
  nfR.textContent = '';
  lbLast = lbQueue(sc, zone, treats);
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
        mine.add(Number(res.id));
        store.set('rudiMine', [...mine].slice(-30));
        cloudSave();
        // the round that just ended: its place shows on the game-over screen, which covers
        // the banners; runs sent later (offline, during a round) get a banner
        if (st === 'over' && p.run === lbLast) nfR.textContent = ' auf Platz ' + res.rank;
        else
          banner(
            'Bestenliste',
            'Platz ' + res.rank + ' mit ' + p.sc.toLocaleString('de-DE') + ' Punkten',
          );
      }
    } catch (e) {
      if (e.message === 'too_fast') {
        await new Promise((f) => setTimeout(f, 3200));
        continue;
      }
      if (e.message === 'implausible' || e.message === 'invalid') {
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
const nf = $('nf'),
  nfI = $('nfI'),
  nfS = $('nfS'),
  nfC = $('nfC'),
  nfN = $('nfN'),
  nfR = $('nfR'),
  ovMh = $('ovMh');
let pend = false;
function nfShow() {
  nfI.value = nick;
  nfS.textContent = pend ? 'Überspringen' : 'Abbrechen';
  nf.hidden = false;
  nfC.hidden = ovMh.hidden = ovM.hidden = ovC.hidden = $('ovS').hidden = true;
  if (matchMedia('(pointer:fine)').matches) nfI.focus({ preventScroll: true });
}
function nfDone() {
  nf.hidden = true;
  nfI.blur();
  nfN.textContent = nick;
  nfC.hidden = !nick;
  ovMh.hidden = ovM.hidden = ovC.hidden = $('ovS').hidden = false;
  lock = Math.max(lock, performance.now() + 400);
  pend = false;
  lbRetry();
}
for (const el of [nf, nfC]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
// a new name applies to later runs; entries keep the name they were set under
nf.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = cleanNick(nfI.value);
  if (v) {
    nick = v;
    store.set('rudiNick', v);
    cloudSave();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  nfDone();
});
nfS.addEventListener('click', nfDone);
$('nfE').addEventListener('click', nfShow);
lbS.textContent = 'lädt …';
lbLoad();
lbRetry();
// back in the foreground: reload the list only when it is older than a minute
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() - lbAt > 60000) lbLoad();
});
