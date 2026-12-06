/*
 * Rudi Runs – audio: Web Audio sound effects and the chiptune sequencer.
 * Music is only scheduled while sound and music are on (saves CPU/battery). Also haptics (buzz).
 */
/* ---------- haptics ---------- */
// short vibrations on hits and power-ups; Android only (iOS Safari has no Vibration API)
const canBuzz = typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches;
let vib = store.get('rudiVib', 1);
function buzz(p) {
  if (canBuzz && vib && !demo) navigator.vibrate(p);
}
/* ---------- audio ---------- */
let AC = null,
  master,
  musicG,
  sfxG,
  noiseBuf,
  muted = !!store.get('rudiMute', false),
  musicOn = store.get('rudiMusic', true) !== false,
  seqT = 0,
  step = 0,
  nextNote = 0;
let unlocked = false,
  idleT = 0;
// iOS shows a media player on the lock screen while an AudioContext is open, so the context only
// exists while the game makes sound: closed when muted, paused, hidden and shortly after a round
function audioOff() {
  clearTimeout(idleT);
  musicStop();
  if (!AC) return;
  const a = AC;
  AC = null;
  unlocked = false;
  a.close().catch(() => {});
}
// outside a round (start, game over) the context closes once the last sound has faded
function audioIdle() {
  clearTimeout(idleT);
  idleT = setTimeout(() => {
    if (st !== 'run' && st !== 'dying') audioOff();
  }, 2500);
}
function audioInit() {
  if (muted) return;
  // iOS: 'ambient' = game sounds, no lock-screen media player, other music keeps playing
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
  } catch (e) {}
  audioIdle();
  if (AC) {
    if (AC.state !== 'running') AC.resume().catch(() => {});
    if (!unlocked) unlock();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    AC = null;
    return;
  }
  master = AC.createGain();
  master.gain.value = muted ? 0 : 0.7;
  master.connect(AC.destination);
  sfxG = AC.createGain();
  sfxG.gain.value = 0.55;
  sfxG.connect(master);
  musicG = AC.createGain();
  musicG.gain.value = musicOn ? 0.2 : 0;
  musicG.connect(master);
  if (AC.state !== 'running') AC.resume().catch(() => {});
  unlock();
  noiseBuf = AC.createBuffer(1, (AC.sampleRate * 0.5) | 0, AC.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// iOS unlocks audio with a sound started in a user gesture: a silent one-sample buffer
function unlock() {
  try {
    const s = AC.createBufferSource();
    s.buffer = AC.createBuffer(1, 1, 22050);
    s.connect(AC.destination);
    s.start(0);
    unlocked = true;
  } catch (e) {}
}
function toggleMute() {
  muted = !muted;
  store.set('rudiMute', muted);
  audioInit();
  sndUI();
}
function tone(f, dur, type, vol, slide, when, dest) {
  const t0 = when || AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(vol || 0.3, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g);
  g.connect(dest || sfxG);
  o.start(t0);
  o.stop(t0 + dur + 0.03);
}
function noise(dur, vol, fq, when, dest, type) {
  const t0 = when || AC.currentTime,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noiseBuf;
  f.type = type || 'highpass';
  f.frequency.value = fq || 5000;
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  s.connect(f);
  f.connect(g);
  g.connect(dest || sfxG);
  s.start(t0);
  s.stop(t0 + dur + 0.03);
}
const SFX = {
  // a small double bark (easter egg in the menu)
  wuff() {
    tone(420, 0.09, 'square', 0.14, 260);
    tone(470, 0.11, 'square', 0.14, 280, AC.currentTime + 0.16);
  },
  jump() {
    tone(330, 0.14, 'square', 0.16, 660);
  },
  dbl() {
    tone(520, 0.12, 'square', 0.14, 1040);
    tone(780, 0.1, 'triangle', 0.12, 1300, AC.currentTime + 0.05);
  },
  land() {
    noise(0.05, 0.06, 900, null, null, 'lowpass');
  },
  treat(c) {
    const f = 660 * Math.pow(1.1225, (c || 1) - 1);
    tone(f, 0.07, 'square', 0.12);
    tone(f * 1.5, 0.11, 'square', 0.1, null, AC.currentTime + 0.06);
  },
  ball() {
    [880, 1320, 1760].forEach((f, i) =>
      tone(f, 0.08, 'square', 0.11, null, AC.currentTime + i * 0.05),
    );
  },
  power() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      tone(f, 0.12, 'square', 0.12, null, AC.currentTime + i * 0.055),
    );
  },

  hit() {
    tone(320, 0.45, 'sawtooth', 0.28, 55);
    noise(0.35, 0.28, 700, null, null, 'lowpass');
    [392, 330, 262].forEach((f, i) =>
      tone(f, 0.22, 'triangle', 0.16, null, AC.currentTime + 0.35 + i * 0.18),
    );
  },
  shield() {
    tone(180, 0.22, 'square', 0.18, 420);
    noise(0.18, 0.14, 3000);
  },
  hurt() {
    tone(520, 0.12, 'square', 0.2, 260);
    tone(260, 0.22, 'sawtooth', 0.16, 120, AC.currentTime + 0.08);
    noise(0.15, 0.18, 1200, null, null, 'bandpass');
  },
  life() {
    [659, 880, 1319].forEach((f, i) =>
      tone(f, 0.14, 'triangle', 0.18, null, AC.currentTime + i * 0.07),
    );
  },
  smash() {
    noise(0.12, 0.18, 1800);
    tone(620, 0.1, 'square', 0.1, 200);
  },
  near() {
    tone(990, 0.05, 'square', 0.09);
    tone(1320, 0.08, 'square', 0.09, null, AC.currentTime + 0.05);
  },
  mission() {
    [784, 988, 1175, 1568].forEach((f, i) =>
      tone(f, 0.18, 'triangle', 0.18, null, AC.currentTime + i * 0.09),
    );
  },
  zone() {
    [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) =>
      tone(f, 0.13, 'square', 0.1, null, AC.currentTime + i * 0.075),
    );
  },
  // a place in the Top 10: a short fanfare, the last note held
  top() {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(f, i < 3 ? 0.09 : 0.45, 'square', 0.11, null, AC.currentTime + 0.25 + i * 0.09),
    );
  },
  start() {
    [523, 784, 1047].forEach((f, i) =>
      tone(f, 0.1, 'square', 0.12, null, AC.currentTime + i * 0.07),
    );
  },
};
function sfx(n, a) {
  if (AC && !muted && !demo && AC.state === 'running') {
    SFX[n](a);
    audioIdle();
  }
}
/* music: original 8-bar chiptunes, one style per kiez (melody, bass figure, drums, sound) */
const _ = null;
const MELS = [
  // 0: the Rudi theme
  [
    [4, _, 4, 2, 0, _, 2, 4],
    [5, _, 4, 2, 4, _, _, _],
    [4, _, 4, 2, 0, _, 2, 4],
    [2, _, 1, 2, 0, _, _, _],
    [7, _, 6, 4, 5, _, 4, 2],
    [4, _, 2, 4, 5, _, _, _],
    [7, _, 7, 8, 7, _, 5, 4],
    [2, _, 4, 1, 0, _, _, _],
  ],
  // 1: wide and airy, long notes
  [
    [4, _, _, _, 2, _, _, _],
    [0, _, _, _, _, _, 1, 2],
    [4, _, _, _, 5, _, 4, _],
    [2, _, _, _, _, _, _, _],
    [7, _, _, _, 6, _, _, _],
    [4, _, _, _, 5, _, 4, 2],
    [4, _, _, _, 2, _, _, _],
    [0, _, _, _, _, _, _, _],
  ],
  // 2: short driving riff
  [
    [0, 0, _, 0, 3, _, 2, _],
    [0, 0, _, 0, 4, _, 3, 2],
    [0, 0, _, 0, 3, _, 2, _],
    [5, _, 4, _, 3, _, 2, _],
    [0, 0, _, 0, 3, _, 2, _],
    [0, 0, _, 0, 4, _, 3, 2],
    [7, _, 5, _, 4, _, 3, _],
    [2, _, 3, _, 0, _, _, _],
  ],
  // 3: fanfare
  [
    [0, _, 0, 2, 4, _, 4, _],
    [7, _, _, _, 4, _, _, _],
    [5, _, 5, 4, 2, _, 4, _],
    [0, _, _, _, _, _, _, _],
    [4, _, 4, 5, 7, _, 7, _],
    [9, _, _, _, 7, _, _, _],
    [8, _, 7, 5, 4, _, 2, _],
    [7, _, _, _, _, _, _, _],
  ],
  // 4: jazzy line over ii-V-I
  [
    [4, _, 6, 5, 4, _, 2, _],
    [3, _, _, 1, 2, _, _, _],
    [0, _, 2, 4, 6, _, 5, _],
    [4, _, _, _, _, _, _, _],
    [7, 6, 4, _, 2, _, 1, _],
    [2, _, 4, _, _, _, _, _],
    [6, 5, 4, 2, 1, _, 3, _],
    [0, _, _, _, _, _, _, _],
  ],
];
const CHO = [0, 5, 3, 4, 0, 5, 3, 4],
  CHJ = [1, 4, 0, 5, 1, 4, 0, 0],
  MIN = [0, 2, 3, 5, 7, 8, 10],
  MAJ = [0, 2, 4, 5, 7, 9, 11],
  DOR = [0, 2, 3, 5, 7, 9, 10];
// mel: melody, bass: figure, kick: pattern, snare: backbeat | march | gated, hat: closed 16ths |
// open off-beats | ride, sw: swing, skank: off-beat chord stabs, crash: on every bar
const SONG = [
  // Kreuzberg: chiptune punk-pop, the Rudi theme
  {
    root: 57,
    sc: MIN,
    bpm: 128,
    lead: 'square',
    mel: 0,
    bass: 'oct',
    kick: 'half',
    snare: 'back',
    hat: 'c',
  },
  // Spreeufer: techno by the river, rolling bass and off-beat hats
  {
    root: 52,
    sc: MIN,
    bpm: 128,
    lead: 'sawtooth',
    mel: 2,
    bass: 'roll',
    kick: 'four',
    hat: 'open',
    clap: 1,
  },
  // Tempelhofer Feld: open sky, long notes, a light arpeggio
  {
    root: 55,
    sc: MAJ,
    bpm: 104,
    lead: 'triangle',
    mel: 1,
    bass: 'down',
    kick: 'one',
    hat: 'c',
    arp: 1,
  },
  // Alexanderplatz: busy city, fast with handclaps
  {
    root: 53,
    sc: MAJ,
    bpm: 136,
    lead: 'square',
    mel: 0,
    bass: 'oct',
    kick: 'half',
    snare: 'back',
    clap: 1,
    hat: 'c',
    arp: 1,
  },
  // Brandenburger Tor: fanfare and marching snare
  {
    root: 55,
    sc: MAJ,
    bpm: 112,
    lead: 'square',
    mel: 3,
    bass: 'down',
    kick: 'half',
    snare: 'march',
    bells: 1,
  },
  // Museumsinsel: swing, walking bass and ride cymbal
  {
    root: 50,
    sc: DOR,
    bpm: 100,
    lead: 'triangle',
    mel: 4,
    cho: CHJ,
    bass: 'walk',
    kick: 'one',
    hat: 'ride',
    sw: 0.33,
  },
  // East Side Gallery: fast punk, straight eighths and crash
  {
    root: 57,
    sc: MIN,
    bpm: 152,
    lead: 'square',
    mel: 2,
    bass: 'eighth',
    kick: 'rock',
    snare: 'back',
    hat: 'c',
    crash: 1,
  },
  // Mauerpark: ska from the karaoke amphitheatre, off-beat stabs
  {
    root: 60,
    sc: MAJ,
    bpm: 118,
    lead: 'square',
    mel: 0,
    bass: 'skank',
    kick: 'half',
    snare: 'back',
    hat: 'c',
    skank: 1,
  },
  // Potsdamer Platz: synthwave, gated snare and arpeggios
  {
    root: 54,
    sc: MIN,
    bpm: 112,
    lead: 'sawtooth',
    mel: 1,
    bass: 'eighth',
    kick: 'half',
    snare: 'gated',
    hat: 'c',
    arp: 1,
  },
  // Kurfürstendamm: disco glamour, octave bass and sparkle
  {
    root: 58,
    sc: MAJ,
    bpm: 124,
    lead: 'triangle',
    mel: 0,
    bass: 'disco',
    kick: 'four',
    snare: 'back',
    hat: 'open',
    bells: 1,
  },
];
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12),
  deg = (sg, d) => sg.root + sg.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
function kick(tt) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.frequency.setValueAtTime(140, tt);
  o.frequency.exponentialRampToValueAtTime(40, tt + 0.12);
  g.gain.setValueAtTime(0.5, tt);
  g.gain.exponentialRampToValueAtTime(0.001, tt + 0.14);
  o.connect(g);
  g.connect(musicG);
  o.start(tt);
  o.stop(tt + 0.16);
}
const KICK = { half: [0, 4], four: [0, 2, 4, 6], one: [0], rock: [0, 3, 4] };
function playStep(i, t0) {
  const sg = SONG[zIdx % NZ],
    bar = (i >> 3) % 8,
    e = i % 8,
    dur = 60 / sg.bpm / 2,
    cr = (sg.cho || CHO)[bar],
    mel = MELS[sg.mel][bar],
    // swing: off-beat eighths come late
    tt = t0 + (e % 2 && sg.sw ? dur * sg.sw : 0),
    lo = (d, o) => mf(deg(sg, d) + o);
  // lead: a note rings until the next one in its bar
  const n = mel[e];
  if (n != null) {
    let k = 1;
    while (e + k < 8 && mel[e + k] === null && k < 4) k++;
    const len = dur * (k > 1 ? k * 0.9 : 0.9),
      saw = sg.lead === 'sawtooth';
    tone(lo(n, 12), len, sg.lead, saw ? 0.07 : 0.16, null, tt, musicG);
    if (sg.lead === 'triangle') tone(lo(n, 24), len * 0.6, 'square', 0.03, null, tt, musicG);
  }
  // bass
  const b = sg.bass;
  if (b === 'oct') tone(lo(cr, e % 2 ? 0 : -12), dur * 0.9, 'triangle', 0.3, null, tt, musicG);
  else if (b === 'roll') {
    tone(lo(cr, -12), dur * 0.4, 'triangle', 0.3, null, tt, musicG);
    tone(lo(cr, -12), dur * 0.4, 'triangle', 0.22, null, tt + dur / 2, musicG);
  } else if (b === 'down') {
    if (e % 4 === 0) tone(lo(cr, -12), dur * 3.6, 'triangle', 0.3, null, tt, musicG);
  } else if (b === 'walk') {
    if (e % 2 === 0)
      tone(lo(cr + [0, 2, 4, 5][e >> 1], -12), dur * 1.8, 'triangle', 0.3, null, tt, musicG);
  } else if (b === 'eighth') tone(lo(cr, -12), dur * 0.8, 'triangle', 0.3, null, tt, musicG);
  else if (b === 'disco') {
    tone(lo(cr, -12), dur * 0.45, 'triangle', 0.3, null, tt, musicG);
    tone(lo(cr, 0), dur * 0.45, 'triangle', 0.24, null, tt + dur / 2, musicG);
  } else if (b === 'skank') {
    if (e === 0 || e === 3 || e === 4)
      tone(lo(cr, -12), dur * 1.4, 'triangle', 0.3, null, tt, musicG);
  }
  // chords: arpeggio or off-beat stabs
  if (sg.arp) {
    const ch = [cr, cr + 2, cr + 4, cr + 7];
    tone(lo(ch[e % 4], 12), dur * 0.45, 'square', 0.04, null, tt, musicG);
    tone(lo(ch[(e + 2) % 4], 12), dur * 0.45, 'square', 0.035, null, tt + dur / 2, musicG);
  }
  if (sg.skank && e % 2)
    for (const c of [cr, cr + 2, cr + 4])
      tone(lo(c, 12), dur * 0.3, 'square', 0.035, null, tt, musicG);
  // drums
  if (KICK[sg.kick].includes(e)) kick(tt);
  if (sg.snare === 'back' && e % 4 === 2) noise(0.12, 0.22, 1800, tt, musicG, 'bandpass');
  else if (sg.snare === 'gated' && e % 4 === 2) noise(0.24, 0.24, 1500, tt, musicG, 'bandpass');
  else if (sg.snare === 'march') {
    noise(0.06, e % 4 === 2 ? 0.22 : 0.1, 2200, tt, musicG, 'bandpass');
    if (e === 7) noise(0.05, 0.12, 2200, tt + dur / 2, musicG, 'bandpass');
  }
  if (sg.clap && e % 4 === 2) {
    noise(0.04, 0.16, 1200, tt, musicG, 'bandpass');
    noise(0.08, 0.14, 1200, tt + 0.012, musicG, 'bandpass');
  }
  if (sg.hat === 'c') noise(0.03, 0.06, 7000, tt, musicG);
  else if (sg.hat === 'open') {
    if (e % 2) noise(0.12, 0.08, 7000, tt, musicG);
  } else if (sg.hat === 'ride') {
    if (e % 2 === 0 || e % 4 === 3) noise(0.16, 0.05, 9000, tt, musicG);
  }
  if (sg.crash && e === 0 && bar % 2 === 0) noise(0.5, 0.1, 6000, tt, musicG);
  if (sg.bells) {
    noise(0.05, 0.07, 8500, tt + dur / 2, musicG);
    if (e % 2 === 0) tone(2637, 0.06, 'triangle', 0.03, null, tt, musicG);
  }
}
function sched() {
  if (!AC || AC.state !== 'running') return;
  if (nextNote < AC.currentTime) nextNote = AC.currentTime + 0.05;
  while (nextNote < AC.currentTime + 0.2) {
    playStep(step, nextNote);
    nextNote += 60 / SONG[zIdx % NZ].bpm / 2;
    step++;
  }
}
function musicStart() {
  if (!AC || seqT || muted || !musicOn) return;
  nextNote = AC.currentTime + 0.08;
  seqT = setInterval(sched, 40);
  sched();
}
function musicStop() {
  clearInterval(seqT);
  seqT = 0;
}
function sndUI() {
  const a = $('tS'),
    b = $('tM');
  a.setAttribute('aria-pressed', !muted);
  a.setAttribute('aria-label', muted ? 'Sound einschalten' : 'Sound ausschalten');
  b.setAttribute('aria-pressed', musicOn);
  b.setAttribute('aria-label', musicOn ? 'Musik ausschalten' : 'Musik einschalten');
  b.disabled = muted;
  if (muted) audioOff();
  if (AC) {
    master.gain.setTargetAtTime(muted ? 0 : 0.7, AC.currentTime, 0.03);
    musicG.gain.setTargetAtTime(musicOn ? 0.2 : 0, AC.currentTime, 0.03);
  }
  if (st === 'run') {
    if (muted || !musicOn) musicStop();
    else musicStart();
  }
}
