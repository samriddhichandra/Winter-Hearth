import { ell, rr, poly, line, glow, grad, snowCap, bow, drawFood } from "./canvasPrimitives.js";
import { drawChaiWallah } from "./renderCharacters.js";
import { OUTFITS, BK, TX, BX, SEATS, clamp, mix, goalFor, CAT_PATH, KX, KY, BATCH, PERCH, lerp } from "./constants.js";

// With t: animated sky, aurora and smoke. Without t: the static village, on a transparent layer.
export function drawStars(c, t, x, y, spread) {
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + t, px = x + Math.cos(a) * spread * ((i % 3) + 1) / 3, py = y + Math.sin(a * 1.3) * spread * 0.4, r = 3 + 3 * Math.abs(Math.sin(t * 5 + i)); line(c, [px - r, py, px + r, py], "#ffe27a", 2.5); line(c, [px, py - r, px, py + r], "#ffe27a", 2.5); ell(c, px + 7, py + 9, 2, 2, "#c9803a"); }
}

export function drawLantern(c, t, swing) {
  c.save(); c.translate(595, 222); c.rotate(Math.sin(t * 7) * 0.22 * Math.max(0, swing));
  line(c, [0, 0, 0, 34], "#2b1d18", 3); glow(c, 0, 58, 70, "rgba(255,190,80,.7)");
  rr(c, -17, 38, 34, 42, 9, "#ffd978", "#4b2413"); poly(c, [[-22, 40], [0, 24], [22, 40]], "#a30f2c"); line(c, [0, 42, 0, 78], "#4b2413", 3); rr(c, -12, 78, 24, 7, 3, "#4b2413");
  c.restore();
}

// Cache the generated cloud art so animation frames can reuse one canvas.
let cloudSprite;

export function getCloud() {
  if (cloudSprite) return cloudSprite;
  const el = document.createElement("canvas"); el.width = 520; el.height = 300;
  const c = el.getContext("2d"), frac = (n) => n - Math.floor(n);
  const puffs = Array.from({ length: 34 }, (_, i) => {
    const u = frac(i * 0.618), hump = Math.sin(u * Math.PI);
    return [70 + u * 380, 232 - hump * 150 * frac(i * 0.377 + 0.3), 26 + hump * 36 * frac(i * 0.733 + 0.4)];
  }).sort((a, b) => a[1] - b[1]);
  puffs.forEach(([x, y, r]) => {
    const g = grad(c, y - r, y + r, "#fff1d6", "#8b6d9c");
    g.addColorStop(0.2, "#f9b88b"); g.addColorStop(0.6, "#8b6d9c");
    ell(c, x, y, r, r * 0.92, g);
  });
  ell(c, 260, 244, 240, 34, "#8b6d9c");
  c.globalCompositeOperation = "source-atop";
  const under = grad(c, 140, 275, "rgba(73,76,125,0)", "#494c7d"); c.fillStyle = under; c.fillRect(0, 0, 520, 300);
  return (cloudSprite = el);
}

export function drawCirrus(c, W, H, t, d) {
  for (let i = 0; i < 9; i++) {
    const w = 90 + ((i * 71) % 150), x = ((i * 233 + t * (2 + (i % 3))) % (W + w * 2)) - w, y = H * (0.04 + ((i * 37) % 26) / 100);
    c.save(); c.translate(x, y); c.rotate(-0.03); c.scale(1, 0.045);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w), rgb = i % 2 ? "255,214,190" : "196,178,232";
    g.addColorStop(0, `rgba(${rgb},${d === 1 ? 0.2 : 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ell(c, 0, 0, w, w, g); c.restore();
  }
}

export function drawCloudsAndHills(c, t, left, right, d) {
  const img = getCloud();
  [[0.75, 4, 0.6, 330, 610, 90], [1.05, 7, 0.82, 400, 760, 430], [1.25, 11, 0.95, 480, 900, 40]].forEach(([k, speed, alpha, base, period, start]) => {
    c.globalAlpha = alpha * d;
    for (let x = Math.floor((left - start - t * speed) / period - 1) * period + start + t * speed; x < right; x += period) c.drawImage(img, x, base - 265 * k, 520 * k, 300 * k);
  });
  c.globalAlpha = 1;
  [[440, 55, "#8d7099", "#565083"], [485, 40, "#a989ab", "#66609a"]].forEach(([y, amp, top, low], n) => {
    const ridge = (x) => y - Math.abs(Math.sin(x * 0.0045 + n * 2)) * amp - Math.sin(x * 0.011 + n) * 12;
    c.beginPath(); c.moveTo(left, 560);
    for (let x = left; x <= right + 20; x += 20) c.lineTo(x, ridge(x));
    c.lineTo(right + 20, 560); c.fillStyle = grad(c, y - amp, 540, top, low); c.fill();
    c.beginPath();
    for (let x = left; x <= right + 20; x += 20) c.lineTo(x, ridge(x) + 2);
    c.strokeStyle = "rgba(255,196,150,.75)"; c.lineWidth = 5; c.stroke();
  });
}

export function drawStaticBackground(c, W, H, s, ox, oy) {
  const left = -ox / s - 50, right = (W - ox) / s + 50;
  c.clearRect(0, 0, W, H); c.save(); c.translate(ox, oy); c.scale(s, s);
  for (let x = Math.floor(left / 190) * 190, i = 0; x < right; x += 190, i++) {
    const h = 190 + ((i * 67) % 90), top = 540 - h, n = ((i % 4) + 4) % 4;
    const col = ["#85526a", "#4d648a", "#945a48", "#625a88"][n], shade = ["#553246", "#2f3f5c", "#5e382e", "#3b3657"][n];

    rr(c, x + 130, top - 95, 24, 75, 3, "#6b4046");
    snowCap(c, x + 134, x + 150, top - 97, 9);
    rr(c, x + 10, top, 160, h, 4, grad(c, top, 540, col, shade));
    poly(c, [[x - 8, top + 8], [x + 90, top - 90], [x + 188, top + 8]], "#f1f6ff");
    poly(c, [[x + 14, top + 2], [x + 90, top - 72], [x + 166, top + 2]], shade);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
      const wx = x + 34 + k * 75, wy = top + 35 + r * 75;
      glow(c, wx + 18, wy + 22, 42, "rgba(255,180,70,.3)");
      rr(c, wx, wy, 37, 46, 14, "#ffc962", "#3a2430");
      line(c, [wx + 18, wy, wx + 18, wy + 46], "#3a2430", 3); line(c, [wx, wy + 23, wx + 37, wy + 23], "#3a2430", 3);
      snowCap(c, wx, wx + 36, wy + 49, 8);
    }
  }
  // Soft haze on the houses only, so the stalls stand out
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(135,120,175,.25)"; c.fillRect(left, 100, right - left, 460);
  c.globalCompositeOperation = "source-over";

  c.fillStyle = grad(c, 530, 700, "#dbe6fa", "#8598c4"); c.fillRect(left, 540, right - left, (H - oy) / s);
  for (let x = left; x < right; x += 120) ell(c, x, 545, 100, 22, "#e8f0ff");
  for (let i = 0; i < 60; i++) ell(c, left + ((i * 137) % (right - left)), 590 + ((i * 53) % 110), 20, 4, "rgba(255,190,100,.14)");
  c.restore();
}

export function drawBackground(c, W, H, s, ox, oy, day = 1, t) {
  const left = -ox / s - 50, right = (W - ox) / s + 50;
  if (t !== undefined) {
    const d = day; // 0 afternoon, 1 dusk, 2 night
    const sky = c.createLinearGradient(0, 0, 0, Math.max(1, oy + 500 * s));
    [0, 0.3, 0.55, 0.8, 1].forEach((at, i) => sky.addColorStop(at, mix(i, d)));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (let i = 0; i < lerp([8, 40, 120], d); i++) ell(c, (i * 191) % W, (i * 83) % (H * 0.4), 1.4, 1.4, `rgba(255,255,230,${0.5 + 0.5 * Math.sin(t * 2 + i)})`);
    drawCirrus(c, W, H, t, d > 1.5 ? 1 : 0);
    ["80,255,170", "170,110,255", "90,230,200"].forEach((rgb, i) => {
      const y = (x) => H * (0.1 + i * 0.06) + Math.sin(x * 0.009 + t * 0.35 + i * 2) * 28 + Math.sin(x * 0.021 - t * 0.2) * 10;
      const g = grad(c, H * (0.06 + i * 0.06), H * (0.24 + i * 0.06), `rgba(${rgb},0)`, `rgba(${rgb},0)`);
      g.addColorStop(0.45, `rgba(${rgb},${lerp([0.03, 0.1, 0.3], d)})`);
      c.beginPath();
      for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y(x) - 35);
      for (let x = W + 20; x >= 0; x -= 20) c.lineTo(x, y(x) + 55);
      c.fillStyle = g; c.fill();
    });
    const mx = W * 0.86, my = H * 0.11;
    glow(c, mx, my, 120, "rgba(255,236,196,.32)"); glow(c, mx, my, 62, "rgba(255,244,214,.5)");
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(mx + 12, my - 8, 27, 0, 7); c.clip("evenodd"); ell(c, mx, my, 30, 30, "#fff2c9"); c.restore();
    c.save(); c.translate(ox, oy); c.scale(s, s); drawCloudsAndHills(c, t, left, right, lerp([1, 0.9, 0.45], d)); c.restore();
    const cycle = t % 25;
    if (cycle < 10) {
      c.save(); c.translate(W * (1.15 - cycle * 0.13), H * 0.12 + Math.sin(cycle * 2) * 7); c.scale(0.7, 0.7);
      const ink = "#090b1d";
      [-58, -20].forEach((x) => { ell(c, x, 0, 16, 8, ink); ell(c, x - 18, -11, 7, 6, ink); line(c, [x - 8, -3, x - 18, -11], ink, 6); line(c, [x - 19, -15, x - 14, -27], ink, 2); [-1, 1].forEach((k) => line(c, [x + k * 9, 4, x + k * 17 + Math.sin(t * 8 + k) * 4, 18], ink, 3)); });
      line(c, [-60, -2, 8, 4, 30, -6], ink, 1.5);
      poly(c, [[22, -10], [36, 10], [68, 8], [76, -20], [60, -6]], ink); line(c, [22, 17, 50, 22, 80, 10], ink, 3); ell(c, 50, -16, 10, 12, ink); ell(c, 48, -32, 7, 7, ink); ell(c, 68, -18, 11, 12, ink);
      c.restore();
    }
    c.save(); c.translate(ox, oy); c.scale(s, s);
    for (let x = Math.floor(left / 190) * 190, i = 0; x < right; x += 190, i++) {
      const top = 540 - (190 + ((i * 67) % 90)) - 100;
      for (let j = 0; j < 6; j++) { const k = (t * 0.12 + j / 6 + i * 0.37) % 1; ell(c, x + 142 + Math.sin(k * 8 + i) * 14 * k + k * 22, top - k * 110, 6 + k * 14, 5 + k * 12, `rgba(225,230,245,${0.45 * (1 - k)})`); }
    }
    c.restore();
    return;
  }
  drawStaticBackground(c, W, H, s, ox, oy);
}

export function drawVillageLife(c, t, left, right) {
  for (let x = Math.floor(left / 190) * 190, i = 0; x < right; x += 190, i++) {
    const top = 540 - (190 + ((i * 67) % 90));
    for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
      if ((i + r * 2 + k) % 3) continue;
      const wx = x + 34 + k * 75, wy = top + 35 + r * 75, px = wx + 18 + Math.sin(t * 0.5 + i * 2 + r) * 11;
      c.save(); c.beginPath(); c.rect(wx + 2, wy + 6, 33, 38); c.clip();
      ell(c, px, wy + 24 + Math.sin(t * 2 + i) * 1.5, 7, 8, "rgba(105,48,30,.75)"); ell(c, px, wy + 47, 13, 16, "rgba(105,48,30,.75)");
      c.restore(); line(c, [wx + 18, wy, wx + 18, wy + 46], "#3a2430", 3); line(c, [wx, wy + 23, wx + 37, wy + 23], "#3a2430", 3);
    }
  }
}

export function drawTrees(c, t, left, right) {
  for (let x = Math.floor(left / 320) * 320 + 40; x < right; x += 320) {
    ell(c, x, 558, 70, 10, "rgba(20,25,60,.25)");
    rr(c, x - 10, 520, 20, 40, 4, "#6a3f22", "#3f2212");
    // Bottom tier first, so each upper tier overlaps the one below
    for (let k = 2; k >= 0; k--) {
      const y = 400 + k * 55, w = 45 + k * 20, d = Math.sin(t * 1.1 + x + k * 0.7) * (5 - k * 1.5);
      c.beginPath(); c.moveTo(x + d, y - 85); c.lineTo(x + w, y + 22);
      for (let j = 1; j <= 5; j++) { const px = x + w - (j * w * 2) / 5; c.quadraticCurveTo(px + w / 5, y + 38, px, y + 22); }
      c.closePath(); c.fillStyle = grad(c, y - 85, y + 35, "#2f7560", "#123a37"); c.fill();
      poly(c, [[x + d, y - 85], [x + d + w * 0.38, y - 42], [x + d + w * 0.14, y - 49], [x + d, y - 38], [x + d - w * 0.16, y - 50], [x + d - w * 0.38, y - 42]], "#eef5ff");
      [-0.72, 0.72].forEach((m) => ell(c, x + w * m, y + 17, w * 0.17, 4, "#dfeaff"));
      for (let j = 0; j < 4; j++) {
        const lx = x - w * 0.6 + j * w * 0.4, ly = y + Math.sin((j / 3) * Math.PI) * 8 + 8;
        glow(c, lx, ly, 8, "rgba(255,220,120,.7)");
        ell(c, lx, ly, 2.5, 2.5, "#ffe08a");
      }
    }
    // Star on top
    const sx = x + Math.sin(t * 1.1 + x) * 5;
    glow(c, sx, 312, 24, "rgba(255,215,90,.85)");
    poly(c, Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, r = i % 2 ? 4.5 : 11; return [sx + Math.sin(a) * r, 312 - Math.cos(a) * r]; }), "#ffe27a", "#c9921f");
  }
}

// Warm firelight, screen-blended so it brightens what is already painted.
export function drawHearth(c, t) {
  const f = 0.86 + Math.sin(t * 11) * 0.07 + Math.sin(t * 23.7) * 0.04 + Math.sin(t * 5.3) * 0.04;
  c.save(); c.globalCompositeOperation = "screen";
  poly(c, [[250, 330], [510, 330], [700, 690], [60, 690]], grad(c, 330, 690, `rgba(255,170,50,${0.16 * f})`, "rgba(255,120,30,0)"));
  [[380, 370, 170, 1, 0.34], [380, 480, 290, 0.45, 0.4], [380, 660, 370, 0.22, 0.55]].forEach(([x, y, r, sy, a]) => {
    c.save(); c.translate(x, y); c.scale(1, sy); glow(c, 0, 0, r * (0.96 + f * 0.05), `rgba(255,165,55,${a * f})`); c.restore();
  });
  c.restore();
}

export function drawGlint(c, x, y, t, phase) {
  const a = Math.max(0, Math.sin(t * 1.8 - phase)) ** 10;
  if (a < 0.03) return;
  const r = 2 + a * 6, col = `hsla(${(phase * 40 + t * 30) % 360},90%,88%,${a})`;
  poly(c, [[x, y - r], [x + r * 0.35, y], [x, y + r], [x - r * 0.35, y]], col); poly(c, [[x - r, y], [x, y - r * 0.3], [x + r, y], [x, y + r * 0.3]], col);
}

export function drawIcicles(c, t) {
  for (let i = 0; i < 14; i++) {
    const x = 105 + i * 42, len = 12 + ((i * 7) % 17);
    poly(c, [[x - 5, 198], [x + 5, 198], [x, 198 + len]], "rgba(205,232,255,.85)"); drawGlint(c, x, 198 + len, t, i * 0.45);
  }
}

export function drawMotes(c, t) {
  c.save(); c.globalCompositeOperation = "screen";
  [[572, 329], [708, 333]].forEach(([x, y], n) => {
    for (let i = 0; i < 14; i++) { const k = (t * (0.1 + (i % 4) * 0.025) + i / 14 + n * 0.3) % 1, px = x + Math.sin(i * 5 + t * 0.8) * (14 + k * 30), py = y + 30 - k * 120; c.globalAlpha = Math.sin(k * Math.PI); glow(c, px, py, 7, i % 3 ? "rgba(255,215,110,.9)" : "rgba(255,120,40,.95)"); ell(c, px, py, 1.4, 1.4, "#fff2c0"); }
  });
  c.restore();
}

export function drawDiya(c, x, y, t) {
  const f = Math.sin(t * 9 + x) * 1.5;
  glow(c, x, y - 9, 20, "rgba(255,185,70,.75)"); c.beginPath(); c.arc(x, y - 4, 9, 0, Math.PI); c.fillStyle = "#b55a32"; c.fill();
  poly(c, [[x - 4, y - 7], [x + f, y - 20], [x + 4, y - 7]], "#ffc524"); ell(c, x, y - 7, 4, 3, "#ffe27a");
}

export function drawPatang(c, t, spin = 0) {
  const x = -225 + Math.sin(t * 0.72) * 34, y = 105 + Math.sin(t * 1.25) * 13;
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.9) * 0.12 + spin * Math.PI * 2);
  c.strokeStyle = "rgba(255,245,220,.62)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(6, 18); c.lineTo(4, 37); c.stroke();
  for (let i = 0; i < 5; i++) { const yy = 35 + i * 12, xx = 4 + Math.sin(t * 5 - i * 0.7) * (7 + i * 2); c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 10, yy + 3, xx + Math.sin(t * 7 + i) * 8, yy + 10); c.strokeStyle = ["#f04b61", "#ffd34f", "#43c6c1", "#af77dc", "#ff8c42"][i]; c.lineWidth = 3; c.stroke(); }
  c.beginPath(); c.moveTo(0, -31); c.lineTo(23, 0); c.lineTo(0, 31); c.lineTo(-23, 0); c.closePath(); c.fillStyle = "#e93a58"; c.fill(); c.strokeStyle = "#fff0bd"; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(0, -31); c.lineTo(0, 31); c.moveTo(-23, 0); c.lineTo(23, 0); c.strokeStyle = "rgba(255,231,160,.9)"; c.lineWidth = 1.5; c.stroke();
  poly(c, [[0,-27],[19,0],[0,0]], "#ffd34f"); poly(c, [[0,0],[19,0],[0,27]], "#43c6c1"); poly(c, [[0,-27],[0,0],[-19,0]], "#af77dc");
  c.restore(); return { x, y };
}

export function drawStarTreat(c, star, t) {
  const pulse = 1 + Math.sin(t * 7 + star.phase) * 0.12;
  c.save(); c.translate(star.x, star.y); c.rotate(t * 0.55 + star.phase); c.scale(pulse, pulse);
  glow(c, 0, 0, 24, "rgba(255,215,90,.9)");
  c.fillStyle = "#fff2a0"; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fill(); c.restore();
}

export function drawComboDiyas(c, t, combo) {
  const xs = [-430, -340, -250, -160, -70];
  xs.forEach((x, i) => {
    const lit = i < Math.min(5, combo), y = 648;
    if (lit) { c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(x, y - 7, 2, x, y - 7, 48); g.addColorStop(0, "rgba(255,205,86,.3)"); g.addColorStop(1, "rgba(255,205,86,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y - 2, 48, 13, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(x, y, 13, 6, 0, 0, Math.PI * 2); c.fillStyle = "#a94e32"; c.fill(); c.strokeStyle = "#713625"; c.lineWidth = 1.5; c.stroke();
    if (lit) { const flicker = 1 + Math.sin(t * 17 + i * 2) * 0.12; c.save(); c.translate(x, y - 7); c.scale(flicker, 1); c.beginPath(); c.moveTo(0, 1); c.bezierCurveTo(-9, -8, -2, -17, 1, -23); c.bezierCurveTo(4, -14, 11, -8, 0, 1); c.fillStyle = "#ffb62e"; c.fill(); c.fillStyle = "#fff1a4"; c.beginPath(); c.ellipse(0, -7, 3, 6, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  });
}

export function drawFootprint(c, fp) {
  const alpha = Math.max(0, 1 - fp.age / 3); if (!alpha) return;
  c.save(); c.globalAlpha = alpha * 0.42; c.fillStyle = "#b6dcf2";
  for (let i = 0; i < 4; i++) { const x = fp.x + (i % 2 ? 5 : -5), y = fp.y + i * 9; c.beginPath(); c.ellipse(x, y, 3.2, 5.2, (i % 2 ? 1 : -1) * 0.28, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

export function drawLounge(c, t) {
  glow(c, -212, 678, 115 + Math.sin(t * 13) * 7, "rgba(255,130,30,.6)");
  [-336, -240].forEach((x) => { line(c, [x, 590, x, 672], "#6a3f22", 9); });
  rr(c, -342, 630, 108, 20, 5, "#c99560", "#6a3f22"); for (let x = -336; x < -240; x += 9) line(c, [x, 632, x + 8, 648], "#8a5a32", 2);
  ["#c3193a", "#ffc524", "#2c5e4f", "#f4e3c1", "#7d4486"].forEach((col, i) => rr(c, -334 + i * 11, 626, 11, 34 + (i % 2) * 3, 2, col));
  for (let i = 0; i < 6; i++) ell(c, -232 + i * 8, 678 + (i % 2) * 4, 7, 6, "#7c8190");
  line(c, [-228, 674, -196, 662], "#5a3018", 7); line(c, [-196, 674, -228, 662], "#5a3018", 7);
  [[-222, 22, "#ff6a1f"], [-204, 25, "#ff6a1f"], [-213, 38, "#ffa126"], [-213, 21, "#ffe27a"]].forEach(([x, h, col], i) => poly(c, [[x - 8, 670], [x + Math.sin(t * 10 + i * 2) * 4, 670 - h - Math.sin(t * 14 + i) * 4], [x + 8, 670]], col));
}

export function drawFestive(c, t) {
  rr(c, -182, 645, 280, 14, 4, "#8a5a32", "#4b2a16");
  for (let i = 0; i < 9; i++) { drawDiya(c, -170 + i * 31, 470, t); drawDiya(c, -166 + i * 31, 648, t); }
  line(c, [-192, 220, -218, 222, -218, 250], "#8a6a20", 3); glow(c, -218, 285, 70, "rgba(255,190,60,.75)");
  const star = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 19 : 34; return [-218 + Math.sin(a) * r, 284 - Math.cos(a) * r]; });
  poly(c, star, "#c9921f"); ell(c, -218, 284, 16, 16, "#ffe08a"); ell(c, -218, 284, 7, 7, "#c3193a");
  [-228, -218, -208].forEach((x) => line(c, [x, 312, x, 335], "#c3193a", 3));
}

// The cat's 15 second stroll: nap, stretch, hop to the chai steam, curl by the embers, hop home.
export const catPos = (t) => {
  const u = t % 15, i = CAT_PATH.findIndex((k) => k[0] > u), [t0, x0, y0] = CAT_PATH[i - 1], [t1, x1, y1] = CAT_PATH[i], k = (u - t0) / (t1 - t0);
  const x = x0 + (x1 - x0) * k;
  return { x: x - (x0 > 500 && x1 > 500 ? 50 : 0), y: y0 + (y1 - y0) * k - (x0 === x1 ? 0 : Math.abs(Math.sin(k * Math.PI * 3)) * 28), stretch: u > 5 && u < 6 ? Math.sin((u - 5) * Math.PI) : 0 };
};

export function eyes(c, y, dx, r, shut, happy) {
  [-dx, dx].forEach((x) => {
    if (shut || happy) line(c, [x - r, y, x, y - (happy ? r : -2), x + r, y], "#2b160c", 3);
    else { ell(c, x, y, r, r * 1.2, "#fff"); ell(c, x, y + 1, r * 0.72, r * 0.9, "#3a1d0e"); ell(c, x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.3, "#fff"); ell(c, x + r * 0.3, y + r * 0.45, r * 0.16, r * 0.16, "#fff"); }
    ell(c, x * 1.6, y + r + 6, 8, 5, "rgba(230,100,100,.55)");
  });
}

export function drawSpiral(c, x, y, r, turns, col, w) {
  c.beginPath();
  for (let a = 0; a <= turns * 6.283; a += 0.25) { const d = (r * a) / Math.max(9.4, turns * 6.283); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55); }
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}

export function drawJalebi(c, x, y, t, crispy, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -6, crispy ? 55 : 40, "rgba(255,180,40,.7)"); ell(c, 0, 2, 32, 10, "#cfd9e4");
  [[-13, 0], [13, -1], [0, -10]].forEach(([a, b]) => { drawSpiral(c, a, b, 15, 2.6, crispy ? "#d96a0b" : "#ee9418", 5); drawSpiral(c, a, b - 1, 15, 2.6, "#ffd35a", 1.5); });
  for (let i = 0; i < 6; i++) ell(c, Math.sin(i * 7) * 24, -6 + Math.cos(i * 5) * 8, 1.6 + Math.sin(t * 5 + i), 1.6, "#fffbe0");
  c.restore();
}

// Shared by the alcove and its roof, so they move together.
const ALCOVE = { x: 95, y: 303, r: 63, floor: 500 };
const MOM_ROOF = { overhang: 4, drop: 28, rise: 36, ridge: 0.55, scallops: 6, lanternInset: 14 };

export function drawTinyRoof(c, t, at = ALCOVE, style = MOM_ROOF) {
  const half = at.r + style.overhang, eave = at.y - at.r + style.drop;
  const peak = eave - style.rise, top = half * style.ridge;
  const left = at.x - half, right = at.x + half;

  // Wooden roof
  poly(c, [[left, eave], [at.x - top, peak], [at.x + top, peak], [right, eave]], "#6b3b1e", "#4a2818");

  // Snow with a soft scalloped edge
  const step = (half * 2 - 6) / style.scallops;
  c.beginPath();
  c.moveTo(left + 3, eave - 8);
  c.lineTo(at.x - top, peak - 4);
  c.lineTo(at.x + top, peak - 4);
  c.lineTo(right - 3, eave - 8);
  for (let i = 1; i <= style.scallops; i++) {
    const x = right - 3 - step * i;
    c.quadraticCurveTo(x + step / 2, eave + 3, x, eave - 8);
  }
  c.fillStyle = "#f4f8ff";
  c.fill();

  // Two little orange lanterns
  [left + style.lanternInset, right - style.lanternInset].forEach((x, i) => {
    const sway = Math.sin(t * 1.6 + i * 1.8) * 2, lx = x + sway, ly = eave + 18;
    line(c, [x, eave, lx, ly - 8], "#53331f", 2);
    glow(c, lx, ly, 30 + Math.sin(t * 7 + i) * 3, "rgba(255,135,30,.6)");
    poly(c, [[lx - 6, ly - 8], [lx + 6, ly - 8], [lx + 9, ly], [lx + 6, ly + 9], [lx - 6, ly + 9], [lx - 9, ly]], "#ff8c1a", "#8a4a20");
    ell(c, lx, ly + 1, 3, 5, "#ffe0a0");
  });
}

export function drawChotuShelter(c, t, x, headY, footY) {
  const half = 52, eave = headY - 26, peak = eave - 38;

  // Wooden posts with little snow mounds
  [-1, 1].forEach((k) => {
    const px = x + k * (half - 6);
    rr(c, px - 4, eave, 8, footY - eave, 3, "#8a5a32", "#4b2a16");
    ell(c, px, footY, 11, 4, "#e8f0ff");
  });

  // Snowy gable, like the houses behind
  poly(c, [[x - half - 10, eave + 2], [x, peak], [x + half + 10, eave + 2]], "#f4f8ff", "#b8c9e6");
  poly(c, [[x - half + 10, eave - 2], [x, peak + 13], [x + half - 10, eave - 2]], "#7c3b2b");

  // Red and cream awning, like the bakery
  for (let i = 0; i < 7; i++) ell(c, x - 45 + i * 15, eave + 3, 8, 7, i % 2 ? "#fff2df" : "#c3193a");
  rr(c, x - half - 4, eave - 3, half * 2 + 8, 6, 3, "#f4f8ff");

  // Orange lanterns, out near the posts so his face stays clear
  [-1, 1].forEach((k, i) => {
    const lx = x + k * 34 + Math.sin(t * 1.6 + i * 1.8) * 1.5, ly = eave + 21;
    line(c, [x + k * 34, eave + 6, lx, ly - 7], "#53331f", 1.5);
    glow(c, lx, ly, 24 + Math.sin(t * 7 + i) * 2, "rgba(255,135,30,.55)");
    rr(c, lx - 5, ly - 7, 10, 14, 5, "#ff8c1a", "#8a4a20");
    ell(c, lx, ly, 2, 4, "#ffe0a0");
  });
}

export function drawAlcove(c, t) {
  const { x, y, r, floor } = ALCOVE;
  c.beginPath(); c.moveTo(x - r, floor); c.lineTo(x - r, y); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, floor); c.fillStyle = "#6b3422"; c.fill(); c.strokeStyle = "#d9a066"; c.lineWidth = 8; c.stroke();
  glow(c, x, y + 87, 90, `rgba(255,170,60,${0.6 + Math.sin(t * 9) * 0.06})`);
  drawTinyRoof(c, t);
}

export function drawKadhai(c, t, G) {
  rr(c, 30, 500, 130, 140, 6, "#8a5030", "#57301c"); rr(c, 20, 480, 150, 22, 6, "#c99560", "#6a3f22");
  c.save(); c.translate(0, 42);
  rr(c, KX - 30, 458, 60, 22, 5, "#3a3034"); glow(c, KX, 462, 45, "rgba(255,110,20,.85)");
  [-14, 0, 14].forEach((x, i) => poly(c, [[KX + x - 6, 470], [KX + x, 454 - Math.sin(t * 12 + i) * 4], [KX + x + 6, 470]], "#ff9a1f"));
  c.beginPath(); c.ellipse(KX, KY, 40, 24, 0, 0, Math.PI); c.fillStyle = grad(c, KY, KY + 24, "#f0c060", "#8a5a18"); c.fill();
  ell(c, KX, KY, 40, 10, "#b8862c"); ell(c, KX, KY, 33, 7, "#f0a522");
  for (let i = 0; i < 7; i++) { const k = (t * 0.45 + i / 7) % 1; ell(c, KX + Math.sin(k * 9 + i) * 13, KY - 8 - k * 70, 3 + k * 9, 3 + k * 9, `rgba(255,214,130,${0.4 * (1 - k)})`); }
  if (G.batch > BATCH - 6 && !G.plate) { c.strokeStyle = "#ffd257"; c.lineWidth = 4; c.beginPath(); c.arc(KX, KY, 48, -1.57, -1.57 + 6.283 * Math.min(1, G.batch / BATCH)); c.stroke(); }
  c.restore();
  if (G.plate) drawJalebi(c, KX, 482, t, G.plate === "crispy");
  if (G.jal) {
    const y = 482, pulse = Math.sin(t * 8) * 3;
    glow(c, KX, y, 72.25, "rgba(255,185,40,.75)"); c.strokeStyle = "#ffcc4d"; c.lineWidth = 5; c.beginPath(); c.arc(KX, y, 40.8 + pulse * 0.85, 0, 7); c.stroke();
    c.strokeStyle = "#fff4c4"; c.lineWidth = 3; c.beginPath(); c.arc(KX, y, 47.6, -1.57, -1.57 + 6.283 * (G.jal.left / 4)); c.stroke();
    if (G.jal.turn > 0.2) { drawSpiral(c, KX, y, 34, G.jal.turn / 6.283, "#e8780c", 8); drawSpiral(c, KX, y, 34, G.jal.turn / 6.283, "#ffd35a", 3); }
    c.font = "bold 22px Georgia"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "#5a1020"; c.strokeText("Swirl!", KX, 610); c.fillStyle = "#ffe08a"; c.fillText("Swirl!", KX, 610);
  }
}

export function drawFort(c, t, G, lit, need) {
  ell(c, 682, 648, 66, 9, "rgba(20,25,60,.28)");
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) rr(c, 628 + i * 19 + r * 9, 628 - r * 16, 19, 17, 5, "#eaf2ff", "#b8c9e6");
  for (let i = 0; i < need; i++) {
    const top = i >= 5, x = top ? 647 + (i - 5) * 23 : 637 + i * 23, y = top ? 582 : 603;
    ell(c, x, y, 10, 11, "#f8fbff");
    if (i < lit) { glow(c, x, y + 1, 24 + Math.sin(t * 11 + i * 2) * 3, "rgba(255,185,60,.9)"); ell(c, x, y - 18 - ((t * 14 + i * 7) % 16), 1.5, 1.5, "#ffd75e"); }
    rr(c, x - 4, y - 3, 8, 9, 4, i < lit ? "#ffcf5a" : "#8fa2c4");
  }
  if (lit >= need) for (let i = 0; i < 14; i++) { const x = 626 + i * 9, y = 642 - Math.sin((i / 13) * Math.PI) * 26, col = `hsl(${(i * 28 + t * 90) % 360},90%,68%)`; glow(c, x, y, 10, "rgba(255,220,110,.8)"); ell(c, x, y, 3.2, 3.2, col); }
}

export const trainX = (t, left, right) => (t % 20 < 12 ? left - 60 + ((right - left + 320) * (t % 20)) / 12 : null);
export function drawToyTrain(c, t, left, right, express = false, trackOnly = false) {
  c.fillStyle = "#5d5b7e"; c.fillRect(left, 160, right - left, 55);
  for (let x = Math.floor(left / 92) * 92; x < right; x += 92) {
    c.beginPath(); c.moveTo(x, 215); c.lineTo(x, 188); c.arc(x + 46, 188, 46, Math.PI, 0); c.lineTo(x + 92, 215); c.closePath(); c.fillStyle = "#414263"; c.fill();
    c.beginPath(); c.moveTo(x + 15, 215); c.lineTo(x + 15, 194); c.arc(x + 46, 194, 31, Math.PI, 0); c.lineTo(x + 77, 215); c.closePath(); c.fillStyle = "#30314c"; c.fill();
  }
  c.fillStyle = "#5d5b7e"; c.fillRect(left, 154, right - left, 12); c.fillStyle = "#dce7f5"; c.fillRect(left, 151, right - left, 5);
  line(c, [left, 154, right, 154], "#f4f8ff", 2);
  if (trackOnly) return;
  const x = express ? 290 + Math.sin(t * 0.7) * 3 : trainX(t, left, right);
  if (x === null) return;
  [0, 1, 2].forEach((i) => { const cx = x - 46 - i * 46; rr(c, cx - 20, 126, 40, 21, 4, "#b3152f", "#f2c14e"); [-12, 2].forEach((d) => rr(c, cx + d, 131, 10, 9, 2, "#ffe08a")); });
  rr(c, x - 22, 130, 44, 18, 8, "#c3193a", "#f2c14e"); rr(c, x - 24, 116, 18, 30, 3, "#9d102b"); rr(c, x + 8, 116, 9, 16, 2, "#f2c14e");
  for (let i = -3; i < 2; i++) ell(c, x + i * 26, 150, 5, 5, "#20223a");
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.8 + i / 4) % 1, sx = x + 12 - k * 50, sy = Math.max(118, 104 - k * 34), r = 2 + (1 - k) * 2;
    c.globalAlpha = 1 - k;
    poly(c, [[sx, sy - r * 2], [sx + r * 0.55, sy], [sx, sy + r * 2], [sx - r * 0.55, sy]], "#ffe8a1");
    poly(c, [[sx - r * 2, sy], [sx, sy - r * 0.55], [sx + r * 2, sy], [sx, sy + r * 0.55]], "#fff4d0");
    c.globalAlpha = 1;
  }
}

export function drawExpressParcel(c, t, parcel) {
  if (!parcel) return;
  const sway = Math.sin(t * 2.3) * 10, x = parcel.x + sway, y = parcel.y;
  glow(c, x, y + 24, 54, "rgba(255,190,55,.5)");
  for (let i = 0; i < 5; i++) {
    const k = (t * 1.5 + i / 5) % 1;
    ell(c, x + Math.sin(t * 2 + i * 1.7) * (8 + k * 16), y + 38 + k * 44, 2 + (1 - k) * 2, 2 + (1 - k) * 2, `rgba(255,225,130,${0.8 * (1 - k)})`);
  }
  c.strokeStyle = "#f8f1df"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 14, y + 3); c.lineTo(x - 31, y - 28); c.quadraticCurveTo(x, y - 47, x + 31, y - 28); c.lineTo(x + 14, y + 3); c.stroke();
  c.beginPath(); c.moveTo(x - 31, y - 28); c.quadraticCurveTo(x, y - 4, x + 31, y - 28); c.fillStyle = "#fff0d2"; c.fill(); c.stroke();
  line(c, [x - 12, y + 1, x - 5, y + 13], "#f6e8cb", 1.5); line(c, [x + 12, y + 1, x + 5, y + 13], "#f6e8cb", 1.5);
  rr(c, x - 15, y + 10, 30, 26, 5, "#dca52d", "#8a551a"); rr(c, x - 3, y + 10, 6, 26, 2, "#c3193a"); rr(c, x - 15, y + 18, 30, 5, 2, "#c3193a");
  ell(c, x, y + 20, 5, 5, "#ffe7a0");
}

export function drawKandeel(c, t, lantern) {
  const flicker = 0.8 + Math.sin(t * 9 + lantern.phase) * 0.2;
  c.save(); c.translate(lantern.x + Math.sin(t * 0.9 + lantern.phase) * 12, lantern.y);
  glow(c, 0, 0, 30, `rgba(255,145,45,${0.28 * flicker})`);
  c.beginPath(); c.moveTo(-11, -13); c.quadraticCurveTo(0, -21, 11, -13); c.lineTo(8, 13); c.quadraticCurveTo(0, 18, -8, 13); c.closePath(); c.fillStyle = "rgba(255,132,48,.88)"; c.fill();
  c.strokeStyle = "rgba(255,220,150,.8)"; c.lineWidth = 1.5; c.stroke();
  glow(c, 0, 5, 11, `rgba(255,225,125,${0.7 * flicker})`); ell(c, 0, 5, 3, 6, "#fff2b0");
  c.restore();
}

export const bug = (i, t) => [PERCH[i % 7][0] + Math.sin(t * 0.7 + i * 2.1) * 60, PERCH[i % 7][1] + Math.cos(t * 0.9 + i * 1.3) * 34];

export function drawGramophone(c, t) {
  rr(c, 68, 432, 36, 16, 3, "#6b3b1e", "#e6b654"); ell(c, 84, 430, 17, 6, "#17121a"); line(c, [84 - Math.cos(t * 6) * 14, 430 - Math.sin(t * 6) * 4, 84 + Math.cos(t * 6) * 14, 430 + Math.sin(t * 6) * 4], "#6d6470", 1.5); ell(c, 84, 430, 4, 2, "#c3193a");
  line(c, [99, 432, 102, 410, 92, 402], "#b8862c", 6); poly(c, [[94, 408], [66, 384], [92, 380], [99, 399]], "#e8b84a"); ell(c, 79, 382, 14, 7, "#8a5a18", 0.2);
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.5 + i / 3) % 1, nx = 74 - k * 26 + Math.sin(k * 8) * 6, ny = 376 - k * 48;
    c.globalAlpha = 1 - k; c.strokeStyle = "#ffe6a0"; c.fillStyle = "#ffe6a0"; c.lineWidth = 2.5;
    line(c, [nx + 3, ny - 11, nx + 3, ny + 2], "#ffe6a0", 2.5);
    if (i % 2) line(c, [nx + 3, ny - 11, nx + 9, ny - 8, nx + 9, ny - 2], "#ffe6a0", 2.5);
    ell(c, nx, ny + 4, 4.5, 3.5, "#ffe6a0"); c.globalAlpha = 1;
  }
}

const TAPRI_ROOF = {
  eaves: [-188, 92, 245], ridge: [-150, 55, 190], snow: [-188, 92, 236],
  lanterns: [-126, 30],
};

function drawSnowRoof(c, roof, t) {
  const [left, right, base] = roof.eaves;
  const [ridgeLeft, ridgeRight, ridgeY] = roof.ridge;
  const [snowLeft, snowRight, snowY] = roof.snow;
  poly(c, [[left, base], [ridgeLeft, ridgeY + 5], [ridgeRight, ridgeY + 5], [right, base]], "#6b3b1e", "#4a2818");
  poly(c, [[snowLeft, snowY], [ridgeLeft, ridgeY], [ridgeRight, ridgeY], [snowRight, snowY], [right - 30, snowY - 11], [right - 67, snowY - 4], [right - 112, snowY - 12], [right - 157, snowY - 4], [left + 38, snowY - 12]], "#f4f8ff");
  line(c, [left + 10, base - 7, right - 10, base - 7], "#d9e5f0", 4);
  roof.lanterns.forEach((x, i) => {
    const sway = Math.sin(t * 1.6 + i * 1.8) * 2;
    line(c, [x, snowY - 1, x + sway, snowY + 18], "#53331f", 2);
    glow(c, x + sway, snowY + 30, 31, "rgba(255,145,45,.48)");
    c.save(); c.translate(x + sway, snowY + 30);
    poly(c, [[-9, -9], [-7, -15], [7, -15], [9, -9], [7, 10], [-7, 10]], "#f28a32", "#8a4a20");
    line(c, [-5, -5, -5, 6], "rgba(255,225,160,.8)", 1.5);
    ell(c, 0, 0, 3, 6, "#fff0ad"); c.restore();
  });
}

export function drawTapri(c, t, G) {
  if (G.tapri && G.kind) glow(c, -40, 400, 260, "rgba(255,200,80,.6)");
  rr(c, -165, 225, 250, 260, 6, "#5b3220"); for (let x = -140; x < 85; x += 38) line(c, [x, 232, x, 470], "#452214", 3);
  drawSnowRoof(c, TAPRI_ROOF, t);
  [-172, 80].forEach((x) => rr(c, x, 205, 16, 440, 4, "#8a5a32", "#4b2a16"));
  drawChaiWallah(c, t, G);
  // counter, angeethi, patila, jars, kulhads
  rr(c, -178, 462, 272, 183, 6, grad(c, 462, 645, "#9a6238", "#5e351c"), "#3f2212"); rr(c, -185, 448, 286, 22, 6, "#c99560", "#6a3f22");
  glow(c, -138, 440, 55, "rgba(255,110,20,.85)"); rr(c, -162, 426, 48, 24, 5, "#2f2a2c"); [-150, -138, -126].forEach((x, i) => ell(c, x, 436, 5, 4, i % 2 ? "#ffd257" : "#ff6a1f"));
  ell(c, -138, 408, 27, 21, grad(c, 388, 428, "#ffd978", "#a86f1d")); ell(c, -138, 390, 21, 5, "#7a4a12"); line(c, [-115, 405, -98, 394], "#d39a35", 6);
  for (let i = 0; i < 8; i++) { const k = (t * 0.4 + i / 8) % 1; ell(c, -138 + Math.sin(k * 8 + i) * 14, 385 - k * 80, 4 + k * 10, 4 + k * 10, `rgba(255,240,220,${0.35 * (1 - k)})`); }
  [[-95, "#e6b35c"], [22, "#f1dca8"]].forEach(([x, col]) => { rr(c, x, 408, 32, 40, 8, "rgba(215,238,255,.45)", "#bcd6e8"); for (let i = 0; i < 6; i++) rr(c, x + 5 + (i % 2) * 12, 416 + Math.floor(i / 2) * 10, 11, 8, 2, col); rr(c, x + 3, 401, 26, 8, 3, "#c3193a"); });
  rr(c, -54, 540, 72, 7, 2, "#c99560"); c.save(); c.translate(-99, 92);
  [[3, 440], [2, 422], [1, 404]].forEach(([n, y], r) => { for (let i = 0; i < n; i++) { const x = 66 + r * 7 + i * 14; poly(c, [[x - 8, y - 10], [x + 8, y - 10], [x + 5, y + 8], [x - 5, y + 8]], "#c4663c"); ell(c, x, y - 10, 8, 2.5, "#8e3b22"); } });
  c.restore();
  // tin roof, sign, marigolds, bulb
  poly(c, [[-195, 225], [-165, 172], [85, 172], [112, 225]], "#8493a3"); for (let x = -160; x < 90; x += 22) line(c, [x, 176, x - 8, 222], "#aab8c6", 6); snowCap(c, -160, 80, 172, 15);
  rr(c, -115, 190, 220, 34, 6, "#6b3b1e", "#e6b654"); c.fillStyle = "#fff1d0"; c.font = "bold 14px Georgia"; c.textAlign = "center"; c.fillText("CHAI & SUKOON", -5, 212);
  for (let i = 0; i <= 18; i++) { const x = -188 + i * 16.4, y = 236 + Math.abs(Math.sin(i * Math.PI / 6)) * 14; ell(c, x, y, 8, 8, i % 2 ? "#ff9f1c" : "#ffc524"); ell(c, x, y, 3.5, 3.5, "#e8740c"); }
  const sw = Math.sin(t * 1.4) * 4; line(c, [55, 250, 49, 280, 55 + sw, 312], "#22150f", 2.5); glow(c, 55 + sw, 322, 75, "rgba(255,190,70,.75)"); ell(c, 55 + sw, 321, 9, 12, "#ffe8a0");
  rr(c, -170, 225, 95, 82, 5, "#22362f", "#c99a52"); c.textAlign = "center"; c.fillStyle = "#fff1d0"; c.font = "12px Georgia"; ["Masala Chai", "Bun Maska", "Gajar Halwa"].forEach((m, i) => c.fillText(m, -122.5, 250 + i * 19, 85));
}

export function drawStallBack(c, candy) {
  ell(c, 380, 645, 330, 30, "rgba(20,25,60,.32)");
  line(c, [712, 640, 712, 300], "#20223a", 11); glow(c, 712, 285, 130, "rgba(255,185,80,.6)"); rr(c, 696, 262, 32, 44, 8, "#ffd978", "#20223a"); poly(c, [[688, 264], [712, 240], [736, 264]], "#f1f6ff"); ell(c, 712, 645, 90, 18, "rgba(255,190,90,.28)");
  rr(c, 130, 185, 500, 330, 10, "#4a2718");
  for (let x = 150; x < 630; x += 45) line(c, [x, 190, x, 505], "#39190f", 3);
  glow(c, 380, 260, 280, "rgba(255,175,70,.55)");
  // The board sits inside the left half of this booth, clear of the candy post.
  rr(c, 174, 226, 112, 150, 8, "#1f342d", "#c99a52");
  c.save(); c.beginPath(); c.rect(181, 233, 98, 136); c.clip();
  c.textAlign = "center"; c.fillStyle = "#fff1d0"; c.font = "bold 15px Georgia"; c.fillText("Menu", 230, 266, 92);
  c.font = "11px Georgia"; ["Cocoa 15", "Waffle 15", "Cookie 15", "Chestnuts 15", "Cider 15"].forEach((t, i) => c.fillText(t, 230, 276 + i * 17, 92)); c.restore();
  [128, 608].forEach((x) => { rr(c, x, 170, 26, 470, 6, "#8a5030", "#57301c"); if (candy) { c.save(); c.beginPath(); c.rect(x, 170, 26, 470); c.clip(); c.fillStyle = "#fff8f0"; c.fillRect(x, 170, 26, 470); for (let y = 160; y < 660; y += 34) line(c, [x - 6, y + 24, x + 32, y], "#d3203c", 13); c.restore(); } });
}

export function drawCounter(c, t, G) {
  const wood = grad(c, 480, 640, "#a5633a", "#6a361f");
  rr(c, 120, 500, 520, 140, 8, wood, "#4b2413");
  for (let x = 185; x < 620; x += 65) line(c, [x, 505, x, 635], "#5c2e19", 3);
  rr(c, 105, 478, 550, 32, 10, "#c78a52", "#6a361f");
  for (let x = 130; x <= 630; x += 18) ell(c, x, 520 + Math.sin(((x - 130) / 500) * Math.PI * 4) ** 2 * 16, 14, 10, x % 36 ? "#1f6a45" : "#2e8b57", x);
  [130, 380, 630].forEach((x) => bow(c, x, 522));
  // copper pot and waffle iron
  ell(c, 215, 452, 42, 32, grad(c, 420, 484, "#f0a467", "#8d4523")); ell(c, 215, 427, 34, 9, "#5b2a14"); line(c, [177, 440, 215, 385, 253, 440], "#c5773f", 4);
  rr(c, 536, 456, 88, 24, 8, "#4a3b36"); ell(c, 580, 455, 43, 13, "#e5ad3c"); ell(c, 580, 448, 34, 9, "#f7cd68");
  const cooking = G.cook > 0;
  for (let i = 0; i < 12; i++) {
    const k = (t * 0.45 + i / 12) % 1, x = i < 7 ? 215 : cooking ? 380 : G.n > 1 ? 380 : 580;
    ell(c, x + Math.sin(k * 7 + i) * 12, 430 - k * 85, 5 + k * 13, 5 + k * 13, `rgba(255,255,255,${0.28 * (1 - k)})`);
  }
  if (cooking) { glow(c, 380, 465, 80, "rgba(255,150,40,.8)"); c.strokeStyle = "#ffd257"; c.lineWidth = 7; c.beginPath(); c.arc(380, 440, 58, -1.57, -1.57 + 6.283 * (1 - G.cook / G.cookMax)); c.stroke(); }
  rr(c, 302, 476, 156, 22, 9, "#e0ae6c", "#7a4522"); line(c, [314, 487, 446, 487], "#c08a4c", 3);
  if (!(G.hold > 0) && !G.fly) {
    const a = G.spring > 0 ? Math.sin((0.7 - G.spring) * 22) * G.spring * 0.5 : 0;
    c.save(); c.translate(380, 486); c.scale(1 + a, 1 - a); c.translate(-380, -486);
    drawFood(c, G.kind, G.n, 380, 486 - G.pop * 40, 1.25 + G.pop * 0.3);
    c.restore();
    if (G.n >= 3) for (let i = 0; i < 7; i++) { const x = 380 + Math.cos(i * 0.9 + t) * 72, y = 435 + Math.sin(i * 2.1 + t) * 40, r = 3 + 4 * Math.abs(Math.sin(t * 4 + i)); line(c, [x - r, y, x + r, y], "#fff0a8", 2); line(c, [x, y - r, x, y + r], "#fff0a8", 2); }
  }
}

export function drawRoof(c, t) {
  // Narrow the bakery roof toward the stall center to leave a visible gap at the tapri.
  poly(c, [[132, 200], [205, 80], [575, 80], [650, 200]], "#7c3b2b");
  poly(c, [[143, 175], [208, 68], [572, 68], [639, 175], [560, 140], [440, 160], [330, 132], [210, 158]], "#f2f7ff");
  snowCap(c, 195, 565, 76, 24);
  for (let x = 92; x < 690; x += 42) { ell(c, x, 200, 23, 18, (x / 42) % 2 < 1 ? "#c3193a" : "#fff2df"); }
  snowCap(c, 85, 675, 191, 14);
  c.beginPath(); c.moveTo(95, 222); for (let i = 0; i < 4; i++) c.quadraticCurveTo(168 + i * 142, 268, 237 + i * 142, 222); c.strokeStyle = "#2b1d18"; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 16; i++) { const x = 112 + i * 36, y = 228 + Math.sin((((x - 95) % 142) / 142) * Math.PI) * 21; glow(c, x, y + 8, 42 + Math.sin(t * 3 + i) * 5, "rgba(255,190,80,.6)"); ell(c, x, y + 8, 5, 8, "#fff0b8"); }
  bow(c, 141, 228); bow(c, 621, 228);
}

