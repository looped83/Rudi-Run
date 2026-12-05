/*
 * Rudi-Run – audio: Web Audio sound effects and the chiptune sequencer.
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
    if (!unlocked) {
      try {
        const b = AC.createBuffer(1, 1, 22050),
          s = AC.createBufferSource();
        s.buffer = b;
        s.connect(AC.destination);
        s.start(0);
        unlocked = true;
      } catch (e) {}
    }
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
  try {
    const b = AC.createBuffer(1, 1, 22050),
      s = AC.createBufferSource();
    s.buffer = b;
    s.connect(AC.destination);
    s.start(0);
    unlocked = true;
  } catch (e) {}
  noiseBuf = AC.createBuffer(1, (AC.sampleRate * 0.5) | 0, AC.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
/* music: original 8-bar chiptune, one mood per kiez */
const MEL = [
  [4, null, 4, 2, 0, null, 2, 4],
  [5, null, 4, 2, 4, null, null, null],
  [4, null, 4, 2, 0, null, 2, 4],
  [2, null, 1, 2, 0, null, null, null],
  [7, null, 6, 4, 5, null, 4, 2],
  [4, null, 2, 4, 5, null, null, null],
  [7, null, 7, 8, 7, null, 5, 4],
  [2, null, 4, 1, 0, null, null, null],
];
const CHO = [0, 5, 3, 4, 0, 5, 3, 4],
  MIN = [0, 2, 3, 5, 7, 8, 10],
  MAJ = [0, 2, 4, 5, 7, 9, 11];
const SONG = [
  { root: 57, sc: MIN, bpm: 128, lead: 'square', snare: 1, arp: 0, bells: 0 },
  { root: 52, sc: MIN, bpm: 108, lead: 'triangle', snare: 0, arp: 1, bells: 0 },
  { root: 55, sc: MAJ, bpm: 124, lead: 'square', snare: 1, arp: 1, bells: 0 },
  { root: 53, sc: MAJ, bpm: 136, lead: 'triangle', snare: 1, arp: 0, bells: 1 },
  { root: 55, sc: MAJ, bpm: 116, lead: 'triangle', snare: 0, arp: 1, bells: 1 },
  { root: 50, sc: MIN, bpm: 104, lead: 'triangle', snare: 0, arp: 1, bells: 1 },
  { root: 57, sc: MIN, bpm: 132, lead: 'square', snare: 1, arp: 1, bells: 0 },
  { root: 60, sc: MAJ, bpm: 120, lead: 'square', snare: 1, arp: 0, bells: 0 },
  { root: 54, sc: MIN, bpm: 140, lead: 'square', snare: 1, arp: 1, bells: 0 },
  { root: 58, sc: MAJ, bpm: 128, lead: 'triangle', snare: 1, arp: 0, bells: 1 },
];
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12),
  deg = (sg, d) => sg.root + sg.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
function playStep(i, tt) {
  const sg = SONG[zIdx % NZ],
    bar = (i >> 3) % 8,
    e = i % 8,
    dur = 60 / sg.bpm / 2,
    cr = CHO[bar];
  const n = MEL[bar][e];
  if (n != null) {
    const len = MEL[bar][e + 1] === null ? dur * 1.8 : dur * 0.9;
    tone(mf(deg(sg, n) + 12), len, sg.lead, 0.16, null, tt, musicG);
    if (sg.lead === 'triangle')
      tone(mf(deg(sg, n) + 24), len * 0.6, 'square', 0.03, null, tt, musicG);
  }
  tone(mf(deg(sg, cr) - 12 + (e % 2 ? 12 : 0)), dur * 0.9, 'triangle', 0.3, null, tt, musicG);
  if (sg.arp) {
    const ch = [cr, cr + 2, cr + 4, cr + 7];
    tone(mf(deg(sg, ch[e % 4]) + 12), dur * 0.45, 'square', 0.04, null, tt, musicG);
    tone(
      mf(deg(sg, ch[(e + 2) % 4]) + 12),
      dur * 0.45,
      'square',
      0.035,
      null,
      tt + dur / 2,
      musicG,
    );
  }
  if (e % 4 === 0) {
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
  if (sg.snare && e % 4 === 2) noise(0.12, 0.22, 1800, tt, musicG, 'bandpass');
  noise(0.03, 0.06, 7000, tt, musicG);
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
