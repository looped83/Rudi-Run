/*
 * Rudi Runs – obstacles: palettes, static HD sprites (SPR) and obstacle types (OB)
 * with hitboxes, spawn and update logic.
 */
/* ---------- HD obstacles ---------- */
const SNW = '#e8ecff',
  OK_ = '#24150c';
const PTONNE = ['#f07f1d', '#c25e0c', '#33343f', '#111111', '#8a8cab', '#ffffff', SNW];
const PPOLL = ['#2f5a46', '#c9ccd6', SNW, '#1d3a2e'];
const PSCOOT = ['#20222e', '#3a3d4e', '#3cc28a', '#111111', '#8a8cab', '#ffffff', SNW];
const PKISTE = ['#e8c02c', '#2f8f4a', '#1a3d22', '#8a6d10', '#5a3a1a', '#d8d4c4', '#4fb06a'];
const PBAKE = ['#1a1a1a', '#e9e3d3', '#d8343a', '#c99a1a', '#ffcc33'];
const PBANK = ['#6a4a3a', '#4a3020', '#2a2a3a', SNW];
const PGRILL = ['#20222e', '#3a3d4e', '#8a8cab', '#c98a5a'];
const PBAUM = ['#1f5a3c', '#2a6a48', '#8a4a22', '#ffd27a', SNW, '#5a2a12'];
const PBECH = ['#c84a4a', '#f2ede4', '#8a2a2a'];
const PTAUBE = [
  '#8b8fa3',
  '#9aa0b6',
  '#6fa58f',
  '#a07fc0',
  '#e8b177',
  '#e25b3b',
  '#6b6f85',
  '#4b4f63',
  '#d88a8a',
];
const PKRAHE = ['#1c1c28', '#2a2a3e', '#4a4a55', '#ffe066', '#3a3a50'];
const PENTE = [
  '#8a7a5a',
  '#6a5a42',
  '#7a4a3a',
  '#2f6b55',
  '#4fa080',
  '#ffffff',
  '#ffb02e',
  '#2a2a2a',
  '#ff8a2e',
  '#111111',
];
const PKATZE = ['#2b2b3a', '#3c3c50', '#ffe066', '#111111', '#ff7a8a', '#4a4a62'];
const PHASE = ['#9a8a7a', '#b8a898', '#7a6a5a', '#e8b0b0', '#ffffff', '#111111'];
const SKIN = '#e8b177';
function ik(hx, hy, fx, fy, a, b, front) {
  const dx = fx - hx,
    dy = fy - hy;
  let d = Math.hypot(dx, dy);
  d = Math.min(d, a + b - 0.01);
  const ang = Math.atan2(dy, dx),
    al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const k1 = [hx + Math.cos(ang - al) * a, hy + Math.sin(ang - al) * a],
    k2 = [hx + Math.cos(ang + al) * a, hy + Math.sin(ang + al) * a];
  return front ? (k1[0] < k2[0] ? k1 : k2) : k1[0] > k2[0] ? k1 : k2;
}
const SPR = {
  tonne: () =>
    hd(
      'tonne',
      17,
      22,
      3,
      19,
      PTONNE,
      (g) => {
        V.po(g, [0, -13, 11, -13, 10.4, -1, 0.6, -1], '#f07f1d');
        for (const r of [2.6, 5.5, 8.4]) V.ln(g, [r, -11.6, r, -2.4], 0.8, '#c25e0c');
        V.rr(g, 3.4, -7.4, 4.2, 1.4, 0.3, '#ffffff');
        V.rr(g, -1, -16.4, 13, 3.4, 1.1, '#33343f');
        V.rr(g, 4, -17.4, 3, 1.2, 0.4, '#33343f');
        V.rr(g, -1, -17.2, 13, 1.2, 0.6, SNW);
        for (const w of [1.6, 9.4]) {
          V.el(g, w, -0.9, 1.4, 1.4, '#111111');
          V.el(g, w, -0.9, 0.5, 0.5, '#8a8cab');
        }
      },
      { flat: [6] },
    ),
  poller: () =>
    hd(
      'poller',
      10,
      19,
      2.5,
      16.5,
      PPOLL,
      (g) => {
        V.rr(g, 0, -12, 5, 12, 1.4, '#2f5a46');
        V.el(g, 2.5, -12.4, 3.2, 1.5, '#2f5a46');
        V.rr(g, 0, -9.4, 5, 1.6, 0.2, '#c9ccd6');
        V.ln(g, [1.2, -11.2, 1.2, -1.4], 0.5, '#1d3a2e');
        V.el(g, 2.5, -13.4, 2.8, 0.8, SNW);
      },
      { flat: [2] },
    ),
  scooter: () =>
    hd(
      'scooter',
      24,
      25,
      3,
      22.5,
      PSCOOT,
      (g) => {
        V.rr(g, 0, -5.2, 17, 2.2, 0.8, '#20222e');
        V.rr(g, 1.2, -5.2, 11.6, 0.8, 0.3, '#3cc28a');
        V.ln(g, [15.2, -4.6, 14.6, -19.2], 1.6, '#3a3d4e');
        V.ln(g, [11.4, -19.8, 18.6, -19.8], 1.4, '#20222e');
        V.ln(g, [11.4, -19.8, 12.6, -19.8], 1.5, '#3cc28a');
        V.ln(g, [17.6, -19.8, 18.6, -19.8], 1.5, '#3cc28a');
        V.rr(g, 15.6, -16.6, 1.2, 1, 0.3, '#ffffff');
        V.ln(g, [6, -3, 5, -0.4], 0.6, '#8a8cab');
        for (const w of [1.8, 15]) {
          V.el(g, w, -1.8, 1.8, 1.8, '#111111');
          V.el(g, w, -1.8, 0.7, 0.7, '#8a8cab');
        }
        V.rr(g, 0, -5.8, 17, 0.8, 0.4, SNW);
      },
      { flat: [6] },
    ),
  kiste: () =>
    hd('kiste', 16, 22, 2, 20, PKISTE, (g) => {
      for (let i = 0; i < 4; i++) {
        V.rr(g, 1 + i * 3, -17.4, 2, 3.6, 0.6, '#5a3a1a');
        V.rr(g, 1.2 + i * 3, -17.6, 1.6, 0.8, 0.3, '#d8d4c4');
      }
      V.rr(g, 0, -14, 12, 7, 0.6, '#2f8f4a');
      V.rr(g, 0, -7, 12, 7, 0.6, '#e8c02c');
      V.rr(g, 3, -12.4, 6, 1.2, 0.5, '#1a3d22');
      V.rr(g, 3, -5.4, 6, 1.2, 0.5, '#8a6d10');
      V.rr(g, 0.6, -9.4, 10.8, 0.8, 0.2, '#4fb06a');
    }),
  bake: () =>
    hd('bake', 16, 28, 5, 26, PBAKE, (g) => {
      V.rr(g, -2, -2.2, 10, 2.2, 0.6, '#1a1a1a');
      g.save();
      g.beginPath();
      g.rect(0, -19, 6, 17);
      g.clip();
      g.fillStyle = '#e9e3d3';
      g.fillRect(0, -19, 6, 17);
      g.fillStyle = '#d8343a';
      for (let k = -4; k < 6; k++) {
        g.save();
        g.translate(3, -10.5 + k * 4);
        g.rotate(-0.5);
        g.fillRect(-5, -1, 10, 2);
        g.restore();
      }
      g.restore();
      V.rr(g, 1, -22.6, 4, 3.4, 1.2, '#c99a1a');
      V.rr(g, 1.8, -22, 2.4, 2, 0.8, '#ffcc33');
    }),
  bank: () =>
    hd(
      'bank',
      23,
      16,
      2.5,
      13.5,
      PBANK,
      (g) => {
        V.ln(g, [1.5, -10, 1.5, 0], 1, '#2a2a3a');
        V.ln(g, [16.5, -10, 16.5, 0], 1, '#2a2a3a');
        V.ln(g, [1.5, -5, 1, 0], 1, '#2a2a3a');
        for (const y of [-11.4, -9.2]) V.rr(g, 0, y, 18, 1.6, 0.4, '#6a4a3a');
        V.rr(g, 0, -6.6, 18, 2, 0.4, '#6a4a3a');
        V.rr(g, 0, -12.2, 18, 0.9, 0.4, SNW);
        V.rr(g, 0, -7.4, 18, 0.9, 0.4, SNW);
      },
      { flat: [3] },
    ),
  grill: () =>
    hd('grill', 16, 17, 2, 14, PGRILL, (g) => {
      V.ln(g, [2, -5, 1, 0], 0.8, '#3a3d4e');
      V.ln(g, [10, -5, 11, 0], 0.8, '#3a3d4e');
      V.ln(g, [6, -5, 6, 0], 0.8, '#3a3d4e');
      g.fillStyle = '#20222e';
      g.beginPath();
      g.ellipse(6, -9.4, 6, 4.4, 0, 0, Math.PI);
      g.fill();
      V.ln(g, [0, -9.6, 12, -9.6], 0.7, '#8a8cab');
      V.el(g, 4, -7.6, 1.4, 0.6, '#3a3d4e');
    }),
  baum: () =>
    hd(
      'baum',
      15,
      23,
      2,
      21,
      PBAUM,
      (g) => {
        V.rr(g, 2.8, -3.4, 5.4, 3.4, 0.6, '#8a4a22');
        V.rr(g, 2.6, -3.6, 5.8, 0.9, 0.3, '#5a2a12');
        for (const [y, w] of [
          [-5, 5.6],
          [-8.6, 4.4],
          [-12, 3.2],
          [-15, 2],
        ]) {
          V.po(g, [5.5 - w, y, 5.5 + w, y, 5.5, y - 5], '#1f5a3c');
          V.po(g, [5.5, y - 5, 5.5 + w, y, 5.5 + w * 0.3, y], '#2a6a48');
          V.ln(g, [5.5 - w + 0.4, y - 0.2, 5.5 - w * 0.4, y - 0.2], 0.6, SNW);
        }
        V.po(g, [5.5, -20.4, 6.3, -18.8, 4.7, -18.8], '#ffd27a');
        V.po(g, [5.5, -17.6, 6.3, -19.2, 4.7, -19.2], '#ffd27a');
      },
      { flat: [4] },
    ),
  becher: () =>
    hd('becher', 10, 17, 2, 14, PBECH, (g) => {
      for (let i = 0; i < 4; i++) {
        const y = -3 * (i + 1);
        V.rr(g, 0, y, 6, 3, 0.6, i % 2 ? '#f2ede4' : '#c84a4a');
        V.ci(g, 6.4, y + 1.5, 0.9, 0.6, i % 2 ? '#f2ede4' : '#c84a4a');
        V.rr(g, 0.8, y + 1, 4.4, 0.6, 0.2, i % 2 ? '#c84a4a' : '#f2ede4');
      }
    }),
  taube: (f) =>
    hd(
      'taube' + f,
      20,
      13,
      6,
      22,
      PTAUBE,
      (g) => {
        V.po(g, [7.4, -17.2, 11.6, -16.4, 11.4, -14.8, 7.4, -15.4], '#6b6f85');
        V.el(g, 4, -16, 4.6, 2.6, '#8b8fa3', -0.12);
        V.el(g, 4.6, -14.6, 3.4, 1.2, '#9aa0b6');
        V.el(g, -0.4, -17.8, 1.9, 1.8, '#9aa0b6');
        V.el(g, 0.9, -16.6, 1.4, 1.3, '#6fa58f');
        V.el(g, 1.4, -15.9, 0.8, 0.7, '#a07fc0');
        V.po(g, [-2.2, -18.2, -3.8, -17.6, -2.2, -17.2], '#e8b177');
        V.el(g, -1, -18.4, 0.55, 0.55, '#e25b3b');
        g.save();
        g.translate(2.6, -16.4);
        g.rotate([-1.1, -0.4, 0.55, -0.4][f]);
        V.el(g, 2.6, 0, 3.6, 1.5, '#6b6f85');
        V.ln(g, [1.4, -0.5, 4.6, -0.4], 0.45, '#4b4f63');
        V.ln(g, [1.6, 0.5, 5, 0.5], 0.45, '#4b4f63');
        g.restore();
        V.ln(g, [3.4, -13.6, 3.6, -12.6], 0.5, '#d88a8a');
        V.ln(g, [5, -13.6, 5.2, -12.6], 0.5, '#d88a8a');
      },
      { ol: [30, 30, 40] },
    ),
  krahe: (f) =>
    hd(
      'krahe' + f,
      20,
      13,
      6,
      15,
      PKRAHE,
      (g) => {
        V.po(g, [7.6, -8.8, 11.4, -9, 11.6, -6.6, 7.6, -7], '#1c1c28');
        V.el(g, 4, -7.6, 4.6, 2.2, '#1c1c28', -0.06);
        V.el(g, -0.4, -8.6, 1.9, 1.8, '#1c1c28');
        V.po(g, [-2, -9.2, -4.4, -8.4, -2, -7.8], '#4a4a55');
        V.el(g, -0.8, -9.2, 0.45, 0.45, '#ffe066');
        g.save();
        g.translate(2.6, -8);
        g.rotate([-1.2, -0.45, 0.6, -0.45][f]);
        V.el(g, 2.8, 0, 3.8, 1.4, '#2a2a3e');
        for (let k = 0; k < 3; k++)
          V.ln(g, [5.4 + k * 0.6, -0.3, 6.6 + k * 0.6, 0.6], 0.4, '#3a3a50');
        g.restore();
      },
      { ol: [60, 58, 86] },
    ),
  ente: (f) =>
    hd('ente' + f, 18, 15, 5, 12, PENTE, (g) => {
      const fl = f >= 4,
        w = f % 2,
        hb = (f >> 1) & 1;
      if (fl) {
        g.save();
        g.translate(4, -5);
        g.rotate(f % 2 ? -1 : 0.5);
        V.el(g, 1.5, 0, 3.4, 1.3, '#6a5a42');
        g.restore();
      }
      V.el(g, 4.6, -3.6 - w * 0.4, 4.3, 2.5, '#8a7a5a');
      V.el(g, 5.4, -4.6 - w * 0.4, 3, 1.3, '#6a5a42');
      V.el(g, 1.8, -3.3 - w * 0.4, 1.9, 1.9, '#7a4a3a');
      V.po(g, [8.2, -4.6, 10, -6, 9.4, -3.6], '#2a2a2a');
      const hx = 0.6 - hb * 0.8,
        hy = -6.6 - w * 0.4;
      V.el(g, hx, hy, 1.8, 1.7, '#2f6b55');
      V.el(g, hx - 0.4, hy - 0.6, 0.7, 0.5, '#4fa080');
      V.ln(g, [hx + 0.4, hy + 1.6, hx + 1.8, hy + 1.3], 0.6, '#ffffff');
      V.po(g, [hx - 1.5, hy - 0.2, hx - 3.5, hy + 0.4, hx - 1.5, hy + 0.8], '#ffb02e');
      V.el(g, hx - 0.6, hy - 0.4, 0.4, 0.4, '#111111');
      if (!fl) {
        V.ln(g, [3.4 - w, -1.2, 3 - w, 0], 0.6, '#ff8a2e');
        V.ln(g, [5.6 + w, -1.2, 6 + w, 0], 0.6, '#ff8a2e');
      }
    }),
  katze: (f, bl, run) =>
    hd('katze' + f + bl + run, 17, 16, 4, 14, PKATZE, (g) => {
      if (run) {
        const r = f % 2;
        V.qc(g, 8.6, -4.8, 11, -5.6, 12.4, -6.6, 1.1, '#2b2b3a');
        V.el(g, 4.8, -4.6, 4.6, 2.2, '#2b2b3a');
        V.el(g, 0, -6, 2.4, 2.1, '#2b2b3a');
        V.po(g, [-1.8, -7.4, -1.2, -9.2, -0.2, -7.8], '#2b2b3a');
        V.po(g, [0.4, -7.8, 1.2, -9.4, 1.8, -7.4], '#2b2b3a');
        V.ln(g, [2, -3, r ? -0.6 : 3, -0.2], 1, '#2b2b3a');
        V.ln(g, [7.6, -3, r ? 10 : 6.2, -0.2], 1, '#2b2b3a');
        V.el(g, -0.8, -6.4, 0.5, 0.4, '#ffe066');
        return;
      }
      const sw = [0, 0.6, 1, 0.6, 0, -0.6][f];
      V.qc(g, 7.2, -1.4, 10 + sw, -4, 8.6 + sw * 1.6, -9.6, 1.2, '#2b2b3a');
      V.el(g, 4.8, -3.4, 3.8, 3.4, '#2b2b3a');
      V.el(g, 2.8, -4.6, 2.3, 3.4, '#2b2b3a');
      V.el(g, 2.2, -8.4, 2.6, 2.3, '#2b2b3a');
      V.po(g, [0.2, -9.6, 0.4, -12, f === 3 ? 2 : 1.8, -10.4], '#2b2b3a');
      V.po(g, [2.6, -10.6, 3.8, -12.2, 4.4, -9.6], '#2b2b3a');
      V.po(g, [1, -10, 0.8, -11.2, 1.4, -10.4], '#ff7a8a');
      if (bl) {
        V.ln(g, [0.6, -8.6, 1.6, -8.6], 0.45, '#111111');
        V.ln(g, [2.6, -8.6, 3.6, -8.6], 0.45, '#111111');
      } else {
        V.el(g, 1.1, -8.6, 0.6, 0.6, '#ffe066');
        V.el(g, 3.1, -8.6, 0.6, 0.6, '#ffe066');
        V.ln(g, [1.1, -9, 1.1, -8.2], 0.3, '#111111');
        V.ln(g, [3.1, -9, 3.1, -8.2], 0.3, '#111111');
      }
      V.el(g, 2.1, -7.4, 0.4, 0.3, '#ff7a8a');
      V.el(g, 1.6, -0.6, 1.2, 0.7, '#3c3c50');
      V.el(g, 4.4, -0.6, 1.2, 0.7, '#3c3c50');
      V.ln(g, [5.4, -5, 7, -2.6], 0.5, '#4a4a62');
    }),
  kaninchen: (f) =>
    hd('hase' + f, 15, 16, 3, 13, PHASE, (g) => {
      const sq = [1, 0, -1][f];
      V.el(g, 4.4, -3.6 + sq * 0.5, 3.6 + sq * 0.6, 2.4 - sq * 0.5, '#9a8a7a');
      V.el(g, 4.6, -2.6 + sq * 0.5, 2.6, 1.2, '#b8a898');
      V.el(g, 8.2, -3.8 + sq * 0.5, 1, 1, '#ffffff');
      V.el(g, 1, -6 + sq, 1.9, 1.7, '#9a8a7a');
      const ea = sq > 0 ? 0.8 : sq < 0 ? -0.2 : 0.3;
      g.save();
      g.translate(1.2, -7.4 + sq);
      g.rotate(ea);
      V.el(g, 0.4, -2.2, 0.7, 2.2, '#9a8a7a');
      V.el(g, 0.4, -2, 0.3, 1.4, '#e8b0b0');
      g.restore();
      g.save();
      g.translate(2.2, -7.2 + sq);
      g.rotate(ea + 0.3);
      V.el(g, 0.4, -2.2, 0.7, 2.2, '#7a6a5a');
      g.restore();
      V.el(g, 0.4, -6.4 + sq, 0.45, 0.45, '#111111');
      V.el(g, -0.7, -5.6 + sq, 0.4, 0.3, '#e8b0b0');
      if (sq < 0) {
        V.ln(g, [6, -2, 8.4, -0.4], 0.9, '#9a8a7a');
        V.ln(g, [2.4, -2, 1, -0.2], 0.8, '#9a8a7a');
      } else {
        V.el(g, 6.4, -0.6, 1.6, 0.6, '#9a8a7a');
        V.el(g, 2.2, -0.6, 1, 0.6, '#9a8a7a');
      }
    }),
  rad: (f, c) =>
    hd(
      'rad' + f + c,
      26,
      29,
      4,
      25.5,
      [
        '#111111',
        '#2a2a2a',
        '#8a8cab',
        '#c9ccd6',
        SKIN,
        '#3a3d4e',
        '#2a2a50',
        c,
        '#fff6c0',
        '#ff4a3a',
        '#c84a4a',
      ],
      (g) => {
        const a = (f / 8) * Math.PI * 2;
        for (const w of [3.6, 14]) {
          V.ci(g, w, -4.2, 3.6, 1, '#111111');
          for (let k = 0; k < 3; k++) {
            const s = a * 0.7 + (k * Math.PI) / 3;
            V.ln(
              g,
              [
                w + Math.cos(s) * 3,
                -4.2 + Math.sin(s) * 3,
                w - Math.cos(s) * 3,
                -4.2 - Math.sin(s) * 3,
              ],
              0.35,
              '#8a8cab',
            );
          }
          V.el(g, w, -4.2, 0.6, 0.6, '#c9ccd6');
        }
        V.ln(g, [14, -4.2, 9, -4.8, 5.4, -10, 3.6, -4.2], 0.9, '#c84a4a');
        V.ln(g, [9, -4.8, 11.2, -10.6, 5.4, -10], 0.9, '#c84a4a');
        V.ln(g, [5.4, -10, 4.6, -11.8, 3.2, -12], 0.8, '#2a2a2a');
        V.ln(g, [10.4, -11.4, 12.4, -11.4], 1, '#2a2a2a');
        const hip = [11, -12.4],
          p1 = [9 + Math.cos(a) * 2, -4.8 + Math.sin(a) * 2],
          p2 = [9 - Math.cos(a) * 2, -4.8 - Math.sin(a) * 2],
          k2 = ik(hip[0], hip[1], p2[0], p2[1], 4.4, 4.6, 1),
          k1 = ik(hip[0], hip[1], p1[0], p1[1], 4.4, 4.6, 1);
        V.ln(g, [hip[0], hip[1], k2[0], k2[1], p2[0], p2[1]], 1.6, '#3a3d4e');
        V.ln(g, [p2[0] - 0.8, p2[1], p2[0] + 0.8, p2[1]], 0.8, '#111111');
        V.el(g, 9.2, -15.4, 2.4, 3.6, c, 0.55);
        V.ln(g, [8, -17, 5.6, -14, 4.6, -11.8], 1.1, c);
        V.el(g, 6.8, -19.6, 2, 2.1, SKIN);
        V.el(g, 7.2, -20.6, 2.4, 1.5, '#3a3d4e');
        V.el(g, 5.6, -19.4, 0.35, 0.35, '#111111');
        V.ln(g, [hip[0], hip[1], k1[0], k1[1], p1[0], p1[1]], 1.7, '#2a2a50');
        V.ln(g, [p1[0] - 0.8, p1[1], p1[0] + 0.8, p1[1]], 0.8, '#111111');
        V.el(g, 2.8, -9, 0.7, 0.6, '#fff6c0');
        V.el(g, 16.2, -8.6, 0.6, 0.5, '#ff4a3a');
      },
    ),
  skater: (f, c) =>
    hd(
      'sk' + f + c,
      20,
      28,
      5,
      24.5,
      ['#c84a4a', '#ffffff', c, '#2a2a50', '#c98a5a', '#ffd25f', '#ff5f5f', '#111111', '#8a2a2a'],
      (g) => {
        const ph = f / 8,
          kick = ph < 0.4,
          ka = Math.sin((ph / 0.4) * Math.PI),
          cr = kick ? 0.8 : 0;
        V.rr(g, -0.6, -2.8, 11.2, 1.1, 0.5, '#c84a4a');
        V.el(g, 1.2, -1.1, 0.8, 0.8, '#ffffff');
        V.el(g, 8.8, -1.1, 0.8, 0.8, '#ffffff');
        V.ln(g, [4.4, -10 + cr, 3.6, -6 + cr * 0.5, 3.4, -3], 1.7, '#2a2a50');
        if (kick)
          V.ln(
            g,
            [5.6, -10 + cr, 6.6 + ka * 2, -6, 7.6 + ka * 3, -1.2 + (1 - ka) * -1.4],
            1.7,
            '#2a2a50',
          );
        else V.ln(g, [5.6, -10, 6.2, -6, 6.6, -3], 1.7, '#2a2a50');
        V.rr(g, 2.4, -17 + cr, 5.6, 7.6, 1.6, c);
        const sw = Math.sin(ph * Math.PI * 2) * 1.6;
        V.ln(g, [3, -15.6 + cr, 0, -13.8 + cr + sw], 1.1, c);
        V.ln(g, [7.4, -15.6 + cr, 10.4, -13.8 + cr - sw], 1.1, c);
        V.el(g, 5, -19.8 + cr, 2.1, 2.2, '#c98a5a');
        V.el(g, 5.2, -21 + cr, 2.3, 1.4, '#ffd25f');
        V.el(g, 5.8, -22.4 + cr, 0.8, 0.8, '#ff5f5f');
        V.el(g, 3.6, -19.8 + cr, 0.35, 0.35, '#111111');
      },
    ),
  tourist: (f, c) =>
    hd(
      'to' + f + c,
      28,
      34,
      15,
      31,
      ['#2a2a50', c, '#f2f2f2', SKIN, '#d8343a', '#111111', '#9ad0ff', '#8a8cab'],
      (g) => {
        const sw = Math.sin((f / 4) * Math.PI * 2) * 1.4,
          st_ = (f % 2) * 0.6;
        V.ln(g, [2, -8, 2, -0.6], 1.7, '#2a2a50');
        V.ln(g, [4.6, -8, 4.8, -0.6 + st_], 1.7, '#2a2a50');
        V.rr(g, -0.4, -16.4, 7.8, 9, 2, c);
        V.rr(g, 0.6, -16.6, 5.6, 1.4, 0.6, '#f2f2f2');
        V.el(g, 3.4, -19.2, 2.6, 2.7, SKIN);
        V.el(g, 3.4, -21, 2.8, 1.7, '#d8343a');
        V.el(g, 3.4, -23, 1, 1, '#f2f2f2');
        V.el(g, 1.8, -19.4, 0.4, 0.4, '#111111');
        V.ln(g, [1.8, -17.8, 3, -17.6], 0.45, '#d8343a');
        V.ln(g, [0.4, -15.4, -1.4, -17], 1.1, c);
        V.ln(g, [-1.4, -17, -10.4, -26 + sw], 0.5, '#8a8cab');
        V.rr(g, -12.2, -28 + sw, 2.6, 3.8, 0.5, '#111111');
        V.rr(g, -11.8, -27.4 + sw, 1.8, 2.6, 0.3, '#9ad0ff');
      },
    ),
};
const OB = {
  tonne: {
    box: [[0, -16, 11, 16]],
    draw(X, Y) {
      drawOb(SPR.tonne(), X, Y);
    },
  },
  poller: {
    box: [[0, -13, 5, 13]],
    draw(X, Y) {
      drawOb(SPR.poller(), X, Y);
    },
  },
  scooter: {
    box: [
      [0, -5, 17, 5],
      [13, -20, 4, 15],
    ],
    draw(X, Y) {
      drawOb(SPR.scooter(), X, Y);
    },
  },
  bake: {
    box: [[0, -22, 6, 22]],
    min: 300,
    draw(X, Y) {
      drawOb(SPR.bake(), X, Y);
      if (((t * 3) | 0) % 2) {
        rect(X + 2, Y - 21.5, 2, 1.5, '#fff6b0');
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.6;
        x.drawImage(glow, X - 9, Y - 33, 24, 24);
        x.globalAlpha = 1;
        x.globalCompositeOperation = 'source-over';
      }
    },
  },
  kiste: {
    box: [[0, -16, 12, 16]],
    draw(X, Y) {
      drawOb(SPR.kiste(), X, Y);
    },
  },
  taube: {
    box: [[-2, -10, 12, 6]],
    fly: 1,
    sp: 30,
    init(o) {
      o.ph = rnd() * 4;
    },
    draw(X, Y, o) {
      drawOb(SPR.taube(((t * 14 + o.ph) | 0) % 4), X, Y + 9);
    },
  },
  katze: {
    box: [[0, -10, 9, 10]],
    init(o) {
      o.ph = rnd() * 6;
    },
    draw(X, Y, o) {
      if (o.flee) return drawOb(SPR.katze(((t * 14) | 0) % 2, 0, 1), X, Y);
      const f = ((t * 3 + o.ph) | 0) % 6,
        bl = (t * 0.9 + o.ph) % 4 < 0.14 ? 1 : 0;
      drawOb(SPR.katze(f, bl, 0), X, Y);
    },
  },
  rad: {
    box: [[1, -20, 16, 20]],
    sp: 90,
    min: 500,
    init(o) {
      o.c = ['#d8343a', '#2f8f7a', '#5fd3ff', '#ffd25f'][(rnd() * 4) | 0];
    },
    draw(X, Y, o) {
      x.fillStyle = 'rgba(255,240,190,.13)';
      x.beginPath();
      x.moveTo(X + 2, Y - 9);
      x.lineTo(X - 30, Y - 14);
      x.lineTo(X - 30, Y - 2);
      x.fill();
      drawOb(SPR.rad(((t * 14) | 0) % 8, o.c), X, Y);
    },
  },
  ente: {
    box: [[0, -8, 8, 8]],
    sp: 12,
    draw(X, Y, o) {
      drawOb(
        SPR.ente(
          o.flee ? 4 + (((t * 16) | 0) % 2) : (((t * 6) | 0) % 2) + ((((t * 3) | 0) % 2) << 1),
        ),
        X,
        Y,
      );
    },
  },
  bank: {
    box: [[0, -11, 18, 11]],
    draw(X, Y) {
      drawOb(SPR.bank(), X, Y);
    },
  },
  drachen: {
    box: [[-1, -10, 10, 8]],
    fly: 1,
    init(o) {
      o.ph = rnd() * 6;
      o.c = ['#ff5f5f', '#5fd3ff', '#b6ff5f'][(rnd() * 3) | 0];
    },
    draw(X, Y, o) {
      const ky = Y - 10 + Math.sin(t * 4 + o.ph) * 1.5;
      x.strokeStyle = 'rgba(232,236,255,.35)';
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(X + 4, ky + 7);
      x.lineTo(X + 60, Y - 70);
      x.stroke();
      drawOb(
        hd('kite' + o.c, 14, 13, 2, 1, [o.c, '#ffd25f', '#14163a', '#ffffff'], (g) => {
          V.po(g, [5, 0, 10, 4, 5, 9, 0, 4], o.c);
          V.po(g, [5, 0, 10, 4, 5, 4], '#ffd25f');
          V.po(g, [5, 4, 5, 9, 0, 4], '#ffd25f');
          V.ln(g, [5, 0, 5, 9], 0.5, '#14163a');
          V.ln(g, [0, 4, 10, 4], 0.5, '#14163a');
        }),
        X - 1,
        ky,
      );
      for (let k = 0; k < 6; k++)
        rect(
          hp(X + 4.5 + k * 1.6),
          hp(ky + 9.5 + k * 1.2 + Math.sin(t * 8 + k)),
          1,
          1,
          k % 2 ? o.c : '#fff',
        );
    },
  },
  skater: {
    box: [[1, -20, 8, 20]],
    sp: 60,
    min: 500,
    init(o) {
      o.c = ['#a07fc0', '#2f8f7a', '#d8343a'][(rnd() * 3) | 0];
      o.ph = rnd();
    },
    draw(X, Y, o) {
      drawOb(SPR.skater((((t * 1.4 + o.ph) % 1) * 8) | 0, o.c), X, Y);
    },
  },
  kaninchen: {
    box: [[0, -10, 7, 10]],
    init(o) {
      o.ph = rnd() * 6;
    },
    upd(o) {
      if (!o.flee) o.fy = -Math.abs(Math.sin(t * 6 + o.ph)) * 7;
    },
    draw(X, Y, o) {
      drawOb(SPR.kaninchen(o.fy > -1.5 ? 0 : o.fy < -5 ? 2 : 1), X, Y);
    },
  },
  grill: {
    box: [[0, -11, 12, 11]],
    upd(o, dt) {
      if ((o.sm = (o.sm || 0) - dt) < 0) {
        o.sm = 0.15;
        parts.push({
          x: o.x + 4 + rnd() * 4,
          y: -12,
          vx: spd * 0.5 + rnd() * 6,
          vy: -14 - rnd() * 8,
          life: 0.9,
          c: '#9a9cbc',
          g: -20,
        });
      }
    },
    draw(X, Y) {
      drawOb(SPR.grill(), X, Y);
      for (let i = 0; i < 10; i++)
        rect(
          X + 1 + i,
          Y - 10.5 - ((i + ((t * 8) | 0)) % 3 === 0 ? 0.5 : 0),
          0.5,
          0.5,
          ((t * 8 + i) | 0) % 2 ? '#ff6a2e' : '#ffb02e',
        );
      rect(X + 3, Y - 11, 3, 0.5, '#c98a5a');
    },
  },
  krahe: {
    box: [[-1, -10, 11, 6]],
    fly: 1,
    sp: 30,
    draw(X, Y) {
      drawOb(SPR.krahe(((t * 12) | 0) % 4), X, Y);
    },
  },
  tourist: {
    box: [[0, -22, 7, 22]],
    init(o) {
      o.c = ['#5fd3ff', '#ffd25f', '#b6ff5f', '#ff5fa2'][(rnd() * 4) | 0];
      o.ph = rnd() * 4;
    },
    draw(X, Y, o) {
      const f = (((t * 2 + o.ph) * 2) | 0) % 4;
      drawOb(SPR.tourist(f, o.c), X, Y);
      if ((t + o.ph) % 2.4 < 0.12) {
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.8;
        x.drawImage(glow, X - 26, Y - 42, 32, 32);
        x.globalAlpha = 1;
        x.globalCompositeOperation = 'source-over';
      }
    },
  },
  baum: {
    box: [[1, -16, 9, 16]],
    draw(X, Y) {
      drawOb(SPR.baum(), X, Y);
      const L = [
        [3.5, -6],
        [7, -7],
        [5, -9.5],
        [3.5, -11],
        [6.5, -12.5],
        [5, -15],
        [2, -6.5],
        [8.5, -5.5],
      ];
      L.forEach(([a, b], i) => {
        if ((((t * 4) | 0) + i) % 3)
          rect(X + a, Y + b, 0.5, 0.5, ['#ff5f5f', '#ffd25f', '#5fd3ff', '#ffffff'][i % 4]);
      });
    },
  },
  becher: {
    box: [[0, -12, 6, 12]],
    draw(X, Y) {
      drawOb(SPR.becher(), X, Y);
      x.globalAlpha = 0.45;
      for (let k = 0; k < 3; k++) {
        const a = (t * 0.8 + k / 3) % 1;
        rect(X + 1.5 + k + Math.sin(t * 3 + k) * 0.5, Y - 13 - a * 5, 0.5, 1, '#fff');
      }
      x.globalAlpha = 1;
    },
  },
};

for (const k in OB) OB[k].mw = Math.max(...OB[k].box.map((b) => b[0] + b[2]));
