/*
 * Rudi Runs – leaderboard: Supabase REST calls (read top 10, submit via rudi_submit RPC),
 * offline queue for unsent records and the name prompt in the game-over overlay.
 * The publishable key is meant to be public; the database only allows reads + the RPCs.
 */
/* ---------- shared leaderboard (Supabase) ---------- */
const SB = 'https://jdjnncjrrreseqxyvyrp.supabase.co/rest/v1/',
  SBK = 'sb_publishable_q9kQ-4MEhCpaHnJZtimiZw_NQ8ZVIKu',
  SBH = { apikey: SBK, 'Content-Type': 'application/json' };
let myBest = Number(store.get('rudiLbBest', 0)) | 0,
  lbBusy = false,
  nick = String(store.get('rudiNick', '') || '').slice(0, 14);
let PID = String(store.get('rudiPid', '') || '');
if (!/^[0-9a-f-]{36}$/.test(PID)) {
  PID = crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16),
      );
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
  let mine = false;
  rows.forEach((v, i) => {
    const nm = cleanNick(v.nick) || '–',
      pts = (Number(v.best) | 0).toLocaleString('de-DE'),
      me = !mine && myBest > 0 && !!nick && (v.best | 0) === myBest && cleanNick(v.nick) === nick;
    if (me) mine = true;
    const li = el('li', me ? 'me' : '', '');
    li.append(
      el('b', '', String(i + 1)),
      el('span', 'n', nm),
      el('span', 'z', ZNM[(((Number(v.zone) | 0) % NZ) + NZ) % NZ]),
      el('span', 'p', pts),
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
      SB + 'rudi_scores?select=nick,best,zone&order=best.desc,updated_at.asc&limit=10',
      { headers: SBH, signal: ac.signal, cache: 'no-store' },
    );
    clearTimeout(t);
    if (!r.ok) throw 0;
    lbRender(await r.json());
    lbS.textContent = 'live';
  } catch (e) {
    lbS.textContent = 'gerade nicht erreichbar';
  }
}
async function lbCall(sc, zone, treats) {
  const r = await fetch(SB + 'rpc/rudi_submit', {
    method: 'POST',
    headers: SBH,
    body: JSON.stringify({
      p_player: PID,
      p_nick: nick,
      p_score: sc,
      p_zone: zone,
      p_treats: treats,
    }),
  });
  // the database names the reason (e.g. "implausible"), see supabase/schema.sql
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || String(r.status));
  return Number(await r.json()) | 0;
}
/* unsent records are kept in rudiLbPend and retried on load / when back online */
function lbQueue(sc, zone, treats) {
  const p = store.get('rudiLbPend', null);
  if (!p || p.sc < sc) store.set('rudiLbPend', { sc, zone, treats });
}
// records are only sent with a name; without one they wait locally until a name is entered
async function lbSubmit(sc, zone, treats) {
  if (sc <= myBest) return;
  if (lbBusy || !nick) return lbQueue(sc, zone, treats);
  lbBusy = true;
  try {
    myBest = await lbCall(sc, zone, treats);
    store.set('rudiLbBest', myBest);
    const p = store.get('rudiLbPend', null);
    if (p && p.sc <= myBest) store.set('rudiLbPend', null);
    lbM.textContent = '';
    banner('Bestenliste', 'Neuer persönlicher Rekord eingetragen: ' + sc.toLocaleString('de-DE'));
    lbLoad();
  } catch (e) {
    if (e.message === 'implausible') {
      // refused for good: never resend it
      const p = store.get('rudiLbPend', null);
      if (p && p.sc <= sc) store.set('rudiLbPend', null);
      lbM.textContent = 'Dieser Rekord wurde von der Bestenliste nicht angenommen.';
    } else {
      lbQueue(sc, zone, treats);
      lbM.textContent = 'Dein Rekord wird nachgereicht, sobald die Verbindung wieder steht.';
    }
  }
  lbBusy = false;
  if (myBest >= sc) lbRetry();
}
function lbRetry() {
  const p = store.get('rudiLbPend', null);
  if (p && (Number(p.sc) | 0) <= myBest) {
    store.set('rudiLbPend', null);
    return;
  }
  if (p && nick && !lbBusy && navigator.onLine !== false)
    lbSubmit(Number(p.sc) | 0, Number(p.zone) | 0, Number(p.treats) | 0);
}
/* align the local best with the server (e.g. after an entry was removed), then resend pending records */
async function lbSync() {
  if (myBest > 0)
    try {
      const r = await fetch(SB + 'rpc/rudi_best', {
        method: 'POST',
        headers: SBH,
        body: JSON.stringify({ p_player: PID }),
      });
      if (r.ok) {
        const b = Number(await r.json()) | 0;
        if (b < myBest) {
          myBest = b;
          store.set('rudiLbBest', b);
        }
      }
    } catch (e) {}
  lbRetry();
}
addEventListener('online', lbRetry);
/* name prompt in game-over overlay: pend = record waiting for a name */
const nf = $('nf'),
  nfI = $('nfI'),
  nfS = $('nfS'),
  nfC = $('nfC'),
  nfN = $('nfN'),
  ovMh = $('ovMh');
let pend = null;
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
  if (pend) {
    const p = pend;
    pend = null;
    lbSubmit(p.sc, p.zone, p.treats);
  } else lbRetry();
}
for (const el of [nf, nfC]) el.addEventListener('pointerdown', (e) => e.stopPropagation());
nf.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = cleanNick(nfI.value),
    ch = !!v && v !== nick;
  if (v) {
    nick = v;
    store.set('rudiNick', v);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  const rename = ch && !pend && myBest > 0;
  nfDone();
  if (rename && !lbBusy) {
    lbBusy = true;
    for (let k = 0; k < 2; k++) {
      try {
        await lbCall(0, 0, 0);
        lbM.textContent = '';
        lbLoad();
        break;
      } catch (er) {
        if (k)
          lbM.textContent = 'Name konnte gerade nicht geändert werden – versuch es gleich nochmal.';
        else await new Promise((f) => setTimeout(f, 3200));
      }
    }
    lbBusy = false;
  }
});
nfS.addEventListener('click', nfDone);
$('nfE').addEventListener('click', nfShow);
lbS.textContent = 'lädt …';
lbLoad();
lbSync();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) lbLoad();
});
