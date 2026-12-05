/*
 * Rudi Runs – zone 2/10 (ZN[1]): Spreeufer – Oberbaumbrücke and the frozen Spree.
 * Zone layers follow one model: far 640, mid 480, near 384, ground tile 64 (see js/scenery.js).
 */
function zSpree(port) {
  const B = G - 34;
  let bl = [];
  const far = layer(640, H, (g) => {
    skyline(g, 640, B, G * 0.08, G * 0.2, '#332e68');
    bl.push(tower(g, 560, (G * 0.55) | 0, '#332e68', B));
    for (let p = 10; p < 640; p += (60 + rnd() * 50) | 0) {
      if (p > 230 && p < 440) continue;
      const bw = (24 + rnd() * 22) | 0,
        bh = (G * 0.12 + rnd() * G * 0.14) | 0;
      g.fillStyle = '#2b2a5e';
      g.fillRect(p, B - bh, bw, bh);
      for (let y = B - bh + 3; y < B - 2; y += 3)
        for (let xx = p + 2; xx < p + bw - 2; xx += 3) {
          g.fillStyle = rnd() < 0.25 ? '#9ad0ff' : '#3a3a74';
          g.fillRect(xx, y, 2, 1);
        }
      g.fillStyle = SN;
      g.fillRect(p, B - bh - 1, bw, 1);
    }
    const b0 = 250,
      bw = 180,
      dk = B - 13;
    g.fillStyle = '#6a3446';
    g.fillRect(b0, dk, bw, B - dk);
    g.globalCompositeOperation = 'destination-out';
    for (let a = b0 + 9; a < b0 + bw; a += 18) {
      g.beginPath();
      g.ellipse(a, B, a > b0 + 80 && a < b0 + 100 ? 9 : 7, 8, 0, Math.PI, 0);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#7c4054';
    g.fillRect(b0, dk, bw, 1);
    g.fillStyle = '#4e2434';
    for (let a = b0; a < b0 + bw; a += 4) g.fillRect(a, dk + 2, 2, 1);
    for (const tx of [b0 + 76, b0 + 98]) {
      g.fillStyle = '#6a3446';
      g.fillRect(tx, dk - 24, 9, 24);
      for (let k = 0; k < 6; k++)
        g.fillRect((tx + 4 - k * 0.8) | 0, dk - 30 + k, (k * 1.6 + 1) | 0, 1);
      g.fillRect(tx + 4, dk - 34, 1, 4);
      g.fillStyle = '#ffd27a';
      g.fillRect(tx + 3, dk - 18, 3, 3);
      g.fillRect(tx + 3, dk - 10, 3, 2);
      g.fillStyle = '#4e2434';
      for (let k = 0; k < 9; k += 2) g.fillRect(tx + k, dk - 25, 1, 1);
      g.fillStyle = SN;
      g.fillRect(tx + 2, dk - 28, 5, 1);
    }
    g.fillStyle = '#f2c200';
    g.fillRect(b0 + 14, dk - 4, 34, 3);
    g.fillStyle = '#fff3c4';
    for (let i = b0 + 16; i < b0 + 46; i += 5) g.fillRect(i, dk - 3, 3, 1);
    g.fillStyle = '#4e2434';
    g.fillRect(b0, dk - 6, bw, 1);
    for (let a = b0; a < b0 + bw; a += 6) g.fillRect(a, dk - 6, 1, 6);
    const wg = g.createLinearGradient(0, B, 0, G);
    wg.addColorStop(0, '#24306a');
    wg.addColorStop(1, '#11163a');
    g.fillStyle = wg;
    g.fillRect(0, B, 640, G - B);
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.15 + rnd() * 0.25;
      g.fillStyle = rnd() < 0.6 ? '#ffd27a' : '#9ad0ff';
      g.fillRect((rnd() * 640) | 0, (B + 1 + rnd() * (G - B - 2)) | 0, (1 + rnd() * 4) | 0, 1);
    }
    g.globalAlpha = 0.25;
    g.fillStyle = '#6a3446';
    for (let y = 0; y < 12; y += 2) g.fillRect(b0, B + 1 + y, bw, 1);
    g.globalAlpha = 1;
  });
  const mid = layer(480, H, (g) => {
    for (let i = 0; i < 16; i++) {
      const fx = (rnd() * 470) | 0,
        fy = (B + 4 + rnd() * (G - B - 20)) | 0,
        fw = (6 + rnd() * 14) | 0;
      g.fillStyle = 'rgba(232,236,255,.75)';
      g.fillRect(fx, fy, fw, 2);
      g.fillStyle = 'rgba(232,236,255,.3)';
      g.fillRect(fx + 1, fy + 2, fw - 2, 1);
    }
    const mx = 300,
      my = G - 16;
    g.fillStyle = '#e9e3d3';
    g.fillRect(mx, my - 6, 64, 6);
    g.fillStyle = '#2b2b3a';
    g.fillRect(mx, my, 64, 2);
    g.fillStyle = '#d8d4c4';
    g.fillRect(mx + 8, my - 12, 44, 6);
    g.fillStyle = '#ffd27a';
    for (let i = mx + 10; i < mx + 50; i += 4) g.fillRect(i, my - 10, 2, 2);
    g.fillStyle = SN;
    g.fillRect(mx + 8, my - 13, 44, 1);
    g.fillStyle = '#c84a4a';
    g.fillRect(mx, my - 4, 64, 1);
    g.globalAlpha = 0.25;
    g.fillStyle = '#e9e3d3';
    g.fillRect(mx, my + 3, 64, 4);
    g.globalAlpha = 1;
  });
  const near = layer(384, H, (g) => {
    for (const p of [40, 232]) lampGlow(g, p, G - 38);
    bareTree(g, 300, 30);
    for (let k = 0; k < 6; k++) {
      const wx = 70 + k * 10.5,
        wt = G - 19;
      g.fillStyle = '#c8c4bc';
      g.fillRect(wx, wt, 10, 19);
      const pc = ['#ff5fa2', '#5fd3ff', '#ffd25f', '#b6ff5f', '#a07fc0', '#f07f1d', '#2f8f7a'];
      for (let q = 0; q < 5; q++) {
        g.fillStyle = pc[(k * 3 + q) % 7];
        g.beginPath();
        g.ellipse(
          wx + 2 + rnd() * 6,
          wt + 3 + rnd() * 13,
          1.5 + rnd() * 3,
          1 + rnd() * 3,
          rnd() * 3,
          0,
          7,
        );
        g.fill();
      }
      g.strokeStyle = '#14163a';
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(wx + 1, wt + 14);
      for (let q = 1; q < 8; q++) g.lineTo(wx + 1 + q * 1.1, wt + 14 - Math.sin(q + k) * 3);
      g.stroke();
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(wx + 9.5, wt, 0.5, 19);
      g.fillStyle = SN;
      g.fillRect(wx, wt - 0.5, 10, 1);
    }
    g.fillStyle = '#1d1c40';
    for (let i = 0; i < 384; i += 8) g.fillRect(i, G - 13, 1, 13);
    g.fillRect(0, G - 13, 384, 1);
    g.fillRect(0, G - 7, 384, 1);
    g.fillStyle = SN;
    for (let i = 0; i < 384; i++) if (rnd() < 0.75) g.fillRect(i, G - 14, 1, 1);
    {
      const hx = 150,
        ht = G - 22;
      g.fillStyle = '#4a3020';
      g.fillRect(hx, ht, 26, 22);
      g.fillStyle = '#3a2418';
      for (let i = hx; i < hx + 26; i += 2) g.fillRect(i, ht, 0.5, 22);
      g.fillStyle = '#2a1a12';
      g.beginPath();
      g.moveTo(hx - 3, ht);
      g.lineTo(hx + 13, ht - 6);
      g.lineTo(hx + 29, ht);
      g.fill();
      g.fillStyle = SN;
      g.beginPath();
      g.moveTo(hx - 3, ht);
      g.lineTo(hx + 13, ht - 6);
      g.lineTo(hx + 29, ht);
      g.lineTo(hx + 28, ht + 0.8);
      g.lineTo(hx + 13, ht - 5);
      g.lineTo(hx - 2, ht + 0.8);
      g.fill();
      g.fillStyle = '#ffcf8a';
      g.fillRect(hx + 3, ht + 6, 20, 7);
      g.fillStyle = '#e8a050';
      g.fillRect(hx + 3, ht + 11, 20, 2);
      g.fillStyle = '#6a4a30';
      g.fillRect(hx + 2, ht + 13, 22, 1.5);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = ['#5fd3ff', '#ffd25f', '#ff5fa2', '#b6ff5f', '#ffffff'][i];
        g.fillRect(hx + 5 + i * 4, ht + 8, 1, 3);
      }
      g.fillStyle = '#1a3a5a';
      g.fillRect(hx + 3, ht + 1.5, 20, 3.5);
      pxText(g, 'STRANDBAR', hx + 4.4, ht + 2.2, '#ffd27a', 0.5, 'rgba(255,210,122,.25)');
      for (let i = 0; i <= 14; i++) {
        const lx = hx - 3 + i * 2.3,
          ly = ht + 0.6 + Math.sin((i / 14) * Math.PI) * 2.2;
        g.fillStyle = ['#ff5f5f', '#ffd25f', '#5fd3ff', '#b6ff5f'][i % 4];
        g.fillRect(lx, ly, 0.8, 0.8);
      }
    }
    for (const bp of [20, 110, 250, 360]) {
      g.fillStyle = '#2a2a3a';
      g.beginPath();
      if (g.roundRect) g.roundRect(bp, G - 5, 4, 5, 1.4);
      else g.rect(bp, G - 5, 4, 5);
      g.fill();
      g.fillRect(bp - 0.5, G - 5.5, 5, 1);
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.fillRect(bp + 0.5, G - 4.5, 0.5, 4);
      g.fillStyle = SN;
      g.fillRect(bp - 0.5, G - 6, 5, 0.6);
      g.strokeStyle = '#b89a6a';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(bp + 2, G - 3);
      g.quadraticCurveTo(bp + 8, G + 1, bp + 14, G - 1.5);
      g.stroke();
    }
    g.fillStyle = '#5a3a2a';
    g.fillRect(120, G - 6, 20, 2);
    g.fillRect(120, G - 11, 20, 2);
    g.fillStyle = '#2a2a3a';
    g.fillRect(121, G - 4, 2, 4);
    g.fillRect(137, G - 4, 2, 4);
    g.fillRect(121, G - 9, 1, 3);
    g.fillRect(138, G - 9, 1, 3);
    g.fillStyle = SN;
    g.fillRect(120, G - 7, 20, 1);
    g.fillRect(120, G - 12, 20, 1);
    g.fillStyle = '#1d1c40';
    g.fillRect(182, G - 24, 2, 24);
    g.strokeStyle = '#f07f1d';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(183, G - 26, 4, 0, 7);
    g.stroke();
    g.fillStyle = '#fff';
    g.fillRect(178, G - 27, 2, 2);
    g.fillRect(186, G - 27, 2, 2);
    g.fillRect(182, G - 31, 2, 2);
    for (const p of [40, 232]) {
      const ly = G - 38;
      g.fillStyle = '#1d1c40';
      g.fillRect(p + 1, ly + 4, 2, 34);
      g.fillRect(p - 1, ly - 1, 6, 6);
      g.fillRect(p, ly - 3, 4, 2);
      g.fillRect(p + 1, ly - 5, 2, 2);
      g.fillStyle = '#ffe2a0';
      g.fillRect(p, ly, 4, 4);
      g.fillStyle = SN;
      g.fillRect(p - 1, ly - 4, 6, 1);
    }
  });
  const gnd = layer(64, H - G, (g, w, h) => {
    const sw = port ? 28 : h;
    g.fillStyle = '#5e6088';
    g.fillRect(0, 0, w, sw);
    g.fillStyle = '#9a9cbc';
    g.fillRect(0, 0, w, 1);
    for (let y = 2; y < sw; y += 4) {
      const o = (((y / 4) | 0) % 2) * 4;
      g.fillStyle = '#45476a';
      g.fillRect(0, y, w, 1);
      for (let xx = o; xx < w; xx += 8) g.fillRect(xx, y, 1, 4);
    }
    g.fillStyle = SN;
    for (let i = 0; i < w; i++) {
      if (rnd() < 0.6) g.fillRect(i, 1, 1, 1);
      if (rnd() < 0.25) g.fillRect(i, 2 + ((rnd() * 4) | 0), 1, 1);
    }
    if (port) {
      g.fillStyle = '#8a8cab';
      g.fillRect(0, sw, w, 3);
      g.fillStyle = SN;
      g.fillRect(0, sw, w, 1);
      g.fillStyle = '#6a6c8a';
      g.fillRect(0, sw + 3, w, 4);
      const wg = g.createLinearGradient(0, sw + 7, 0, h);
      wg.addColorStop(0, '#1c2556');
      wg.addColorStop(1, '#0e1230');
      g.fillStyle = wg;
      g.fillRect(0, sw + 7, w, h - sw - 7);
      for (let i = 0; i < 30; i++) {
        g.fillStyle = rnd() < 0.5 ? '#2a3570' : '#3a4a8a';
        g.fillRect((rnd() * w) | 0, (sw + 9 + rnd() * (h - sw - 10)) | 0, (2 + rnd() * 4) | 0, 1);
      }
      g.fillStyle = 'rgba(232,236,255,.7)';
      g.fillRect(10, sw + 14, 8, 2);
      g.fillRect(40, sw + 22, 5, 1);
    }
  });
  return {
    far,
    mid,
    near,
    gnd,
    blinks: bl,
    lamps: [40, 232],
    lampY: G - 38,
    dFar: drawSpree,
    walk: 4,
  };
}
