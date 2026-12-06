/*
 * Rudi Runs – live-animated creatures and passers-by (pigeons, ducks, cyclists …),
 * spring-driven; wraps the matching OB entries with their animation.
 */
/* ---------- live-animated creatures (continuous, spring-driven) ---------- */
// options of the live creatures (constants, so no new object per frame): all have the halo
const LIVE = { halo: 1 },
  LIVE_TAUBE = { halo: 1, ol: [30, 30, 40] },
  LIVE_KRAHE = { halo: 1, ol: [60, 58, 86] };
function live(o, w, h, ax, ay, pal, fn, opt = LIVE) {
  if (!o.cv) {
    const c = document.createElement('canvas');
    c.width = w * 2;
    c.height = h * 2;
    c.lw = w;
    c.lh = h;
    c.ax = ax;
    c.ay = ay;
    o.cv = c;
  }
  pixLive(o.cv, fn, pal, opt);
  return o.cv;
}
function spring(o, k, target, stiff, damp, dt) {
  const v = k + 'V';
  o[v] = (o[v] || 0) + ((target - (o[k] || 0)) * stiff - (o[v] || 0) * damp) * dt;
  o[k] = (o[k] || 0) + o[v] * dt;
}
const LV = {
  taube(o, X, Y) {
    const ph = t * 15 + o.ph * 6,
      w = Math.sin(ph) * 1.05 - 0.2,
      bob = -Math.sin(ph) * 0.55,
      hb = Math.sin(ph * 0.5) * 0.35;
    litDraw(
      live(
        o,
        20,
        14,
        6,
        23,
        PTAUBE,
        (g) => {
          g.translate(0, bob);
          V.po(
            g,
            [
              7.4,
              -17.2,
              11.6,
              -16.6 + Math.sin(ph + 1) * 0.5,
              11.4,
              -14.8 + Math.sin(ph + 1) * 0.5,
              7.4,
              -15.4,
            ],
            '#6b6f85',
          );
          V.el(g, 4, -16, 4.6, 2.6, '#8b8fa3', -0.12 + Math.sin(ph) * 0.05);
          V.el(g, 4.6, -14.6, 3.4, 1.2, '#9aa0b6');
          V.el(g, -0.4 + hb, -17.8, 1.9, 1.8, '#9aa0b6');
          V.el(g, 0.9 + hb * 0.5, -16.6, 1.4, 1.3, '#6fa58f');
          V.el(g, 1.4, -15.9, 0.8, 0.7, '#a07fc0');
          V.po(g, [-2.2 + hb, -18.2, -3.8 + hb, -17.6, -2.2 + hb, -17.2], '#e8b177');
          V.el(g, -1 + hb, -18.4, 0.55, 0.55, '#e25b3b');
          g.save();
          g.translate(2.6, -16.4);
          g.rotate(w);
          V.el(g, 2.6, 0, 3.6, 1.5, '#6b6f85');
          V.ln(g, [1.4, -0.5, 4.6, -0.4], 0.45, '#4b4f63');
          V.ln(g, [1.6, 0.5, 5, 0.5], 0.45, '#4b4f63');
          g.restore();
          V.ln(g, [3.4, -13.6, 3.6, -12.6], 0.5, '#d88a8a');
          V.ln(g, [5, -13.6, 5.2, -12.6], 0.5, '#d88a8a');
        },
        LIVE_TAUBE,
      ),
      X,
      Y,
    );
  },
  krahe(o, X, Y) {
    const gl = Math.sin(t * 1.3 + o.ph * 3) > 0.6,
      ph = t * 11 + o.ph * 5,
      w = gl ? -0.25 + Math.sin(ph * 0.3) * 0.1 : Math.sin(ph) * 1.1 - 0.15,
      bob = gl ? Math.sin(t * 3) * 0.4 : -Math.sin(ph) * 0.5;
    litDraw(
      live(
        o,
        20,
        14,
        6,
        16,
        PKRAHE,
        (g) => {
          g.translate(0, bob);
          V.po(g, [7.6, -8.8, 11.4, -9.2, 11.6, -6.6, 7.6, -7], '#1c1c28');
          V.el(g, 4, -7.6, 4.6, 2.2, '#1c1c28', -0.06);
          V.el(g, -0.4, -8.6, 1.9, 1.8, '#1c1c28');
          V.po(g, [-2, -9.2, -4.4, -8.4, -2, -7.8], '#4a4a55');
          V.el(g, -0.8, -9.2, 0.45, 0.45, '#ffe066');
          g.save();
          g.translate(2.6, -8);
          g.rotate(w);
          V.el(g, 2.8, 0, 3.8, 1.4, '#2a2a3e');
          for (let k = 0; k < 3; k++)
            V.ln(
              g,
              [5.4 + k * 0.6, -0.3, 6.6 + k * 0.6, 0.6 + Math.sin(ph + k) * 0.3],
              0.4,
              '#3a3a50',
            );
          g.restore();
        },
        LIVE_KRAHE,
      ),
      X,
      Y,
    );
  },
  ente(o, X, Y) {
    const ph = t * 7 + o.ph * 4,
      roll = Math.sin(ph) * 0.13,
      step = Math.sin(ph),
      hb = Math.sin(ph * 2) * 0.6;
    litDraw(
      live(o, 18, 15, 5, 12, PENTE, (g) => {
        g.save();
        g.translate(4.6, 0);
        g.rotate(roll);
        g.translate(-4.6, 0);
        V.el(g, 4.6, -3.8, 4.3, 2.5, '#8a7a5a');
        V.el(g, 5.4, -4.8, 3, 1.3, '#6a5a42');
        V.el(g, 1.8, -3.5, 1.9, 1.9, '#7a4a3a');
        V.po(g, [8.2, -4.8, 10, -6.2 + Math.sin(ph * 2) * 0.4, 9.4, -3.8], '#2a2a2a');
        const hx = 0.4 - hb * 0.6,
          hy = -6.8;
        V.el(g, hx, hy, 1.8, 1.7, '#2f6b55');
        V.el(g, hx - 0.4, hy - 0.6, 0.7, 0.5, '#4fa080');
        V.ln(g, [hx + 0.4, hy + 1.6, hx + 1.8, hy + 1.3], 0.6, '#ffffff');
        V.po(g, [hx - 1.5, hy - 0.2, hx - 3.5, hy + 0.4, hx - 1.5, hy + 0.8], '#ffb02e');
        V.el(g, hx - 0.6, hy - 0.4, 0.4, 0.4, '#111111');
        g.restore();
        V.ln(g, [3.6, -1.3, 3.2 + step * 0.8, -0.2 + Math.max(0, -step) * -0.6], 0.6, '#ff8a2e');
        V.ln(g, [5.6, -1.3, 6 - step * 0.8, -0.2 + Math.max(0, step) * -0.6], 0.6, '#ff8a2e');
      }),
      X,
      Y,
    );
  },
  katze(o, X, Y) {
    if (o.flee) {
      const ph = t * 18,
        a = Math.sin(ph);
      return litDraw(
        live(o, 17, 16, 4, 14, PKATZE, (g) => {
          V.qc(g, 8.6, -4.8, 11, -5.6, 12.4, -6.6 + a, 1.1, '#2b2b3a');
          V.el(g, 4.8, -4.6 + a * 0.3, 4.6, 2.2, '#2b2b3a');
          V.el(g, 0, -6, 2.4, 2.1, '#2b2b3a');
          V.po(g, [-1.8, -7.4, -1.2, -9.2, -0.2, -7.8], '#2b2b3a');
          V.po(g, [0.4, -7.8, 1.2, -9.4, 1.8, -7.4], '#2b2b3a');
          V.ln(g, [2, -3, 2 - a * 2.6, -0.2], 1, '#2b2b3a');
          V.ln(g, [7.6, -3, 7.6 + a * 2.6, -0.2], 1, '#2b2b3a');
          V.el(g, -0.8, -6.4, 0.5, 0.4, '#ffe066');
        }),
        X,
        Y,
      );
    }
    const sw = o.tail || 0,
      br = Math.sin(t * 2.6 + o.ph) * 0.25,
      bl = (t * 0.9 + o.ph) % 4 < 0.14,
      tw = (t * 1.7 + o.ph) % 5 < 0.25,
      look = Math.sin(t * 0.6 + o.ph) * 0.12;
    litDraw(
      live(o, 18, 17, 4, 15, PKATZE, (g) => {
        V.qc(
          g,
          7.2,
          -1.4,
          10 + sw * 1.4,
          -4 + sw * 0.4,
          8.8 + sw * 2.2,
          -9.6 - Math.abs(sw) * 0.4,
          1.2,
          '#2b2b3a',
        );
        V.el(g, 4.8, -3.4, 3.8, 3.4 + br, '#2b2b3a');
        V.el(g, 2.8, -4.6, 2.3, 3.4 + br, '#2b2b3a');
        g.save();
        g.translate(2.2, -8.4 - br);
        g.rotate(look);
        V.el(g, 0, 0, 2.6, 2.3, '#2b2b3a');
        V.po(g, [-2, -1.2, -1.8, -3.6, tw ? -0.6 : -0.4, -2], '#2b2b3a');
        V.po(g, [0.4, -2.2, 1.6, -3.8, 2.2, -1.2], '#2b2b3a');
        V.po(g, [-1.2, -1.6, -1.4, -2.8, -0.8, -2], '#ff7a8a');
        if (bl) {
          V.ln(g, [-1.6, -0.2, -0.6, -0.2], 0.45, '#111111');
          V.ln(g, [0.4, -0.2, 1.4, -0.2], 0.45, '#111111');
        } else {
          V.el(g, -1.1, -0.2, 0.6, 0.6, '#ffe066');
          V.el(g, 0.9, -0.2, 0.6, 0.6, '#ffe066');
          V.ln(g, [-1.1, -0.6, -1.1, 0.2], 0.3, '#111111');
          V.ln(g, [0.9, -0.6, 0.9, 0.2], 0.3, '#111111');
        }
        V.el(g, -0.1, 1, 0.4, 0.3, '#ff7a8a');
        g.restore();
        V.el(g, 1.6, -0.6, 1.2, 0.7, '#3c3c50');
        V.el(g, 4.4, -0.6, 1.2, 0.7, '#3c3c50');
        V.ln(g, [5.4, -5, 7, -2.6], 0.5, '#4a4a62');
      }),
      X,
      Y,
    );
  },
  kaninchen(o, X, Y) {
    const sq = Math.max(-1, Math.min(1, o.sq || 0)),
      ea = o.ear || 0;
    litDraw(
      live(o, 15, 17, 3, 14, PHASE, (g) => {
        V.el(g, 4.4, -3.6 + sq * 0.6, 3.6 + sq * 0.7, 2.4 - sq * 0.6, '#9a8a7a');
        V.el(g, 4.6, -2.6 + sq * 0.6, 2.6, 1.2, '#b8a898');
        V.el(g, 8.2, -3.8 + sq * 0.6, 1, 1, '#ffffff');
        const hy = -6 + sq * 0.9;
        V.el(g, 1, hy, 1.9, 1.7, '#9a8a7a');
        g.save();
        g.translate(1.2, hy - 1.4);
        g.rotate(0.3 + ea);
        V.el(g, 0.4, -2.3, 0.75, 2.3, '#9a8a7a');
        V.el(g, 0.4, -2.1, 0.32, 1.5, '#e8b0b0');
        g.restore();
        g.save();
        g.translate(2.2, hy - 1.2);
        g.rotate(0.6 + ea * 1.2);
        V.el(g, 0.4, -2.2, 0.7, 2.2, '#7a6a5a');
        g.restore();
        V.el(g, 0.4, hy - 0.4, 0.45, 0.45, '#111111');
        V.el(g, -0.7, hy + 0.4, 0.4, 0.3, '#e8b0b0');
        const lg = Math.max(0, -sq);
        V.ln(g, [6, -2 + sq * 0.4, 6.6 + lg * 2, -0.2 + lg * 0.4], 0.9, '#9a8a7a');
        V.ln(g, [2.4, -2 + sq * 0.4, 1.6 - lg * 1.2, -0.2], 0.8, '#9a8a7a');
      }),
      X,
      Y,
    );
  },
  rad(o, X, Y) {
    const a = o.crank || 0,
      bob = Math.sin(a * 2) * 0.3,
      c = o.c;
    litDraw(
      live(o, 26, 29, 4, 25.5, o.pal, (g) => {
        for (const w of [3.6, 14]) {
          V.ci(g, w, -4.2, 3.6, 1, '#111111');
          for (let k = 0; k < 3; k++) {
            const s = -a * 1.6 + (k * Math.PI) / 3;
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
        V.ci(g, 9, -4.8, 1.1, 0.5, '#8a8cab');
        const hip = [11, -12.4 + bob],
          p1 = [9 + Math.cos(a) * 2, -4.8 + Math.sin(a) * 2],
          p2 = [9 - Math.cos(a) * 2, -4.8 - Math.sin(a) * 2],
          k2 = ik(hip[0], hip[1], p2[0], p2[1], 4.4, 4.6, 1),
          k1 = ik(hip[0], hip[1], p1[0], p1[1], 4.4, 4.6, 1);
        V.ln(g, [hip[0], hip[1], k2[0], k2[1], p2[0], p2[1]], 1.6, '#3a3d4e');
        V.ln(g, [p2[0] - 0.8, p2[1], p2[0] + 0.8, p2[1]], 0.8, '#111111');
        g.save();
        g.translate(0, bob);
        V.el(g, 9.2, -15.4, 2.4, 3.6, c, 0.55);
        V.ln(g, [8, -17, 5.6, -14, 4.6, -11.8 - bob], 1.1, c);
        V.el(g, 6.8, -19.6, 2, 2.1, SKIN);
        V.el(g, 7.2, -20.6, 2.4, 1.5, '#3a3d4e');
        V.el(g, 5.6, -19.4, 0.35, 0.35, '#111111');
        V.ln(
          g,
          [
            10.6,
            -17.6,
            13 + Math.sin(t * 14) * 0.8,
            -17.2 + Math.sin(t * 11) * 0.6,
            14.6 + Math.sin(t * 12) * 1.2,
            -16.2,
          ],
          0.8,
          '#f2f2f2',
        );
        g.restore();
        V.ln(g, [hip[0], hip[1], k1[0], k1[1], p1[0], p1[1]], 1.7, '#2a2a50');
        V.ln(g, [p1[0] - 0.8, p1[1], p1[0] + 0.8, p1[1]], 0.8, '#111111');
        V.el(g, 2.8, -9, 0.7, 0.6, '#fff6c0');
        V.el(g, 16.2, -8.6, 0.6, 0.5, '#ff4a3a');
      }),
      X,
      Y,
    );
  },
  skater(o, X, Y) {
    const ph = (t * 1.3 + o.ph) % 1,
      kick = ph < 0.42,
      u = kick ? ph / 0.42 : (ph - 0.42) / 0.58,
      ka = kick ? Math.sin(u * Math.PI) : 0,
      cr = kick ? 0.9 * Math.sin(u * Math.PI) : Math.sin(u * Math.PI * 2) * 0.15,
      c = o.c,
      sw = Math.sin(ph * Math.PI * 2) * 1.6,
      pp = o.pom || 0;
    litDraw(
      live(o, 20, 29, 5, 25.5, o.pal, (g) => {
        g.save();
        g.translate(5, -2.2);
        g.rotate(Math.sin(t * 3 + o.ph) * 0.03);
        V.rr(g, -5.6, -0.6, 11.2, 1.1, 0.5, '#c84a4a');
        g.restore();
        V.el(g, 1.2, -1.1, 0.8, 0.8, '#ffffff');
        V.el(g, 8.8, -1.1, 0.8, 0.8, '#ffffff');
        V.ln(g, [4.4, -10 + cr, 3.6, -6 + cr * 0.5, 3.4, -3], 1.7, '#2a2a50');
        V.ln(
          g,
          [5.6, -10 + cr, 6.4 + ka * 2.2, -6 + ka * 0.4, 6.8 + ka * 3.6, -3 + ka * 2.1],
          1.7,
          '#2a2a50',
        );
        V.rr(g, 2.4, -17 + cr, 5.6, 7.6, 1.6, c);
        V.ln(g, [3, -15.6 + cr, 0, -13.8 + cr + sw], 1.1, c);
        V.ln(g, [7.4, -15.6 + cr, 10.4, -13.8 + cr - sw], 1.1, c);
        V.el(g, 5, -19.8 + cr, 2.1, 2.2, '#c98a5a');
        V.el(g, 5.2, -21 + cr, 2.3, 1.4, '#ffd25f');
        V.el(g, 5.8 + pp, -22.6 + cr - Math.abs(pp) * 0.2, 0.85, 0.85, '#ff5f5f');
        V.el(g, 3.6, -19.8 + cr, 0.35, 0.35, '#111111');
      }),
      X,
      Y,
    );
  },
  tourist(o, X, Y) {
    const sw = Math.sin(t * 1.8 + o.ph) * 1.6,
      sh = Math.sin(t * 0.9 + o.ph) * 0.4,
      st_ = Math.max(0, Math.sin(t * 0.9 + o.ph * 2)) * 0.6,
      c = o.c,
      pp = o.pom || 0;
    litDraw(
      live(o, 28, 35, 15, 31, o.pal, (g) => {
        V.ln(g, [2 + sh * 0.3, -8, 2, -0.6], 1.7, '#2a2a50');
        V.ln(g, [4.6 + sh * 0.3, -8, 4.8, -0.6 + st_ * -1], 1.7, '#2a2a50');
        g.save();
        g.translate(sh, 0);
        V.rr(g, -0.4, -16.4, 7.8, 9, 2, c);
        V.rr(g, 0.6, -16.6, 5.6, 1.4, 0.6, '#f2f2f2');
        g.save();
        g.translate(3.4, -19.2);
        g.rotate(sw * 0.04);
        V.el(g, 0, 0, 2.6, 2.7, SKIN);
        V.el(g, 0, -1.8, 2.8, 1.7, '#d8343a');
        V.el(g, pp * 0.6, -3.8, 1, 1, '#f2f2f2');
        V.el(g, -1.6, -0.2, 0.4, 0.4, '#111111');
        V.ln(g, [-1.6, 1.4, -0.4, 1.6], 0.45, '#d8343a');
        g.restore();
        V.ln(g, [0.4, -15.4, -1.4, -17], 1.1, c);
        V.ln(g, [-1.4, -17, -10.4, -26 + sw], 0.5, '#8a8cab');
        V.rr(g, -12.2, -28 + sw, 2.6, 3.8, 0.5, '#111111');
        V.rr(g, -11.8, -27.4 + sw, 1.8, 2.6, 0.3, '#9ad0ff');
        g.restore();
      }),
      X,
      Y,
    );
  },
};
const LVUPD = {
  katze(o, dt) {
    spring(o, 'tail', Math.sin(t * 2.2 + o.ph) * 0.8 + Math.sin(t * 5.3 + o.ph) * 0.25, 40, 4, dt);
  },
  kaninchen(o, dt) {
    const vy = (o.fy - (o.lfy || 0)) / Math.max(dt, 1e-3);
    o.lfy = o.fy;
    spring(o, 'sq', o.fy > -1 ? 1 : Math.max(-1, vy / 60), 120, 10, dt);
    spring(o, 'ear', Math.max(-0.8, Math.min(0.8, vy / 90)), 60, 5, dt);
  },
  rad(o, dt) {
    o.crank = (o.crank || 0) + dt * 13;
  },
  skater(o, dt) {
    spring(o, 'pom', Math.sin(t * 6 + o.ph * 4) * 1.2, 50, 3, dt);
  },
  tourist(o, dt) {
    spring(o, 'pom', Math.sin(t * 1.8 + o.ph) * 1.4, 40, 3, dt);
  },
};
for (const k in LV) {
  const ob = OB[k],
    ou = ob.upd,
    oi = ob.init;
  ob.init = function (o) {
    oi && oi(o);
    if (o.ph == null) o.ph = rnd() * 6;
    if (o.c && !o.pal) {
      o.pal =
        k === 'rad'
          ? [
              '#111111',
              '#2a2a2a',
              '#8a8cab',
              '#c9ccd6',
              SKIN,
              '#3a3d4e',
              '#2a2a50',
              o.c,
              '#fff6c0',
              '#ff4a3a',
              '#c84a4a',
              '#f2f2f2',
            ]
          : k === 'skater'
            ? ['#c84a4a', '#ffffff', o.c, '#2a2a50', '#c98a5a', '#ffd25f', '#ff5f5f', '#111111']
            : ['#2a2a50', o.c, '#f2f2f2', SKIN, '#d8343a', '#111111', '#9ad0ff', '#8a8cab'];
    }
  };
  ob.upd = function (o, dt) {
    ou && ou(o, dt);
    LVUPD[k] && LVUPD[k](o, dt);
  };
  ob.draw = function (X, Y, o) {
    if (k === 'rad') {
      x.fillStyle = 'rgba(255,240,190,.13)';
      x.beginPath();
      x.moveTo(X + 2, Y - 9);
      x.lineTo(X - 30, Y - 14);
      x.lineTo(X - 30, Y - 2);
      x.fill();
    }
    LV[k](o, X, Y);
    if (k === 'tourist' && (t + o.ph) % 2.4 < 0.12) {
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.8;
      x.drawImage(glow, X - 26, Y - 42, 32, 32);
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }
  };
}
