/*
 * Rudi Runs – cloud save: progress (treats, records, outfit, missions, name) is backed up in
 * Supabase under a private 8-character code. Entering the code after a reinstall or on another
 * device restores it, together with the player id of the leaderboard (supabase/schema.sql).
 */
const CODE_AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0, 1: easy to copy by hand
let saveCode = String(store.get('rudiCode', '') || '');
if (!/^[A-Z2-9]{8}$/.test(saveCode)) {
  saveCode = '';
  while (saveCode.length < 8)
    for (const b of crypto.getRandomValues(new Uint8Array(16)))
      if (b < 248 && saveCode.length < 8) saveCode += CODE_AB[b % 31];
  store.set('rudiCode', saveCode);
}
const fmtCode = (c) => 'RUDI-' + c.slice(0, 4) + '-' + c.slice(4);
const svM = $('svM');
$('svC').textContent = fmtCode(saveCode);

const saveData = () => JSON.stringify({ v: 1, bank, best, bestD, fit, mis: act, mb: mBest, nick });
let saveT = 0;
// called after every change worth keeping; sends at most once per change, a moment later
function cloudSave(wait = 1500) {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    const d = saveData();
    if ((!bank && !best) || d === store.get('rudiSaved', '') || navigator.onLine === false) return;
    try {
      await sbFetch('rpc/rudi_save', { p_player: PID, p_code: saveCode, p_data: JSON.parse(d) });
      store.set('rudiSaved', d);
    } catch (e) {
      if (e.message === 'too_fast') cloudSave(4000);
    }
  }, wait);
}
addEventListener('online', () => cloudSave());

$('svCp').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(fmtCode(saveCode));
    svM.textContent = 'Code kopiert.';
  } catch (e) {
    svM.textContent = 'Kopieren ging nicht – bitte abschreiben.';
  }
});
$('svF').addEventListener('submit', async (e) => {
  e.preventDefault();
  const c = $('svI')
    .value.toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^RUDI/, '');
  if (!/^[A-Z2-9]{8}$/.test(c)) return (svM.textContent = 'Der Code hat die Form RUDI-XXXX-XXXX.');
  if (c === saveCode) return (svM.textContent = 'Das ist schon dein Code.');
  svM.textContent = 'Lädt …';
  let d;
  try {
    d = await sbFetch('rpc/rudi_load', { p_code: c });
  } catch (er) {
    return (svM.textContent = 'Gerade keine Verbindung – versuch es gleich nochmal.');
  }
  if (!d || !/^[0-9a-f-]{36}$/.test(d.pid)) return (svM.textContent = 'Diesen Code gibt es nicht.');
  const n = Math.max(bank, Number(d.bank) | 0);
  if (!confirm('Spielstand mit ' + fmt(n) + ' Leckerlis laden?')) {
    svM.textContent = '';
    return;
  }
  // keep whatever is higher; the restored device takes over code, player id and name.
  // Outfit and missions are checked again on start (js/game/hud.js).
  store.set('rudiBank', n);
  store.set('rudiBest', Math.max(best, Number(d.best) | 0));
  store.set('rudiBestD', Math.max(bestD, Number(d.bestD) | 0));
  if (typeof d.fit === 'string') store.set('rudiFit', d.fit);
  if (Array.isArray(d.mis)) store.set('rudiMis', d.mis);
  if (d.mb && typeof d.mb === 'object' && !Array.isArray(d.mb)) store.set('rudiMisB', d.mb);
  if (typeof d.nick === 'string' && d.nick) store.set('rudiNick', cleanNick(d.nick));
  store.set('rudiPid', d.pid);
  store.set('rudiCode', c);
  store.set('rudiSaved', null);
  location.reload();
});
// privacy: deletes everything stored for this player, in the database and on this device (records,
// treats, outfit, name, player id, save code); settings such as sound and frame rate stay
$('prD').addEventListener('click', async () => {
  const prM = $('prM');
  if (
    !confirm(
      'Deine Einträge in der Bestenliste und dein Spielstand werden gelöscht, auch auf diesem Gerät. Fortfahren?',
    )
  )
    return;
  clearTimeout(saveT);
  prM.textContent = 'Wird gelöscht …';
  try {
    await sbFetch('rpc/rudi_forget', { p_player: PID });
  } catch (e) {
    return (prM.textContent = 'Gerade keine Verbindung – versuch es gleich nochmal.');
  }
  for (const k of [
    'Bank',
    'Best',
    'BestD',
    'Fit',
    'FitSeen',
    'Mis',
    'MisB',
    'Nick',
    'Pid',
    'Code',
    'Saved',
    'LbPend',
  ])
    try {
      localStorage.removeItem('rudi' + k);
    } catch (e) {}
  location.reload();
});
cloudSave(3000);
