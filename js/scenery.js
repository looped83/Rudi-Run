/*
 * Rudi Runs – scenery: zone list ZN, layer building and caching, parallax effects,
 * zone dynamics (trains, trams, river, life in the windows) and the sky. The zones themselves
 * live in js/zones/*.js and load before this file.
 */
const ZN = [
  {
    n: 'Kreuzberg',
    s: 'Unter der U1 – Tonnen, Scooter und Katzen',
    b: zKreuz,
    ob: { tonne: 3, poller: 2, scooter: 3, kiste: 2, bake: 2, taube: 2, katze: 2, rad: 2 },
    k: 'Kreuzberg',
  },
  {
    n: 'Spreeufer',
    s: 'Oberbaumbrücke, Eisschollen und Enten',
    b: zSpree,
    ob: { poller: 3, bank: 2, ente: 3, taube: 2, rad: 3, tonne: 2 },
    k: 'Spree',
    fx: { t: 'Ballsaison am Ufer', d: 'Viel mehr Bälle – 50 Punkte pro Stück', ball: 0.4 },
  },
  {
    n: 'Tempelhofer Feld',
    s: 'Wind, Drachen, Skater und Kaninchen',
    b: zFeld,
    ob: { drachen: 3, skater: 2, kaninchen: 3, grill: 2, krahe: 2, rad: 2 },
    k: 'Tempelhof',
    fx: { t: 'Rückenwind!', d: 'Rudi segelt weiter und landet später', g: 0.82 },
  },
  {
    n: 'Alexanderplatz',
    s: 'Weihnachtsmarkt unterm Fernsehturm',
    b: zAlex,
    ob: { tourist: 3, baum: 3, becher: 2, taube: 3, tonne: 2, scooter: 2 },
    k: 'Alex',
    fx: { t: 'Rushhour', d: 'Hindernisse kommen dichter', gap: 0.85 },
  },
  {
    n: 'Brandenburger Tor',
    s: 'Pariser Platz, Quadriga und Lichterbäume',
    b: zTor,
    ob: { tourist: 3, taube: 3, poller: 2, becher: 2, scooter: 2, rad: 2 },
    k: 'Tor',
    fx: { t: 'Touristengruppen', d: 'Oft zwei Hindernisse hintereinander', pair: 0.3 },
  },
  {
    n: 'Museumsinsel',
    s: 'Berliner Dom und Lustgarten im Schnee',
    b: zDom,
    ob: { tourist: 3, taube: 3, bank: 2, poller: 2, rad: 2, kiste: 1 },
    k: 'Museen',
    fx: { t: 'Goldene Leckerlis', d: 'Jedes Leckerli zählt doppelt', gold: 1 },
  },
  {
    n: 'East Side Gallery',
    s: 'Bunte Mauer, Spree und Currywurst',
    b: zEsg,
    ob: { scooter: 3, rad: 3, tonne: 2, kiste: 2, taube: 2, bake: 2 },
    k: 'Gallery',
    fx: { t: 'Leckerli-Kunst', d: 'Viel mehr Leckerli-Bögen über Hindernissen', row: 0.75 },
  },
  {
    n: 'Mauerpark',
    s: 'Schaukel, Flohmarkt und Feuertonnen',
    b: zMauer,
    mf: 'hill',
    fg: 'grass',
    noCars: 1,
    ob: { kaninchen: 3, krahe: 2, skater: 2, rad: 2, grill: 2, tonne: 2 },
    k: 'Mauerpark',
    fx: { t: 'Flohmarkt', d: 'Hier liegen überall Socken herum', sock: 0.14 },
  },
  {
    n: 'Potsdamer Platz',
    s: 'Glastürme, Ampelturm und Winterwelt',
    b: zPots,
    ob: { scooter: 3, tourist: 2, bake: 2, poller: 2, becher: 2, taube: 2 },
    k: 'Potsdamer',
    fx: { t: 'Gegenwind', d: 'Zwischen den Türmen springt Rudi kürzer', g: 1.1 },
  },
  {
    n: 'Kurfürstendamm',
    s: 'Gedächtniskirche und Lichterglanz',
    b: zKudamm,
    ob: { tourist: 3, scooter: 3, becher: 2, baum: 2, taube: 2, poller: 2 },
    k: "Ku'damm",
    fx: { t: 'Shoppingmeile', d: 'Power-ups doppelt so oft', pow: 0.5 },
  },
];
const NZ = ZN.length,
  FX0 = {};
const ZLEN = 4000;
function bloom(src) {
  const w = src.lw,
    h = src.lh,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0, w, h);
  const id = g.getImageData(0, 0, w, h),
    d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      gg = d[i + 1],
      b = d[i + 2],
      l = 0.3 * r + 0.59 * gg + 0.11 * b,
      sat = Math.max(r, gg, b) - Math.min(r, gg, b);
    d[i + 3] = d[i + 3] > 100 && l > 140 && sat > 38 ? Math.min(255, (l - 140) * 2.4) : 0;
  }
  g.putImageData(id, 0, 0);
  const s1 = document.createElement('canvas');
  s1.width = Math.max(1, (w / 5) | 0);
  s1.height = Math.max(1, (h / 5) | 0);
  const g1 = s1.getContext('2d');
  g1.drawImage(c, 0, 0, s1.width, s1.height);
  const s2 = document.createElement('canvas');
  s2.width = Math.max(1, (w / 2) | 0);
  s2.height = Math.max(1, (h / 2) | 0);
  const g2 = s2.getContext('2d');
  g2.drawImage(s1, 0, 0, s2.width, s2.height);
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const go = o.getContext('2d');
  go.drawImage(s2, 0, 0, w, h);
  go.globalAlpha = 0.5;
  go.drawImage(c, 0, 0);
  return o;
}
const GRADE = [
  '#ff9a5a',
  '#5a8aff',
  '#7aa8ff',
  '#ffb05a',
  '#6a9aff',
  '#5ae0c0',
  '#ff5ab0',
  '#ffa060',
  '#40d8ff',
  '#ff7090',
];
const FARY = [1, 0.78, 0.86, 1, 1, 1, 1, 0.9, 1, 1];
function blurLayer(c, f, keep) {
  const w = c.width,
    h = c.height,
    a = document.createElement('canvas');
  a.width = Math.max(1, (w / f) | 0);
  a.height = Math.max(1, (h / f) | 0);
  const ga = a.getContext('2d');
  ga.imageSmoothingEnabled = true;
  ga.imageSmoothingQuality = 'high';
  ga.drawImage(c, 0, 0, a.width, a.height);
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const go = o.getContext('2d');
  go.imageSmoothingEnabled = true;
  go.imageSmoothingQuality = 'high';
  go.drawImage(a, 0, 0, w, h);
  if (keep) {
    go.globalAlpha = keep;
    go.drawImage(c, 0, 0);
  }
  o.lw = c.lw;
  o.lh = c.lh;
  return o;
}
function midFar(z) {
  if (z === 1) return null;
  const hill = z === 2 || ZN[z].mf === 'hill',
    col = hill ? '#2b3458' : '#2e2a62';
  return layer(560, H, (g) => {
    if (hill) {
      const hz = G - 24;
      for (let p = 0; p < 560; p += 2) {
        const th = 5 + Math.sin(p * 0.05) * 3 + Math.sin(p * 0.17) * 2 + rnd() * 2;
        g.fillStyle = col;
        g.fillRect(p, hz - th + 2, 2, th);
      }
      return;
    }
    let px = 0;
    while (px < 560) {
      const bw = (16 + rnd() * 30) | 0,
        bh = (G * 0.22 + rnd() * G * 0.22) | 0,
        top = G - bh;
      g.fillStyle = col;
      g.fillRect(px, top, bw, bh);
      g.fillStyle = 'rgba(255,255,255,.06)';
      g.fillRect(px, top, 0.5, bh);
      if (rnd() < 0.4) {
        g.fillStyle = col;
        g.fillRect(px + 3, top - 4, 4, 4);
      }
      for (let y = top + 3; y < G - 6; y += 3.5)
        for (let xx = px + 2; xx < px + bw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.22 ? (rnd() < 0.7 ? '#e0b060' : '#8aa0e0') : '#383470';
          g.fillRect(xx, y, 1.5, 1.5);
        }
      g.fillStyle = '#e8ecff';
      g.fillRect(px, top - 0.5, bw, 0.5);
      px += bw + 2 + ((rnd() * 6) | 0);
    }
  });
}
function foreG(z) {
  return layer(512, H, (g) => {
    const base = H + 2,
      dk = '#0b0b22',
      md = '#16163a';
    for (let i = 0; i < 7; i++) {
      const p = (rnd() * 500) | 0,
        k = rnd();
      if (z === 2 || ZN[z].fg === 'grass') {
        for (let j = 0; j < 14; j++) {
          g.fillStyle = j % 2 ? dk : md;
          g.beginPath();
          g.moveTo(p + j * 1.6, base);
          g.lineTo(p + j * 1.6 + 0.8 + Math.sin(j) * 2, base - 10 - rnd() * 10);
          g.lineTo(p + j * 1.6 + 1.6, base);
          g.fill();
        }
        continue;
      }
      if (k < 0.45) {
        g.fillStyle = md;
        g.beginPath();
        if (g.roundRect) g.roundRect(p, base - 22, 9, 24, 4);
        else g.rect(p, base - 22, 9, 24);
        g.fill();
        g.fillStyle = dk;
        g.fillRect(p + 6, base - 22, 3, 24);
        g.fillStyle = 'rgba(232,236,255,.55)';
        g.fillRect(p + 1, base - 23, 7, 1.5);
      } else if (k < 0.7 && z !== 1) {
        g.strokeStyle = md;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(p + 14, base, 12, Math.PI, 0);
        g.stroke();
        g.beginPath();
        g.arc(p + 34, base, 12, Math.PI, 0);
        g.stroke();
        g.fillStyle = 'rgba(232,236,255,.45)';
        g.fillRect(p + 5, base - 12.5, 18, 1);
      } else {
        g.fillStyle = '#c8cee8';
        g.beginPath();
        g.ellipse(p + 14, base, 16, 7, 0, Math.PI, 0);
        g.fill();
        g.fillStyle = '#e8ecff';
        g.beginPath();
        g.ellipse(p + 12, base - 1, 12, 5, 0, Math.PI, 0);
        g.fill();
      }
    }
  });
}
// the steps that build zone z, each a short task (yield between them); the result is the zone
function* zoneSteps(z) {
  const Z = ZN[z].b(PORT),
    fy = (G * FARY[z]) | 0;
  yield;
  Z.mf = midFar(z);
  Z.fg = foreG(z);
  yield;
  texturize(
    Z.far,
    fy,
    ((Z.far.lw * fy) / 14) | 0,
    ['#ffd27a', '#c9a860', '#9ad0ff', '#2a2560'],
    0.7,
    1,
  );
  yield;
  texturize(Z.mid, G, ((Z.mid.lw * G) / 3) | 0, ['#000', '#fff'], 0.08, 1);
  yield;
  texturize(Z.near, G, ((Z.near.lw * G) / 6) | 0, ['#000', '#fff'], 0.07, 1);
  yield;
  texturize(Z.gnd, Z.gnd.lh, Z.gnd.lw * Z.gnd.lh, ['#000', '#fff', '#2a2c48'], 0.12);
  yield;
  Z.farB = bloom(Z.far);
  yield;
  Z.midB = bloom(Z.mid);
  yield;
  Z.nearB = bloom(Z.near);
  yield;
  Z.far = blurLayer(Z.far, 2.6, 0.25);
  if (Z.mf) Z.mf = blurLayer(Z.mf, 2, 0.35);
  yield;
  Z.fg = blurLayer(Z.fg, 3.5, 0);
  const tw = Z.gnd.width,
    gw = document.createElement('canvas');
  gw.width = tw * Math.ceil((W * S * 2) / tw + 2);
  gw.height = Z.gnd.height;
  const gg = gw.getContext('2d');
  for (let p = 0; p < gw.width; p += tw) gg.drawImage(Z.gnd, p, 0);
  Z.gw = gw;
  return Z;
}
// a zone being built: its steps and its own random sequence, kept apart from the game's,
// so the zone looks the same however its steps are spread over time
const zoneJob = (z) => ({ z, it: zoneSteps(z), seed: 7 + z * 977 });
// runs one step; true once the zone is done (then it is cached, zones not needed are dropped)
function zoneStep(j) {
  const s0 = seed;
  seed = j.seed;
  const r = j.it.next();
  j.seed = seed;
  seed = s0;
  if (!r.done) return false;
  ZC[j.z] = r.value;
  for (let k = 0; k < NZ; k++)
    if (ZC[k] && k !== j.z && k !== zIdx % NZ && k !== prevZ && k !== (zIdx + 1) % NZ) ZC[k] = null;
  return true;
}
// the zone's graphics, built at once if not ready (finishing a prebuild that is under way)
let zPre = null;
function zone(z) {
  if (!ZC[z]) {
    const j = zPre && zPre.z === z ? zPre : zoneJob(z);
    if (j === zPre) zPre = null;
    while (!zoneStep(j));
  }
  return ZC[z];
}
// prebuilds zone z in the background, one step per idle moment (at the latest after 300 ms),
// so a zone change never waits for it; layout changes cancel it (build)
function zonePre(z) {
  if (ZC[z] || (zPre && zPre.z === z)) return;
  const j = (zPre = zoneJob(z)),
    idle = (f) =>
      window.requestIdleCallback ? requestIdleCallback(f, { timeout: 300 }) : setTimeout(f, 30),
    tick = () => {
      if (zPre !== j) return;
      if (zoneStep(j)) zPre = null;
      else idle(tick);
    };
  idle(tick);
}
function tileB(img, off) {
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.75;
  tile(img, off, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
}

/* ---------- zone dynamics ---------- */
// animated details on the mid layer; entries in Z.dyn are [kind, x, y, ...]
const DYN = {
  flag(sx, y, d) {
    const cs = d[4];
    for (let i = 0; i < 9; i++) {
      const wv = Math.sin(t * 5 - i * 0.8) * 0.6 * (i / 8);
      for (let r = 0; r < 3; r++) {
        x.fillStyle = cs[r];
        x.fillRect(sx + 1 + i * 0.75, y + r * 1.5 + wv, 0.75, 1.5);
      }
    }
  },
  led(sx, y, d) {
    const w = d[3],
      h = d[4],
      ph = t * 0.6;
    for (let i = 0; i < w; i += 2) {
      const v = Math.sin(i * 0.12 + ph * 3) + Math.sin(i * 0.05 - ph * 2);
      x.fillStyle = ['#ff3aa8', '#7a3aff', '#3ac8ff', '#ff3aa8'][((v + 2) * 0.99) | 0];
      x.globalAlpha = 0.75;
      x.fillRect(sx + i, y, 1.5, h);
    }
    x.globalAlpha = 1;
  },
  tl(sx, y) {
    const ph = (t * 0.5) % 4,
      c = ph < 1.6 ? 0 : ph < 2 ? 1 : ph < 3.6 ? 2 : 1;
    for (let k = 0; k < 3; k++) {
      x.fillStyle = k === c ? ['#ff4a3a', '#ffb02a', '#3aff7a'][k] : '#1a1a2a';
      x.fillRect(sx, y + k * 2, 1.5, 1.5);
    }
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.5;
    x.drawImage(glow, sx - 4, y + c * 2 - 4, 10, 10);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
  tent(sx, y, d) {
    const w = d[3],
      ph = t * 0.35,
      cs = ['#ff3aa8', '#9a4aff', '#3a7aff', '#3ad8ff', '#9a4aff'];
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const a = i / 11,
        px = sx - w / 2 + a * w;
      x.globalAlpha = 0.28 + 0.14 * Math.sin(ph * 4 + i * 0.7);
      x.fillStyle = cs[((ph + a * 2) | 0) % 5];
      x.beginPath();
      x.moveTo(sx, y);
      x.lineTo(px, y + d[4]);
      x.lineTo(px + w / 11, y + d[4]);
      x.fill();
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
  swing(sx, y, d) {
    for (let k = 0; k < 2; k++) {
      const a = Math.sin(t * 1.9 + k * 2.1) * 0.7,
        L = d[3],
        bx_ = sx + k * 8 + Math.sin(a) * L,
        by = y + Math.cos(a) * L;
      x.strokeStyle = '#8a8cab';
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(sx + k * 8, y);
      x.lineTo(bx_, by);
      x.stroke();
      rect(bx_ - 1.5, by, 3, 0.75, '#5a3a2a');
      rect(bx_ - 1, by - 4, 2, 4, ['#d8343a', '#2f8f7a'][k]);
      rect(bx_ - 1, by - 5.5, 2, 1.5, '#e8b177');
      rect(bx_ - 1, by - 6, 2, 0.75, ['#ffd25f', '#5fd3ff'][k]);
    }
  },
  glint(sx, y) {
    if (((t * 2) | 0) % 3) return;
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.6;
    x.drawImage(glow, sx - 5, y - 5, 10, 10);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  },
};
function drawTrain() {
  if (tr.x > W) return;
  const ty = G - 55;
  for (let c = 0; c < 3; c++) {
    const cx = (tr.x + c * 44) | 0;
    rect(cx - 1, ty - 2, 44, 12, '#1a1206');
    rect(cx, ty, 42, 9, '#f2c200');
    rect(cx + 1, ty - 1, 40, 1, '#c99d00');
    rect(cx, ty + 7, 42, 2, '#8a6a00');
    rect(cx + 1, ty - 2, 40, 1, SN);
    for (let i = 0; i < 5; i++) rect(cx + 3 + i * 8, ty + 2, 5, 3, '#fff3c4');
    rect(cx + 20, ty + 2, 3, 5, '#d8a800');
    rect(cx + 4, ty + 9, 6, 1, '#111');
    rect(cx + 32, ty + 9, 6, 1, '#111');
  }
  const fx = tr.x | 0;
  rect(fx, ty + 2, 2, 4, '#9ad0ff');
  rect(fx, ty + 6, 1, 1, '#fff');
}
let tram = { x: 500 },
  spark = null;
function drawTram() {
  if (tram.x > W || tram.x < -120) return;
  const ty = G - 24,
    X = tram.x | 0;
  for (let c = 0; c < 3; c++) {
    const cx = X + c * 36;
    rect(cx - 0.5, ty - 0.5, 35, 17, '#1a1206');
    rect(cx, ty, 34, 16, '#f5c400');
    rect(cx, ty, 34, 1, '#ffe066');
    rect(cx, ty + 12, 34, 4, '#d8a800');
    rect(cx, ty - 1, 34, 0.5, SN);
    for (let i = 0; i < 5; i++) {
      rect(cx + 2 + i * 6.4, ty + 3, 5, 5, '#fff3c4');
      rect(cx + 2 + i * 6.4, ty + 3, 5, 0.5, '#e8c070');
    }
    rect(cx + 14, ty + 3, 4, 9, '#c8a000');
  }
  rect(X, ty + 3, 2, 6, '#9ad0ff');
  rect(X, ty + 10, 1, 1, '#fff');
  pxText(x, 'M4', X + 3, ty + 0.6, '#ff9a2e', 0.5);
  x.strokeStyle = '#3a3d4e';
  x.lineWidth = 0.5;
  x.beginPath();
  x.moveTo(X + 50, ty - 1);
  x.lineTo(X + 56, ty - 6);
  x.lineTo(X + 62, ty - 1);
  x.stroke();
  rect(0, ty - 6.5, W, 0.5, '#2a2a50');
  if (spark && spark.i > 0) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = Math.min(1, spark.i * 1.6);
    x.drawImage(glow, X + 46, ty - 16, 20, 20);
    for (let i = 0; i < 5; i++)
      rect(X + 56 + (rnd() - 0.5) * 8, ty - 6 + (rnd() - 0.2) * 6, 0.5, 0.5, '#cfe8ff');
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
}
function drawSpree(off) {
  const B = G - 34;
  for (let i = 0; i < 16; i++) {
    const yy = B + 3 + ((i * 7) % (G - B - 6)),
      xx = (((i * 53 + t * 18 - off * 0.12) % W) + W) % W;
    x.globalAlpha = 0.25 + 0.25 * Math.sin(t * 3 + i);
    rect(xx | 0, yy, 4 + (i % 3) * 2, 1, i % 2 ? '#ffd27a' : '#9ad0ff');
  }
  x.globalAlpha = 1;
  const X = boat.x | 0,
    Y = B + 6 + Math.round(Math.sin(t * 1.6));
  if (X < W && X > -70) {
    for (let i = 0; i < 4; i++) {
      const a = (t * 0.5 + i / 4) % 1;
      x.globalAlpha = 0.45 * (1 - a);
      rect(
        (X + 40 + a * 10) | 0,
        (Y - 15 - a * 14) | 0,
        2 + ((a * 3) | 0),
        2 + ((a * 2) | 0),
        '#c9ccd6',
      );
    }
    x.globalAlpha = 1;
    spr(X, Y, [
      [0, -4, 56, 5, '#e9e3d3'],
      [6, -9, 40, 5, '#d8d4c4'],
      [38, -13, 5, 4, '#c84a4a'],
    ]);
    for (let i = 8; i < 44; i += 4) rect(X + i, Y - 8, 2, 2, '#ffd27a');
    rect(X, Y, 56, 1, '#2b2b3a');
    rect(X + 6, Y - 10, 40, 1, SN);
    x.globalAlpha = 0.3;
    rect(X, Y + 2, 56, 3, '#e9e3d3');
    x.globalAlpha = 1;
    for (let i = 0; i < 56; i += 3)
      rect(X + i, Y - 15 + ((i / 3) % 2), 1, 1, ['#ff5f5f', '#ffd25f', '#5fd3ff'][i % 3]);
    x.globalAlpha = 0.5;
    rect(X + 56, Y - 1, 6, 1, SN);
    rect(X + 60, Y, 5, 1, SN);
    x.globalAlpha = 1;
  }
}
function drawKites(off) {
  for (let i = 0; i < 3; i++) {
    const span = W + 80,
      kx = ((((90 + i * 130 - off * 0.2 - t * 4) % span) + span) % span) - 40,
      ky = G * 0.16 + i * G * 0.08 + Math.sin(t * 1.3 + i) * 5;
    x.strokeStyle = 'rgba(232,236,255,.3)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(kx + 3, ky + 7);
    x.lineTo(kx + 30 + i * 10, G - 26);
    x.stroke();
    const cs = [
      ['#ff5f5f', '#ffd25f'],
      ['#5fd3ff', '#ff5fa2'],
      ['#b6ff5f', '#a07fc0'],
    ][i];
    for (let r = 0; r < 7; r++) {
      const w = r < 4 ? r * 2 + 1 : (6 - r) * 2 + 1;
      rect((kx + 3 - (w >> 1)) | 0, (ky + r) | 0, w, 1, r < 4 ? cs[0] : cs[1]);
    }
    for (let k = 0; k < 6; k++)
      rect((kx + 3 + k * 2) | 0, (ky + 8 + k * 2 + Math.sin(t * 6 + k) * 1.5) | 0, 1, 1, cs[k % 2]);
  }
}
function drawWheel(off) {
  const o = -((off * 0.35) % 480),
    r = Math.min(40, G * 0.2) | 0;
  for (const c of [o, o + 480]) {
    const cx = c + 250,
      cy = G - r - 14;
    if (cx < -r - 10 || cx > W + r + 10) continue;
    x.strokeStyle = '#2a2a55';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - r * 0.55, G);
    x.moveTo(cx, cy);
    x.lineTo(cx + r * 0.55, G);
    x.stroke();
    x.lineWidth = 1;
    x.strokeStyle = '#4b4880';
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.stroke();
    const a0 = t * 0.25;
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i * Math.PI) / 6,
        ex = cx + Math.cos(a) * r,
        ey = cy + Math.sin(a) * r;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(ex, ey);
      x.stroke();
      rect((ex - 2) | 0, (ey + 1) | 0, 4, 3, ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4]);
      rect((ex - 2) | 0, (ey + 1) | 0, 4, 1, SN);
    }
    for (let i = 0; i < 24; i++) {
      const a = -a0 + (i * Math.PI) / 12;
      if ((((t * 3) | 0) + i) % 2)
        rect((cx + Math.cos(a) * (r - 3)) | 0, (cy + Math.sin(a) * (r - 3)) | 0, 1, 1, '#ffe2a0');
    }
    rect((cx - 2) | 0, (cy - 2) | 0, 4, 4, '#ffd27a');
  }
}

const hsh = (n) => {
  n = n ^ 61 ^ (n >>> 16);
  n = n + (n << 3);
  n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d);
  return (n ^ (n >>> 15)) >>> 0;
};
function drawLife(Z, off) {
  const o = -((off * 0.35) % 480);
  if (Z.dyn)
    for (const c of [o, o + 480])
      for (const d of Z.dyn) {
        const [k, dx, dy] = d,
          sx = c + dx;
        if (sx < -10 - (d[3] || 0) || sx > W + 4) continue;
        if (DYN[k]) DYN[k](sx, dy, d);
        else if (k === 'spit') {
          x.fillStyle = 'rgba(255,120,40,.35)';
          x.fillRect(sx - 1.5, dy, 1, 7);
          for (let i = 0; i < 7; i++) {
            const w = 3 - i * 0.25;
            x.fillStyle = (i + ((t * 6) | 0)) % 2 ? '#a85a2a' : '#7a3a1a';
            x.fillRect(sx + 1.5 - w / 2, dy + i, w, 1);
          }
          x.fillStyle = '#c9ccd6';
          x.fillRect(sx + 1.25, dy - 1, 0.5, 9);
        } else {
          for (let i = 0; i < 12; i++) {
            const yy = dy + i * 0.5,
              ph = (i * 0.5 + t * 4) % 3;
            x.fillStyle = ph < 1 ? '#d8343a' : ph < 2 ? '#ffffff' : '#2a5ab8';
            x.fillRect(sx, yy, 2, 0.5);
          }
          x.fillStyle = '#c9ccd6';
          x.fillRect(sx - 0.25, dy - 0.5, 2.5, 0.5);
          x.fillRect(sx - 0.25, dy + 6, 2.5, 0.5);
        }
      }
  if (Z.wins && Z.wins.length)
    for (const c of [o, o + 480])
      for (let k = 0; k < 5; k++) {
        const w = Z.wins[hsh(500 + k * 7) % Z.wins.length];
        if (!w[2]) continue;
        const sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        const ph = (t * 0.12 + k * 0.37) % 1,
          px_ = sx - 1.5 + ph * 7;
        if (px_ > sx - 1.2 && px_ < sx + 3.7) {
          x.fillStyle = '#7a4a2a';
          x.fillRect(Math.max(sx, px_), w[1] + 2.5, Math.min(1.5, sx + 4 - px_), 4.5);
          x.fillRect(Math.max(sx, px_ + 0.25), w[1] + 1.5, Math.min(1, sx + 4 - px_ - 0.25), 1);
        }
      }
  if (Z.wins && Z.wins.length)
    for (const c of [o, o + 480])
      for (let k = 0; k < 2; k++) {
        const w = Z.wins[hsh(900 + k * 5) % Z.wins.length],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        const sy = w[1] + 7,
          tl = Math.sin(t * 2.2 + k) * 1;
        rect(sx + 0.5, sy - 2.5, 2, 2.5, '#111118');
        rect(sx, sy - 3.5, 1.5, 1.5, '#111118');
        rect(sx, sy - 4, 0.5, 0.5, '#111118');
        rect(sx + 1, sy - 4, 0.5, 0.5, '#111118');
        rect(sx + 0.25, sy - 3, 0.5, 0.5, '#ffe066');
        rect(sx + 2.5, sy - 1 + tl * 0.5, 0.5, 1.5, '#111118');
        rect(sx + 2.5 + (tl > 0 ? 0.5 : 0), sy - 1.5 + tl * 0.5, 0.5, 0.5, '#111118');
      }
  if (Z.chim)
    for (const c of [o, o + 480])
      for (const [cx_, cy_] of Z.chim) {
        const sx = c + cx_;
        if (sx < -20 || sx > W + 10) continue;
        for (let i = 0; i < 4; i++) {
          const a = (t * 0.35 + i / 4 + cx_ * 0.013) % 1;
          x.globalAlpha = 0.32 * (1 - a);
          x.fillStyle = '#c9ccd6';
          x.beginPath();
          x.ellipse(sx + a * (5 + wind * 0.08), cy_ - a * 14, 1 + a * 3, 1 + a * 2.4, 0, 0, 7);
          x.fill();
        }
        x.globalAlpha = 1;
      }
  if (Z.runway)
    for (const c of [o, o + 480])
      for (let i = 0; i < 15; i++) {
        const sx = c + i * 32 + 6;
        if (sx < -4 || sx > W + 4) continue;
        const on = ((t * 6) | 0) % 15 === i;
        x.globalAlpha = on ? 1 : 0.45;
        x.fillStyle = on ? '#ffffff' : '#7ab8ff';
        x.fillRect(sx, G - 13.5, 1, 0.5);
        if (on) {
          x.globalCompositeOperation = 'lighter';
          x.globalAlpha = 0.6;
          x.drawImage(glow, sx - 6, G - 19, 12, 12);
          x.globalCompositeOperation = 'source-over';
        }
        x.globalAlpha = 1;
      }
  if (Z.wins && Z.wins.length) {
    const n = Z.wins.length,
      ep = (t * 0.5) | 0;
    for (const c of [o, o + 480]) {
      for (let k = 0; k < 6; k++) {
        const w = Z.wins[hsh(ep * 7 + k) % n],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        rect(sx, w[1], 4, 7, w[2] ? '#3b3b78' : '#ffd27a');
        if (!w[2]) rect(sx, w[1], 4, 1, '#f0a84a');
      }
      for (let k = 0; k < 3; k++) {
        const w = Z.wins[hsh(1000 + k) % n],
          sx = c + w[0];
        if (sx < -6 || sx > W) continue;
        x.globalAlpha = 0.85;
        rect(
          sx,
          w[1],
          4,
          7,
          ['#7a9aff', '#5a7adf', '#9ab8ff', '#4a6acf'][hsh(((t * 7) | 0) + k * 13) % 4],
        );
        x.globalAlpha = 1;
      }
    }
  }
  if (Z.neon)
    for (const c of [o, o + 480])
      Z.neon.forEach((nn, i) => {
        const sx = c + nn[0];
        if (sx < -30 || sx > W) return;
        if (hsh(((t * 9) | 0) + i * 131) % 60 < 2) rect(sx, nn[1], nn[2], nn[3], '#2a1030');
      });
  if (Z.ppl) {
    const span = W + 40;
    for (let i = 0; i < 5; i++) {
      const v = (i % 2 ? 1 : -1) * (5 + i * 2),
        px = (((((i * 97 + t * v - off * 0.35) % span) + span) % span) - 20) | 0,
        py = G - 1,
        f = ((t * (3 + i * 0.4)) | 0) % 2,
        col = ['#d8343a', '#2f8f7a', '#ffd25f', '#5fd3ff', '#ff5fa2'][i];
      rect(px, py - 10, 3, 6, '#1c1b3e');
      rect(px + (v > 0 ? 2 : 0), py - 9, 1, 1, col);
      rect(px, py - 12, 3, 2, '#1c1b3e');
      rect(px, py - 13, 3, 1, col);
      rect(px + (f ? 0 : 1), py - 4, 1, 4, '#1c1b3e');
      rect(px + (f ? 2 : 1), py - 4, 1, 4, '#1c1b3e');
    }
  }
}

/* ---------- shared sky & effects ---------- */
// per-zone night skies; Kreuzberg (null) keeps the default dusk sky
const SKYP = [
  null,
  { c: ['#080a2e', '#22226a', '#5e4a9e', '#c48ac0'], m: 'crescent', st: 1, band: '190,170,255' },
  { c: ['#02040f', '#0a1430', '#24405e', '#7aa098'], m: 'moon', st: 2.4 },
  { c: ['#1c0e26', '#4a2840', '#b0603e', '#ffcc70'], m: 'big', st: 0.6 },
  { c: ['#05082a', '#121e5e', '#2e4a98', '#8ab4ec'], m: 'big', st: 1.6 },
  { c: ['#04121e', '#0e3040', '#2a6470', '#8ac8b4'], m: 'moon', st: 1, band: '150,230,200' },
  { c: ['#14061e', '#3e0e50', '#9a2470', '#ff7a6a'], m: 'crescent', st: 0.5 },
  { c: ['#0e1438', '#3a3478', '#d0705a', '#ffc070'], m: 'sun', st: 0.5 },
  { c: ['#010814', '#06223e', '#105a78', '#40d0d0'], m: 'crescent', st: 0.8, band: '80,220,255' },
  { c: ['#16061a', '#40122e', '#982e52', '#ffa06a'], m: 'moon', st: 0.8 },
];
let SKYC = [];
function skyOf(z) {
  if (!SKYP[z]) return sky;
  if (!SKYC[z]) {
    const s0 = seed;
    seed = 31 + z * 131;
    SKYC[z] = mkSky(SKYP[z]);
    seed = s0;
    for (let k = 0; k < NZ; k++)
      if (SKYC[k] && k !== z && k !== zIdx % NZ && k !== prevZ) SKYC[k] = null;
  }
  return SKYC[z];
}
function mkSky(p) {
  const c = p ? p.c : ['#161842', '#3f3474', '#b95a7c', '#f2a25a'],
    m = p ? p.m : 'moon';
  return layer(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, G);
    gr.addColorStop(0, c[0]);
    gr.addColorStop(0.5, c[1]);
    gr.addColorStop(0.82, c[2]);
    gr.addColorStop(1, c[3]);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    if (p && p.band) {
      // soft glowing bands: river mist or city glow
      for (let i = 0; i < 3; i++) {
        const by = G * (0.25 + i * 0.12),
          bg = g.createLinearGradient(0, by - 10, 0, by + 10);
        bg.addColorStop(0, 'rgba(' + p.band + ',0)');
        bg.addColorStop(0.5, 'rgba(' + p.band + ',' + (0.07 - i * 0.015) + ')');
        bg.addColorStop(1, 'rgba(' + p.band + ',0)');
        g.fillStyle = bg;
        for (let xx = 0; xx < W; xx += 4)
          g.fillRect(xx, by - 10 + Math.sin(xx * 0.03 + i * 2) * 6, 4, 20);
      }
    }
    g.fillStyle = '#fff';
    const st = [];
    for (let i = 0; i < ((W * G) / 500) * (p ? p.st : 1); i++) {
      const sx = ((rnd() * W * 2) | 0) / 2,
        sy = ((rnd() * G * (m === 'sun' ? 0.6 : 1)) | 0) / 2,
        a = 0.25 + rnd() * 0.7;
      st.push([sx | 0, sy | 0]);
      g.globalAlpha = a;
      g.fillRect(sx, sy, a > 0.6 ? 1 : 0.5, a > 0.6 ? 1 : 0.5);
    }
    if (!p) stars = st;
    g.globalAlpha = 1;
    const mx = W - 52,
      my = Math.max(30, G * 0.18) | 0;
    if (m === 'sun') {
      const sy = (G * 0.55) | 0,
        rg = g.createRadialGradient(mx, sy, 6, mx, sy, 60);
      rg.addColorStop(0, 'rgba(255,190,110,.55)');
      rg.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = rg;
      g.fillRect(mx - 60, sy - 60, 120, 120);
      g.fillStyle = '#ffd08a';
      g.beginPath();
      g.arc(mx, sy, 14, 0, 7);
      g.fill();
      g.fillStyle = '#ffb060';
      for (let k = 0; k < 4; k++) g.fillRect(mx - 14, sy + 3 + k * 3, 28, 1);
      return;
    }
    const r = m === 'big' ? 13 : 9,
      rg = g.createRadialGradient(mx, my, 4, mx, my, r * 3.4);
    rg.addColorStop(0, 'rgba(255,233,196,' + (m === 'big' ? 0.45 : 0.35) + ')');
    rg.addColorStop(1, 'rgba(255,233,196,0)');
    g.fillStyle = rg;
    g.fillRect(mx - r * 3.4, my - r * 3.4, r * 6.8, r * 6.8);
    if (m === 'crescent') {
      const mc = document.createElement('canvas'),
        mg = mc.getContext('2d');
      mc.width = mc.height = r * 2 + 2;
      mg.fillStyle = '#ffe9c4';
      mg.beginPath();
      mg.arc(r + 1, r + 1, r, 0, 7);
      mg.fill();
      mg.globalCompositeOperation = 'destination-out';
      mg.beginPath();
      mg.arc(r + 5, r - 1, r - 1, 0, 7);
      mg.fill();
      g.drawImage(mc, mx - r - 1, my - r - 1);
      return;
    }
    g.fillStyle = '#ffe9c4';
    g.beginPath();
    g.arc(mx, my, r, 0, 7);
    g.fill();
    const k = r / 9;
    g.fillStyle = '#e9cf9f';
    g.fillRect(mx - 3 * k, my - 2 * k, 3 * k, 3 * k);
    g.fillRect(mx + 3 * k, my + 3 * k, 2 * k, 2 * k);
    g.fillRect(mx - k, my + 5 * k, 2 * k, k);
    g.fillStyle = '#d8bc8a';
    g.fillRect(mx - 2.5 * k, my - 1.5 * k, 1.5 * k, 1.5 * k);
    g.fillRect(mx + 4 * k, my - 5 * k, 1.5 * k, 1.5 * k);
    g.fillRect(mx - 6 * k, my + 2 * k, k, k);
    g.fillStyle = '#fff6e0';
    g.fillRect(mx - 6 * k, my - 4 * k, 2, 0.5);
    g.fillRect(mx - 7 * k, my - 3 * k, 0.5, 3);
  });
}
function build() {
  seed = 7;
  ZC = [];
  zPre = null;
  bufC.width = W * S;
  bufC.height = H * S;
  bx.setTransform(S, 0, 0, S, 0, 0);
  bx.imageSmoothingEnabled = false;
  SKYC = [];
  sky = mkSky(null);
  cloud = layer(40, 11, (g) => {
    g.fillStyle = 'rgba(98,80,150,.75)';
    g.fillRect(6, 4, 30, 6);
    g.fillRect(12, 1, 14, 4);
    g.fillRect(2, 7, 36, 3);
    g.fillStyle = 'rgba(190,120,160,.55)';
    g.fillRect(12, 1, 14, 1);
    g.fillRect(6, 4, 6, 1);
    g.fillRect(26, 4, 10, 1);
  });
  clouds = [0, 1, 2, 3].map((i) => ({
    x: (i * (W + 60)) / 4 + rnd() * 30,
    y: 8 + rnd() * G * 0.3,
  }));
  glow = layer(64, 64, (g) => {
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,196,120,.6)');
    rg.addColorStop(1, 'rgba(255,196,120,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  });
  vig = layer(W, H, (g) => {
    const rg = g.createRadialGradient(
      W / 2,
      H * 0.55,
      H * 0.3,
      W / 2,
      H * 0.55,
      Math.max(W, H) * 0.75,
    );
    rg.addColorStop(0, 'rgba(6,6,24,0)');
    rg.addColorStop(1, 'rgba(6,6,24,.5)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
  });
  ray = layer(40, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(255,214,150,.5)');
    gr.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(17, 0);
    g.lineTo(23, 0);
    g.lineTo(40, 64);
    g.lineTo(0, 64);
    g.closePath();
    g.fill();
  });
  mrays = layer(W, H, (g) => {
    const mx = W - 52,
      my = Math.max(30, G * 0.18);
    g.translate(mx, my);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate(1.9 + i * 0.22);
      const gr = g.createLinearGradient(0, 0, G, 0);
      gr.addColorStop(0, 'rgba(255,236,200,.09)');
      gr.addColorStop(1, 'rgba(255,236,200,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, -2);
      g.lineTo(G * 1.2, -14 - i * 3);
      g.lineTo(G * 1.2, 14 + i * 3);
      g.lineTo(0, 2);
      g.fill();
      g.restore();
    }
  });
  refC.width = W * S;
  refC.height = Math.max(2, (H - G) * S);
  lane = layer(W, H, (g) => {
    const lg = g.createLinearGradient(0, G - 52, 0, G);
    lg.addColorStop(0, 'rgba(10,10,32,0)');
    lg.addColorStop(1, 'rgba(10,10,32,.42)');
    g.fillStyle = lg;
    g.fillRect(0, G - 52, W, 52);
  });
  // these three are transparent above their gradient and below the street: drawn as bands
  lane.y0 = Math.max(0, G - 52);
  lane.y1 = G;
  fogL = layer(W, H, (g) => {
    const fg = g.createLinearGradient(0, G - G * 0.5, 0, G);
    fg.addColorStop(0, 'rgba(150,90,150,0)');
    fg.addColorStop(1, 'rgba(170,100,150,.22)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, G);
  });
  fogL.y0 = G * 0.5;
  fogL.y1 = G;
  fog = layer(W, H, (g) => {
    const fg = g.createLinearGradient(0, G - G * 0.45, 0, G);
    fg.addColorStop(0, 'rgba(150,90,150,0)');
    fg.addColorStop(1, 'rgba(190,110,150,.32)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, G);
  });
  fog.y0 = G * 0.55;
  fog.y1 = G;
  shadow = layer(32, 8, (g) => {
    const rg = g.createRadialGradient(16, 4, 0, 16, 4, 16);
    rg.addColorStop(0, 'rgba(6,6,20,.55)');
    rg.addColorStop(1, 'rgba(6,6,20,0)');
    g.setTransform(1, 0, 0, 0.25, 0, 3);
    g.fillStyle = rg;
    g.fillRect(0, -16, 32, 32);
  });
  bokeh = layer(16, 16, (g) => {
    const rg = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    rg.addColorStop(0, 'rgba(240,244,255,.9)');
    rg.addColorStop(0.5, 'rgba(240,244,255,.35)');
    rg.addColorStop(1, 'rgba(240,244,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 16, 16);
  });
  flakes = [0, 1, 2, 3, 4, 5].map(() => ({
    x: rnd() * W,
    y: rnd() * H,
    s: 30 + rnd() * 30,
    z: 0.6 + rnd() * 0.8,
  }));
  snow = [];
  for (let i = 0; i < (W * H) / 800; i++)
    snow.push({ x: rnd() * W, y: rnd() * H, s: 8 + rnd() * 18, z: rnd() < 0.25 });
}
