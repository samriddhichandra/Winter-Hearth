import { ell, rr, poly, line, glow, grad, snowCap, bow, drawFood } from "./canvasPrimitives.js";
import { drawChaiWallah } from "./renderCharacters.js";
import { OUTFITS, BK, TX, BX, SEATS, clamp, mix, goalFor, CAT_PATH, KX, KY, BATCH, PERCH, lerp } from "./constants.js";
import { drawStationStaticLayer, drawStationDynamicLayer } from "./renderStationWorld.js";
import { drawDalLakeStaticLayer, drawDalLakeDynamicLayer } from "./renderDalLakeWorld.js";
import { drawHouseboatStaticLayer, drawHouseboatDynamicLayer } from "./renderHouseboatInteriorWorld.js";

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

  // 1. Multi-layer Parallax Clouds with vertical float & warm twilight under-glow
  const cloudLayers = [
    { k: 0.65, speed: 3,  alpha: 0.45, base: 310, period: 580, start: 90,  bob: 4 },
    { k: 0.95, speed: 6,  alpha: 0.72, base: 385, period: 740, start: 430, bob: 7 },
    { k: 1.25, speed: 10, alpha: 0.90, base: 465, period: 920, start: 40,  bob: 10 },
  ];

  cloudLayers.forEach(({ k, speed, alpha, base, period, start, bob }, idx) => {
    const drift = t * speed;
    const startX = Math.floor((left - start - drift) / period - 1) * period + start + drift;
    
    for (let x = startX; x < right + period; x += period) {
      const floatY = Math.sin(t * 0.4 + x * 0.005 + idx) * bob;
      const drawY = base - 265 * k + floatY;
      const w = 520 * k;
      const h = 300 * k;

      // Soft warm horizon bloom behind lower clouds
      c.save();
      c.globalAlpha = alpha * d * 0.35;
      c.filter = "blur(8px)";
      c.drawImage(img, x + 8, drawY + 12, w, h);
      c.restore();

      // Crisp main cloud body
      c.globalAlpha = alpha * d;
      c.drawImage(img, x, drawY, w, h);
    }
  });
  c.globalAlpha = 1;

  // 2. Three-Layer Jagged Mountain Range with Snowcaps & Atmospheric Haze
  const mountains = [
    // Far jagged Alpine peaks (cool twilight indigo)
    {
      y: 415, amp: 85, freq: 0.0038, phase: 1.1, snowLine: 42,
      top: "#7c6896", low: "#433d6e", rim: "rgba(255, 190, 145, 0.55)", rimW: 3
    },
    // Mid-ground ridge (warm violet-mauve)
    {
      y: 455, amp: 60, freq: 0.0052, phase: 3.4, snowLine: 32,
      top: "#96749e", low: "#524a82", rim: "rgba(255, 200, 155, 0.75)", rimW: 4
    },
    // Foreground rolling winter hills (deep cozy plum-slate)
    {
      y: 495, amp: 35, freq: 0.0075, phase: 5.2, snowLine: 22,
      top: "#6b5b8c", low: "#383461", rim: "rgba(255, 210, 170, 0.85)", rimW: 4.5
    }
  ];

  mountains.forEach((m, n) => {
    // Layered harmonic noise for realistic, craggy peaks instead of smooth sine waves
    const ridge = (x) => {
      const p1 = Math.abs(Math.sin(x * m.freq + m.phase)) * m.amp;
      const p2 = Math.sin(x * m.freq * 2.3 + n) * (m.amp * 0.25);
      const p3 = Math.cos(x * m.freq * 5.1 - n * 2) * (m.amp * 0.08);
      return m.y - (p1 + p2 + p3);
    };

    // Main mountain silhouette
    c.beginPath();
    c.moveTo(left, 580);
    for (let x = left; x <= right + 16; x += 12) c.lineTo(x, ridge(x));
    c.lineTo(right + 16, 580);
    c.closePath();
    c.fillStyle = grad(c, m.y - m.amp, 560, m.top, m.low);
    c.fill();

    // Clipped Snow-Cap & Sunset Rim Highlight inside the peak silhouette
    c.save();
    c.clip();

    // Soft snow dusting on upper elevations
    c.fillStyle = grad(c, m.y - m.amp, m.y - m.amp + m.snowLine * 1.6, "rgba(255, 238, 230, 0.55)", "rgba(255, 238, 230, 0)");
    c.fillRect(left, m.y - m.amp - 10, right - left + 32, m.snowLine * 1.8);

    // Golden-hour rim stroke along the top edge
    c.beginPath();
    for (let x = left; x <= right + 16; x += 12) c.lineTo(x, ridge(x) + 1.5);
    c.strokeStyle = m.rim;
    c.lineWidth = m.rimW;
    c.stroke();
    c.restore();

    // 3. Drifting Valley Mist between mountain layers
    if (n < 2) {
      const mistY = m.y + 15 + Math.sin(t * 0.3 + n) * 4;
      const mistGrad = c.createLinearGradient(0, mistY - 35, 0, mistY + 45);
      mistGrad.addColorStop(0, "rgba(215, 195, 230, 0)");
      mistGrad.addColorStop(0.5, `rgba(225, 200, 225, ${0.18 * d})`);
      mistGrad.addColorStop(1, "rgba(215, 195, 230, 0)");
      c.fillStyle = mistGrad;
      c.fillRect(left, mistY - 35, right - left + 32, 80);
    }
  });
}

export function drawStaticBackground(c, W, H, s, ox, oy) {
  const left = -ox / s - 50, right = (W - ox) / s + 50;
  c.clearRect(0, 0, W, H); c.save(); c.translate(ox, oy); c.scale(s, s);
  // Place the pines behind the house fronts so they never obscure windows.
  drawTrees(c, 0, left, right);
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

export function drawWorldStaticBackground(c, W, H, s, ox, oy, state = {}) {
  if (state.activeWorld === "station") drawStationStaticLayer(c, W, H, { s, ox, oy, ...state });
  else if (state.activeWorld === "dallake") drawDalLakeStaticLayer(c, W, H, { s, ox, oy, ...state });
  else if (state.activeWorld === "houseboat") drawHouseboatStaticLayer(c, W, H, { s, ox, oy, ...state });
  else drawStaticBackground(c, W, H, s, ox, oy);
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
      poly(c, [[41, -36], [56, -48], [55, -35]], "#d3203c"); line(c, [41, -36, 55, -35], "#fff3df", 3); ell(c, 56, -48, 2.5, 2.5, "#fff3df");
      glow(c, -83, -10, 12, "rgba(255,70,80,.9)"); ell(c, -83, -10, 3, 3, "#ff5c68");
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

export function drawWorldDynamicBackground(c, W, H, s, ox, oy, day, t, state = {}) {
  if (state.activeWorld === "station") drawStationDynamicLayer(c, W, H, t, { s, ox, oy, ...state });
  else if (state.activeWorld === "dallake") drawDalLakeDynamicLayer(c, W, H, t, { s, ox, oy, ...state });
  else if (state.activeWorld === "houseboat") drawHouseboatDynamicLayer(c, W, H, t, { s, ox, oy, ...state });
  else drawBackground(c, W, H, s, ox, oy, day, t);
}
export function drawVillageLife(c, t, left, right) {
  const step = 190;
  const startIdx = Math.floor(left / step);
  const endIdx = Math.ceil(right / step);

  // Keep animation cycles stable, including negative timestamps.
  const cycle = (value) => ((value % 1) + 1) % 1;

  for (let i = startIdx; i <= endIdx; i++) {
    const x = i * step;
    const h = 190 + (Math.abs(i * 67) % 90);
    const top = 540 - h;
    const hasChimney = Math.abs(i) % 2 === 0;

    // 1. Chimney and drifting hearth smoke.
    if (hasChimney) {
      const cx = x + 36 + (Math.abs(i * 29) % 90);
      const cy = top - 14;

      poly(c, [
        [cx - 9, top + 6],
        [cx - 8, cy + 2],
        [cx + 8, cy + 2],
        [cx + 9, top + 6],
      ], "#4a2c33");

      line(c, [cx - 10, cy + 2, cx + 10, cy + 2], "#331d24", 3);

      poly(c, [
        [cx - 4, cy + 1],
        [cx - 3.5, cy - 5],
        [cx + 3.5, cy - 5],
        [cx + 4, cy + 1],
      ], "#7a3b2e");

      ell(c, cx - 5, cy, 5, 2.2, "#dce6f7");

      for (let s = 0; s < 6; s++) {
        const phase = cycle(t * 0.32 + Math.abs(i) * 0.37 + s / 6);
        const driftX =
          cx +
          Math.sin(t * 0.85 + s * 1.6 + i) * (6 + phase * 18) +
          phase * 16;

        const driftY = cy - 6 - phase * 74;
        const radius = 3.5 + phase * 11.5;
        const alpha = Math.sin(phase * Math.PI) * 0.22;

        ell(
          c,
          driftX,
          driftY,
          radius * 1.25,
          radius * 0.82,
          `rgba(225, 234, 250, ${alpha.toFixed(3)})`
        );
      }
    }

    // Snow-covered roofline.
    line(
      c,
      [x + 8, top + 2, x + step - 8, top + 2],
      "rgba(18, 14, 28, 0.45)",
      3
    );

    line(
      c,
      [x + 10, top - 1, x + step - 10, top - 1],
      "#dce7fa",
      3.5
    );

    // 2. Wrought-iron lantern.
    if (Math.abs(i + 1) % 3 === 0) {
      const lx = x + 95;
      const ly = top + 14;
      const sway = Math.sin(t * 1.7 + i * 1.3) * 3.5;
      const flicker = 0.88 + Math.sin(t * 8 + i * 2.7) * 0.12;

      line(c, [lx - 10, top + 2, lx + 2, top + 2], "#241721", 2.5);
      line(c, [lx - 8, top + 9, lx - 1, top + 2], "#241721", 1.8);
      line(c, [lx, top + 2, lx + sway, ly], "#241721", 1.8);

      ell(
        c,
        lx + sway,
        ly + 6,
        26,
        26,
        `rgba(255, 180, 85, ${(0.12 * flicker).toFixed(3)})`
      );

      ell(
        c,
        lx + sway,
        ly + 6,
        13,
        13,
        `rgba(255, 215, 130, ${(0.28 * flicker).toFixed(3)})`
      );

      poly(c, [
        [lx + sway - 4.5, ly + 1],
        [lx + sway + 4.5, ly + 1],
        [lx + sway + 5.5, ly + 11],
        [lx + sway - 5.5, ly + 11],
      ], "#ffb84d");

      ell(c, lx + sway, ly + 6, 2.5, 3.8, "#fff7d6");

      poly(c, [
        [lx + sway - 6.5, ly + 1],
        [lx + sway, ly - 3],
        [lx + sway + 6.5, ly + 1],
      ], "#331e29");

      line(
        c,
        [lx + sway - 5, ly + 11.5, lx + sway + 5, ly + 11.5],
        "#331e29",
        2
      );
    }

    // 3. Lived-in storybook windows.
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 2; k++) {
        const seed = Math.abs(i * 7 + r * 3 + k);
        const wx = x + 34 + k * 75;
        const wy = top + 35 + r * 75;
        const w = 37;
        const hh = 46;

        // Wooden shutters.
        poly(c, [
          [wx - 6, wy + 4],
          [wx, wy + 4],
          [wx, wy + hh],
          [wx - 6, wy + hh],
        ], "#2b1b26");

        poly(c, [
          [wx + w, wy + 4],
          [wx + w + 6, wy + 4],
          [wx + w + 6, wy + hh],
          [wx + w, wy + hh],
        ], "#2b1b26");

        // Night-time window.
        if (seed % 3 === 1) {
          c.save();
          c.beginPath();
          c.rect(wx + 2, wy + 4, w - 4, hh - 5);
          c.clip();

          c.fillStyle = "#1c2036";
          c.fillRect(wx + 2, wy + 4, w - 4, hh - 5);

          line(
            c,
            [wx + 6, wy + 16, wx + 18, wy + 7],
            "rgba(185, 210, 245, 0.14)",
            3
          );

          line(
            c,
            [wx + 12, wy + 22, wx + 22, wy + 14],
            "rgba(185, 210, 245, 0.1)",
            2
          );

          c.restore();
        } else {
          // Warm light spilling onto the exterior wall.
          ell(
            c,
            wx + w / 2,
            wy + hh + 4,
            28,
            9,
            "rgba(255, 185, 95, 0.18)"
          );

          c.save();
          c.beginPath();
          c.rect(wx + 2, wy + 4, w - 4, hh - 5);
          c.clip();

          const flicker =
            0.89 +
            Math.sin(t * 6.2 + seed * 2.1) * 0.07 +
            Math.cos(t * 10.5 + i) * 0.04;

          const roomGrad = c.createLinearGradient(
            wx,
            wy,
            wx,
            wy + hh
          );

          roomGrad.addColorStop(
            0,
            `rgba(196, 92, 48, ${(0.88 * flicker).toFixed(3)})`
          );

          roomGrad.addColorStop(
            0.52,
            `rgba(252, 174, 78, ${(0.95 * flicker).toFixed(3)})`
          );

          roomGrad.addColorStop(
            1,
            `rgba(255, 226, 152, ${flicker.toFixed(3)})`
          );

          c.fillStyle = roomGrad;
          c.fillRect(wx + 2, wy + 4, w - 4, hh - 5);

          // Pendant lamp.
          poly(c, [
            [wx + w / 2 - 3, wy + 7],
            [wx + w / 2 + 3, wy + 7],
            [wx + w - 3, wy + 34],
            [wx + 3, wy + 34],
          ], "rgba(255, 244, 196, 0.16)");

          ell(
            c,
            wx + w / 2,
            wy + 7,
            13,
            5.5,
            "rgba(255, 246, 205, 0.5)"
          );

          const sceneType = seed % 5;
          const silColor = "rgba(68, 26, 20, 0.86)";

          const capColor = [
            "#c3193a",
            "#2c7a7b",
            "#e8a838",
            "#6b46c1",
          ][seed % 4];

          const curtainColor = [
            "rgba(128, 28, 46, 0.78)",
            "rgba(36, 78, 84, 0.78)",
            "rgba(115, 58, 32, 0.78)",
          ][seed % 3];

          // SCENE A: Villager enjoying a hot cup of chai.
          if (sceneType === 0) {
            const bob = Math.sin(t * 2.2 + seed) * 1.1;
            const px = wx + 15;

            ell(c, px, wy + 25 + bob, 6.2, 7.2, silColor);

            poly(c, [
              [px - 7, wy + 21 + bob],
              [px, wy + 11 + bob],
              [px + 7, wy + 21 + bob],
            ], capColor);

            ell(c, px, wy + 11 + bob, 2.2, 2.2, "#fff3df");
            ell(c, px - 1, wy + 44, 12, 14, silColor);
            ell(c, px + 9, wy + 32 + bob * 0.5, 3, 3.6, silColor);

            // Steam rising from the cup.
            for (let st = 0; st < 2; st++) {
              const sp = cycle(t * 0.75 + st * 0.5 + seed);

              const sx =
                px + 9 + Math.sin(t * 4 + sp * 6 + st) * 2.2;

              const sy = wy + 27 - sp * 14;

              ell(
                c,
                sx,
                sy,
                1.6,
                2.4,
                `rgba(255, 250, 235, ${((1 - sp) * 0.65).toFixed(3)})`
              );
            }
          }

          // SCENE B: Two villagers talking.
          else if (sceneType === 1) {
            const nod1 = Math.sin(t * 2.5 + seed) * 1.2;
            const nod2 = Math.cos(t * 2.0 + seed) * 1.2;

            ell(c, wx + 12, wy + 26 + nod1, 5.4, 6.4, silColor);
            ell(c, wx + 11, wy + 45, 10, 13, silColor);

            ell(c, wx + 25, wy + 25 + nod2, 5.4, 6.4, silColor);

            poly(c, [
              [wx + 19, wy + 21 + nod2],
              [wx + 25, wy + 12 + nod2],
              [wx + 31, wy + 21 + nod2],
            ], capColor);

            ell(c, wx + 26, wy + 45, 10, 13, silColor);
          }

          // SCENE C: Villager pacing indoors.
          else if (sceneType === 2) {
            const px =
              wx + 18 + Math.sin(t * 0.65 + i * 2 + r) * 8.5;

            const stepBob =
              Math.abs(Math.sin(t * 2.8 + i)) * 1.6;

            ell(c, px, wy + 25 - stepBob, 6.2, 7.2, silColor);
            ell(c, px, wy + 46 - stepBob * 0.5, 12, 15, silColor);
            ell(c, px, wy + 31 - stepBob, 7.2, 2.6, capColor);

            poly(c, [
              [px - 7.2, wy + 21 - stepBob],
              [px, wy + 10 - stepBob],
              [px + 7.2, wy + 21 - stepBob],
            ], capColor);

            ell(c, px, wy + 10 - stepBob, 2.3, 2.3, "#fff3df");
          }

          // SCENE D: Sleeping cat and table lamp.
          else if (sceneType === 3) {
            const cx = wx + 24;
            const cy = wy + 38;
            const tailWag = Math.sin(t * 3.1 + seed) * 3.8;

            ell(c, cx, cy, 4.4, 6.4, silColor);
            ell(c, cx, cy - 8, 4.1, 3.7, silColor);

            poly(c, [
              [cx - 4, cy - 10],
              [cx - 3, cy - 15],
              [cx - 0.5, cy - 11],
            ], silColor);

            poly(c, [
              [cx + 0.5, cy - 11],
              [cx + 3, cy - 15],
              [cx + 4, cy - 10],
            ], silColor);

            line(
              c,
              [cx - 3, cy + 3, cx - 9 + tailWag * 0.5, cy - 3 + tailWag],
              silColor,
              2.1
            );

            ell(c, wx + 10, wy + 29, 9, 8, "rgba(255, 245, 200, 0.35)");

            poly(c, [
              [wx + 6, wy + 33],
              [wx + 14, wy + 33],
              [wx + 12, wy + 26],
              [wx + 8, wy + 26],
            ], "rgba(255, 246, 214, 0.92)");

            line(
              c,
              [wx + 10, wy + 33, wx + 10, wy + 43],
              silColor,
              2
            );
          }

          // SCENE E: Someone reading beside a candle.
          else {
            const tilt = Math.sin(t * 1.4 + seed) * 0.8;

            ell(c, wx + 14, wy + 27 + tilt, 5.8, 6.8, silColor);
            ell(c, wx + 13, wy + 45, 11.5, 13, silColor);

            poly(c, [
              [wx + 15, wy + 38],
              [wx + 22, wy + 35],
              [wx + 28, wy + 38],
              [wx + 21, wy + 40],
            ], "#fff5dc");

            line(
              c,
              [wx + 29, wy + 35, wx + 29, wy + 43],
              "#fff3df",
              2
            );

            ell(
              c,
              wx + 29,
              wy + 32.5,
              1.6 + Math.sin(t * 9 + seed) * 0.3,
              2.5,
              "#fff8d6"
            );
          }

          // Curtains.
          poly(c, [
            [wx + 2, wy + 4],
            [wx + 13, wy + 4],
            [wx + 7, wy + 22],
            [wx + 2, wy + 32],
          ], curtainColor);

          poly(c, [
            [wx + w - 2, wy + 4],
            [wx + w - 13, wy + 4],
            [wx + w - 7, wy + 22],
            [wx + w - 2, wy + 32],
          ], curtainColor);

          // Frost on the glass.
          ell(c, wx + 4, wy + 21, 5.5, 3.5, "rgba(235, 245, 255, 0.24)");
          ell(c, wx + 33, wy + 21, 5.5, 3.5, "rgba(235, 245, 255, 0.24)");
          ell(c, wx + 4, wy + 43, 6.5, 3.8, "rgba(235, 245, 255, 0.3)");
          ell(c, wx + 33, wy + 43, 6.5, 3.8, "rgba(235, 245, 255, 0.3)");

          c.restore();
        }

        // 4. Timber frame, mullions and snowy sill.
        c.strokeStyle = "#3a2430";
        c.lineWidth = 3;
        c.strokeRect(wx + 1, wy + 3, w - 2, hh - 3);

        line(
          c,
          [wx + w / 2, wy + 3, wx + w / 2, wy + hh],
          "#3a2430",
          2.2
        );

        line(
          c,
          [wx + 1, wy + hh / 2 + 1, wx + w - 1, wy + hh / 2 + 1],
          "#3a2430",
          2.2
        );

        line(
          c,
          [wx + w / 2 - 1, wy + 4, wx + w / 2 - 1, wy + hh - 1],
          "rgba(255, 215, 160, 0.22)",
          1
        );

        // Snow pillow.
        ell(c, wx + w / 2, wy + hh + 1, w / 2 + 4, 3.4, "#f2f7ff");
        ell(c, wx + w / 2, wy + hh + 2.3, w / 2 + 2.5, 1.9, "#c3d4f0");

        // Icicles.
        if (seed % 2 === 0) {
          [wx + 7, wx + 13, wx + w - 9].forEach((ix, idx) => {
            const icicleLen = 4 + ((seed + idx) % 4);

            poly(c, [
              [ix - 1.2, wy + hh + 3],
              [ix + 1.2, wy + hh + 3],
              [ix, wy + hh + 3 + icicleLen],
            ], "rgba(215, 235, 255, 0.72)");
          });
        }
      }
    }
  }
}


// ============================================================
// CHRISTMAS TREES — layered pine silhouettes, snow and lights.
// ============================================================

export function drawTrees(c, t, left, right) {
  const cycle = (value) => ((value % 1) + 1) % 1;

  // House fronts repeat every 190 units and span 160 units. Center each
  // tree in the 30-unit alley between them so the canopy stays off windows.
  for (
    let x = Math.floor((left - 175) / 190) * 190 + 175;
    x < right;
    x += 190
  ) {
    const seed = Math.sin(x * 0.13) * 10;
    const swayTop = Math.sin(t * 1.1 + seed) * 5;

    // 1. Snow shadow and warm ambient light.
    ell(c, x, 558, 76, 12, "rgba(14, 18, 48, 0.35)");
    ell(c, x, 556, 48, 7, "rgba(255, 200, 100, 0.12)");

    // 2. Textured wooden trunk.
    rr(c, x - 11, 518, 22, 42, 4, "#4e2c16", "#2c160a");
    rr(c, x - 7, 520, 5, 38, 2, "#754424");

    line(c, [x - 2, 524, x - 2, 554], "#361c0d", 1.5);
    line(c, [x + 4, 522, x + 4, 556], "#361c0d", 1.5);

    ell(c, x, 558, 17, 5, "#dce8ff");

    // 3. Layered pine branches.
    for (let k = 2; k >= 0; k--) {
      const y = 400 + k * 55;
      const w = 46 + k * 21;

      const d =
        Math.sin(t * 1.1 + seed + k * 0.7) * (5 - k * 1.5);

      // Natural shadow below upper branches.
      if (k < 2) {
        c.beginPath();
        c.moveTo(x + d, y - 70);
        c.lineTo(x + w * 0.92, y + 30);
        c.lineTo(x - w * 0.92, y + 30);
        c.closePath();

        c.fillStyle = "rgba(8, 20, 32, 0.36)";
        c.fill();
      }

      // Pine silhouette.
      c.beginPath();
      c.moveTo(x + d, y - 85);
      c.lineTo(x + w, y + 22);

      for (let j = 1; j <= 5; j++) {
        const px = x + w - (j * w * 2) / 5;

        c.quadraticCurveTo(
          px + w / 5,
          y + 39,
          px,
          y + 22
        );
      }

      c.closePath();
      c.fillStyle = grad(c, y - 85, y + 35, "#36856d", "#0e2f30");
      c.fill();

      // Cool moonlight on the left side.
      poly(c, [
        [x + d, y - 85],
        [x + d - w * 0.18, y - 20],
        [x - w, y + 22],
      ], "rgba(140, 235, 210, 0.14)");

      // Snow caps with icy shadow.
      poly(c, [
        [x + d, y - 85],
        [x + d + w * 0.39, y - 40],
        [x + d + w * 0.14, y - 47],
        [x + d, y - 35],
        [x + d - w * 0.16, y - 48],
        [x + d - w * 0.39, y - 40],
      ], "#c8dcff");

      poly(c, [
        [x + d, y - 85],
        [x + d + w * 0.38, y - 42],
        [x + d + w * 0.14, y - 49],
        [x + d, y - 38],
        [x + d - w * 0.16, y - 50],
        [x + d - w * 0.38, y - 42],
      ], "#f5f9ff");

      // Snow resting on branch tips.
      [-0.74, -0.36, 0.36, 0.74].forEach((m, idx) => {
        const snowW =
          idx === 0 || idx === 3 ? w * 0.17 : w * 0.12;

        const snowY =
          idx === 0 || idx === 3 ? y + 17 : y + 24;

        ell(c, x + w * m, snowY, snowW, 4, "#e6f0ff");
      });

      // Fairy-light wire.
      c.beginPath();
      c.moveTo(x - w * 0.68, y + 4);

      c.quadraticCurveTo(
        x + d * 0.4,
        y + 22,
        x + w * 0.68,
        y + 4
      );

      c.strokeStyle = "rgba(15, 32, 34, 0.55)";
      c.lineWidth = 1.5;
      c.stroke();

      // 5 warm fairy lights.
      const bulbPalette = [
        "#ffd97d",
        "#ff9e5e",
        "#fff2b2",
        "#ffbe6b",
      ];

      for (let j = 0; j < 5; j++) {
        const frac = j / 4;

        const lx =
          x - w * 0.64 + frac * w * 1.28 + d * 0.25;

        const ly = y + Math.sin(frac * Math.PI) * 11 + 4;

        const pulse =
          0.65 +
          Math.sin(t * 3.2 + seed + k * 1.9 + j * 1.4) * 0.35;

        const bulbCol =
          bulbPalette[(j + k) % bulbPalette.length];

        glow(
          c,
          lx,
          ly,
          11 * pulse,
          `rgba(255, 205, 100, ${(0.48 * pulse).toFixed(2)})`
        );

        ell(c, lx, ly, 2.7, 2.7, bulbCol);
        ell(c, lx - 0.6, ly - 0.6, 1.1, 1.1, "#ffffff");
      }
    }

    // 4. Glowing North Star.
    const sx = x + swayTop;
    const sy = 311;

    const starPulse =
      0.85 + Math.sin(t * 2.8 + seed) * 0.15;

    glow(c, sx, sy, 34 * starPulse, "rgba(255, 210, 95, 0.35)");
    glow(c, sx, sy, 18 * starPulse, "rgba(255, 240, 170, 0.85)");

    // Slowly rotating star rays.
    const rayLen = 17 * starPulse;
    const rayAngle = t * 0.22 + seed * 0.03;

    const rayDX = Math.cos(rayAngle) * rayLen;
    const rayDY = Math.sin(rayAngle) * rayLen;

    line(
      c,
      [sx - rayDX, sy - rayDY, sx + rayDX, sy + rayDY],
      "rgba(255, 245, 200, 0.42)",
      1.35
    );

    line(
      c,
      [
        sx + rayDY * 0.72,
        sy - rayDX * 0.72,
        sx - rayDY * 0.72,
        sy + rayDX * 0.72,
      ],
      "rgba(255, 245, 200, 0.32)",
      1.1
    );

    // Star shape.
    poly(
      c,
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5;
        const r = i % 2 ? 4.8 : 12;

        return [
          sx + Math.sin(a) * r,
          sy - Math.cos(a) * r,
        ];
      }),
      "#ffe680",
      "#c9921f"
    );

    ell(c, sx, sy, 3, 3, "#ffffff");

    // 5. Drifting snow particles.
    for (let m = 0; m < 4; m++) {
      const particleCycle = cycle(
        t * 0.18 + m * 0.25 + Math.abs(seed)
      );

      const mx =
        x + Math.sin(t * 1.4 + m * 2.1 + seed) * 48;

      const my = 325 + particleCycle * 225;

      const alpha =
        Math.sin(particleCycle * Math.PI) * 0.75;

      ell(
        c,
        mx,
        my,
        1.6,
        1.6,
        `rgba(235, 248, 255, ${alpha.toFixed(2)})`
      );
    }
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
  const flicker = Math.sin(t * 11) * 0.5 + Math.sin(t * 19) * 0.3;
  const pulse = 125 + flicker * 10;

  // 1. Multi-layered warm firelight bloom & ground bounce
  glow(c, -212, 672, pulse * 1.45, "rgba(255, 95, 20, 0.22)");
  glow(c, -212, 675, pulse, "rgba(255, 145, 40, 0.45)");
  ell(c, -265, 678, 92 + flicker * 4, 14, "rgba(255, 130, 35, 0.16)");

  // 2. Charpai (woven cot) back legs, shadow & turned wood posts
  ell(c, -288, 675, 58, 7, "rgba(18, 12, 24, 0.45)");
  [-336, -240].forEach((x) => {
    line(c, [x, 588, x, 672], "#4e2b15", 10);
    line(c, [x - 2, 590, x - 2, 670], "#7c4928", 3); // warm rim highlight
    ell(c, x, 586, 6, 4, "#9e6238"); // turned wooden finial
    rr(c, x - 6, 624, 12, 5, 2, "#3a1e0e"); // joinery collar
  });

  // 3. Woven jute frame & crisscrossed rope tension
  rr(c, -342, 628, 108, 22, 6, "#b8824c", "#4e2b15");
  rr(c, -339, 630, 102, 6, 3, "rgba(255, 215, 160, 0.28)"); // top wood sheen
  for (let x = -336; x < -242; x += 8) {
    line(c, [x, 631, x + 7, 647], "#754824", 2);
    line(c, [x + 7, 631, x, 647], "#9c6738", 1.5);
  }

  // 4. Draped Kashmiri pashmina shawl & bolstered cushion
  const shawlColors = [
    ["#a81430", "#d92b4b"],
    ["#e0a819", "#ffd54f"],
    ["#214a3e", "#367361"],
    ["#dfd0b4", "#fff4de"],
    ["#63336b", "#8e4e99"],
  ];
  shawlColors.forEach(([dark, light], i) => {
    const sx = -334 + i * 11;
    const sway = Math.sin(t * 2.2 + i * 0.7) * 1.2;
    const h = 35 + (i % 2) * 4;
    rr(c, sx, 625, 11, h, 3, dark);
    rr(c, sx + 1, 625, 5, h - 2, 2, light); // fold highlight
    // Gold zari fringe tassels at bottom
    line(c, [sx + 3 + sway, 625 + h, sx + 3 + sway * 1.5, 629 + h], "#f6d365", 1.5);
    line(c, [sx + 8 + sway, 625 + h, sx + 8 + sway * 1.5, 629 + h], "#f6d365", 1.5);
  });
  // Plush bolster pillow on the left end of the charpai
  ell(c, -332, 622, 13, 8, "#8f1d32");
  ell(c, -332, 620, 11, 5, "#c93b55");

  // 5. Stone fire-pit ring with warm rim-lit stones
  ell(c, -212, 681, 30, 8, "rgba(10, 8, 16, 0.55)");
  for (let i = 0; i < 7; i++) {
    const sx = -236 + i * 8;
    const sy = 677 + (i % 2) * 4;
    ell(c, sx, sy, 7.5, 6, "#4d5261");
    ell(c, sx - 1, sy - 1.5, 5.5, 3.5, "#8b92a6"); // firelit top edge
  }

  // 6. Charred logs with glowing ember cracks
  line(c, [-230, 675, -195, 661], "#3b1d0e", 8);
  line(c, [-195, 675, -230, 661], "#4a2512", 8);
  // Hot ember veins along the wood
  const emberAlpha = (0.65 + Math.sin(t * 8) * 0.25).toFixed(2);
  line(c, [-224, 671, -203, 665], `rgba(255, 90, 20, ${emberAlpha})`, 2.5);
  line(c, [-221, 665, -201, 672], `rgba(255, 170, 40, ${emberAlpha})`, 2);

  // 7. Layered organic flames (outer crimson -> mid amber -> white-gold core)
  const flames = [
    [-222, 24, 9, "#e8481d"],
    [-203, 27, 9, "#e8481d"],
    [-213, 42, 11, "#ff7b1c"],
    [-218, 30, 7, "#ffa928"],
    [-208, 32, 7, "#ffa928"],
    [-213, 24, 6, "#fff3b0"],
  ];
  flames.forEach(([x, h, w, col], i) => {
    const tipX = x + Math.sin(t * 9 + i * 1.7) * 5 + Math.cos(t * 15 + i) * 2;
    const tipY = 670 - h - Math.sin(t * 13 + i * 2.1) * 5;
    const midX = x + Math.sin(t * 7 + i) * 2.5;
    const midY = 670 - h * 0.52;
    poly(
      c,
      [
        [x - w, 671],
        [midX - w * 0.65, midY],
        [tipX, tipY],
        [midX + w * 0.65, midY],
        [x + w, 671],
      ],
      col
    );
  });

  // 8. Drifting embers & fireflies rising into the twilight
  for (let i = 0; i < 6; i++) {
    const life = (t * 0.55 + i * 0.17) % 1;
    const ex = -213 + Math.sin(t * 3 + i * 2.4) * (10 + life * 14);
    const ey = 656 - life * 58;
    const r = (1 - life) * 2.2;
    ell(c, ex, ey, r, r, i % 2 === 0 ? "#ffd166" : "#ff6b35");
  }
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
  const duration = CAT_PATH[CAT_PATH.length - 1][0], u = ((t % duration) + duration) % duration;
  let i = CAT_PATH.findIndex((point) => point[0] > u);
  if (i < 1) i = 1;
  const [t0, x0, y0] = CAT_PATH[i - 1], [t1, x1, y1] = CAT_PATH[i], k = (u - t0) / (t1 - t0);
  const x = x0 + (x1 - x0) * k;
  return { x: x - (x0 > 500 && x1 > 500 ? 50 : 0), y: y0 + (y1 - y0) * k - (x0 === x1 ? 0 : Math.abs(Math.sin(k * Math.PI * 3)) * 28), stretch: u > 5 && u < 6 ? Math.sin((u - 5) * Math.PI) : 0 };
};

export function eyes(c, y, dx, r, shut, happy) { // new-looks
  [-dx, dx].forEach((x) => {
    const k = Math.sign(x);
    if (shut || happy) line(c, [x - r, y, x, y - (happy ? r : -2), x + r, y], "#2b160c", 3.5);
    else {
      ell(c, x, y, r + 1, r * 1.2 + 1, "#3a1d0e"); ell(c, x, y + 0.5, r, r * 1.2, "#fff");
      ell(c, x, y + 1, r * 0.78, r * 0.98, "#7a4320"); ell(c, x, y + 1, r * 0.48, r * 0.65, "#1d0b04");
      ell(c, x - r * 0.3, y - r * 0.35, r * 0.34, r * 0.34, "#fff"); ell(c, x + r * 0.3, y + r * 0.5, r * 0.18, r * 0.18, "#fff");
      line(c, [x + k * r * 0.6, y - r, x + k * (r + 4), y - r - 3], "#2b160c", 2);
    }
    line(c, [x - r, y - r - 6, x, y - r - 9, x + r, y - r - 6], "rgba(60,30,20,.7)", 2.5);
    ell(c, x * 1.6, y + r + 6, 9, 5.5, "rgba(235,95,110,.3)"); ell(c, x * 1.6, y + r + 6, 5.5, 3.5, "rgba(235,95,110,.45)");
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

  // Recessed interior wall with warm radial hearth shading
  c.beginPath();
  c.moveTo(x - r, floor);
  c.lineTo(x - r, y);
  c.arc(x, y, r, Math.PI, 0);
  c.lineTo(x + r, floor);
  c.fillStyle = grad(c, y - r, floor, "#4a2013", "#783a24");
  c.fill();

  // Subtle vertical wainscot plank lines & inner arch shadow
  c.save();
  c.clip();
  for (let px = x - r + 14; px < x + r; px += 18) {
    line(c, [px, y - r, px, floor], "rgba(32, 12, 6, 0.35)", 1.5);
  }
  c.beginPath();
  c.moveTo(x - r, floor);
  c.lineTo(x - r, y);
  c.arc(x, y, r, Math.PI, 0);
  c.lineTo(x + r, floor);
  c.strokeStyle = "rgba(25, 10, 4, 0.55)";
  c.lineWidth = 14;
  c.stroke();

  // Warm hearth lantern glow inside the alcove
  glow(c, x, y + 87, 96, `rgba(255, 175, 65, ${0.62 + Math.sin(t * 9) * 0.06})`);
  c.restore();

  // Carved timber arch trim with inner gold bevel & keystone
  c.beginPath();
  c.moveTo(x - r, floor);
  c.lineTo(x - r, y);
  c.arc(x, y, r, Math.PI, 0);
  c.lineTo(x + r, floor);
  c.strokeStyle = "#5c3118";
  c.lineWidth = 10;
  c.stroke();

  c.beginPath();
  c.moveTo(x - r, floor);
  c.lineTo(x - r, y);
  c.arc(x, y, r, Math.PI, 0);
  c.lineTo(x + r, floor);
  c.strokeStyle = "#e3ab72";
  c.lineWidth = 5;
  c.stroke();

  // Decorative wooden keystone at the arch apex
  poly(
    c,
    [
      [x - 8, y - r - 6],
      [x + 8, y - r - 6],
      [x + 6, y - r + 7],
      [x - 6, y - r + 7],
    ],
    grad(c, y - r - 6, y - r + 7, "#f0bd84", "#9e6232"),
    "#4f2712"
  );

  drawTinyRoof(c, t);
}

export function drawKadhai(c, t, G) {
  // Jalebi station cabinet with recessed wooden panel & joinery
  rr(c, 30, 500, 130, 140, 6, grad(c, 500, 640, "#8f5432", "#522b16"), "#3d1e0e");
  rr(c, 42, 516, 106, 108, 4, "rgba(38, 16, 8, 0.32)", "rgba(218, 158, 98, 0.24)");

  // Countertop under-shadow, slab, and warm top bevel highlight
  rr(c, 30, 501, 130, 6, 2, "rgba(25, 10, 4, 0.5)");
  rr(c, 20, 480, 150, 22, 6, grad(c, 480, 502, "#dba66e", "#9c6738"), "#593318");
  line(c, [25, 483, 165, 483], "rgba(255, 240, 210, 0.45)", 2);

  c.save();
  c.translate(0, 42);

  // Cast-iron gas/coal burner ring with feet & flickering flames
  rr(c, KX - 32, 474, 8, 6, 2, "#1f1a1c");
  rr(c, KX + 24, 474, 8, 6, 2, "#1f1a1c");
  rr(c, KX - 30, 458, 60, 20, 5, "#2e2629", "#171314");
  glow(c, KX, 462, 52, "rgba(255, 115, 25, 0.88)");

  [-14, 0, 14].forEach((x, i) => {
    const flicker = Math.sin(t * 12 + i * 2.1) * 4;
    poly(
      c,
      [
        [KX + x - 6, 470],
        [KX + x, 452 - flicker],
        [KX + x + 6, 470],
      ],
      "#ff8814"
    );
    poly(
      c,
      [
        [KX + x - 3, 470],
        [KX + x, 458 - flicker * 0.7],
        [KX + x + 3, 470],
      ],
      "#ffe375"
    );
  });

  // Heavy side loop handles on the kadhai
  c.strokeStyle = "#3b2313";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(KX - 39, KY + 2, 7, 1.3, 4.9);
  c.stroke();
  c.beginPath();
  c.arc(KX + 39, KY + 2, 7, -1.7, 1.8);
  c.stroke();

  // Hammered brass kadhai bowl with metallic specular sheen
  c.beginPath();
  c.ellipse(KX, KY, 40, 24, 0, 0, Math.PI);
  c.fillStyle = grad(c, KY, KY + 24, "#f7ca68", "#7d4e12");
  c.fill();
  c.strokeStyle = "#593509";
  c.lineWidth = 2;
  c.stroke();

  if (G.up?.upg_seasoned_kadhai) {
    ell(c, KX, KY + 2, 45, 12, "rgba(255,211,102,.28)");
    c.strokeStyle = "#f3ca64"; c.lineWidth = 3; c.beginPath(); c.ellipse(KX, KY, 43, 11, 0, 0, Math.PI); c.stroke();
  }
  if (G.up?.upg_saffron_syrup) {
    rr(c, 133, 446, 20, 26, 5, grad(c,446,472,"#d94c31","#77241d"), "#f2c466");
    ell(c, 143, 446, 10, 3, "#ffc85a");
  }

  // Subtle curved brass highlight on left belly of the bowl
  c.beginPath();
  c.ellipse(KX - 14, KY + 8, 12, 6, -0.35, 0, Math.PI);
  c.fillStyle = "rgba(255, 248, 214, 0.26)";
  c.fill();

  // Brass rim, hot bubbling ghee surface & shimmering oil ripples
  ell(c, KX, KY, 40, 10, "#c79232", "#69410d");
  ell(c, KX, KY, 33, 7, grad(c, KY - 7, KY + 7, "#ffbe3b", "#d9820f"));
  const ripple = ((t * 0.7) % 1 + 1) % 1;
  c.strokeStyle = `rgba(255, 242, 180, ${0.42 * (1 - ripple)})`;
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(KX, KY, Math.max(0.1, 8 + ripple * 22), Math.max(0.1, 2 + ripple * 4.5), 0, 0, Math.PI * 2);
  c.stroke();

  // Rising aromatic ghee & saffron steam
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.45 + i / 7) % 1;
    ell(
      c,
      KX + Math.sin(k * 9 + i) * 13,
      KY - 8 - k * 72,
      3 + k * 9,
      2.5 + k * 7.5,
      `rgba(255, 224, 150, ${0.42 * (1 - k)})`
    );
  }

  // Batch readiness ring
  if (G.batch > BATCH - 6 && !G.plate) {
    c.strokeStyle = "#ffd257";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(KX, KY, 48, -1.57, -1.57 + 6.283 * Math.min(1, G.batch / BATCH));
    c.stroke();
  }
  c.restore();

  // Plated crispy or soft jalebi batch
  if (G.plate) drawJalebi(c, KX, 482, t, G.plate === "crispy");

  // Interactive jalebi swirling mini-game overlay
  if (G.jal) {
    const y = 482;
    const pulse = Math.sin(t * 8) * 3;
    glow(c, KX, y, 76, "rgba(255, 188, 45, 0.78)");

    // Pulsing target ring
    c.strokeStyle = "#ffcc4d";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(KX, y, 40.8 + pulse * 0.85, 0, Math.PI * 2);
    c.stroke();

    // Countdown timer arc with rounded endcaps
    c.save();
    c.lineCap = "round";
    c.strokeStyle = "#fff6cf";
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(KX, y, 47.6, -1.57, -1.57 + 6.283 * (G.jal.left / 4));
    c.stroke();
    c.restore();

    // Multi-layered golden batter spiral with syrup glints
    if (G.jal.turn > 0.2) {
      drawSpiral(c, KX, y, 34, G.jal.turn / 6.283, "#d96704", 9);
      drawSpiral(c, KX, y, 34, G.jal.turn / 6.283, "#ffaa1d", 5.5);
      drawSpiral(c, KX, y, 34, G.jal.turn / 6.283, "#ffe885", 2.2);
    }

    // Crisp drop-shadowed prompt label
    c.font = "bold 22px Georgia";
    c.textAlign = "center";
    c.lineWidth = 5;
    c.strokeStyle = "#4d0d1b";
    c.strokeText("Swirl!", KX, 610);
    c.fillStyle = "#ffe596";
    c.fillText("Swirl!", KX, 610);
  }
}

export function drawFort(c, t, G, lit, need) {
  // Soft layered ground shadow
  ell(c, 682, 648, 72, 11, "rgba(18, 24, 58, 0.34)");
  ell(c, 682, 646, 56, 7, "rgba(18, 24, 58, 0.22)");

  // Beveled snow & ice brick courses
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6 - r; i++) {
      const bx = 628 + i * 19 + r * 9;
      const by = 628 - r * 16;
      const iceGrad = grad(c, by, by + 17, "#f7fbff", "#cfe0f7");
      rr(c, bx, by, 19, 17, 5, iceGrad, "#9cb5d8");
      // Top frost highlight & subtle inner bevel
      line(c, [bx + 4, by + 2.5, bx + 15, by + 2.5], "#ffffff", 1.5);
      // Warm bounce glow on bricks near lit lanterns
      if (lit > 0) {
        glow(c, bx + 9.5, by + 4, 18, `rgba(255, 190, 90, ${Math.min(0.28, lit * 0.04)})`);
      }
    }
  }

  // Snowball ice lanterns with warm recessed alcoves & flickering flames
  for (let i = 0; i < need; i++) {
    const top = i >= 5;
    const x = top ? 647 + (i - 5) * 23 : 637 + i * 23;
    const y = top ? 582 : 603;
    const isLit = i < lit;
    const flicker = Math.sin(t * 11 + i * 2.1);

    // Outer packed snow dome
    const domeGrad = grad(c, y - 11, y + 11, "#ffffff", "#d5e4f7");
    ell(c, x, y, 10.5, 11.5, domeGrad);
    c.strokeStyle = "#b0c6e4";
    c.lineWidth = 1.2;
    c.stroke();

    // Inner hollow cavity
    ell(c, x, y + 1, 6.8, 7.5, isLit ? "#5c2810" : "#5a6b8c");

    if (isLit) {
      // Multi-layered warm candle aura
      glow(c, x, y + 1, 28 + flicker * 3.5, "rgba(255, 175, 50, 0.85)");
      glow(c, x, y + 1, 12 + flicker * 1.5, "rgba(255, 240, 170, 0.95)");

      // Animated flame teardrop
      const fy = y - 1.5 + flicker * 0.6;
      poly(
        c,
        [
          [x, fy - 5.5],
          [x + 2.6, fy],
          [x, fy + 2],
          [x - 2.6, fy],
        ],
        "#ffae2b"
      );
      ell(c, x, fy - 1, 1.3, 2.5, "#fffbe0");

      // Rising golden ember spark
      const sparkProg = (t * 0.85 + i * 0.37) % 1;
      const sx = x + Math.sin(sparkProg * 6 + i) * 3;
      const sy = y - 13 - sparkProg * 16;
      c.globalAlpha = 1 - sparkProg;
      ell(c, sx, sy, 1.5, 1.5, "#ffe078");
      c.globalAlpha = 1;
    }

    // Brass / terracotta diya cup base
    rr(c, x - 4.5, y + 2.5, 9, 5.5, 2.5, isLit ? "#e89b3c" : "#8799bd", "#5c3a1e");
  }

  // Celebration fairy light garland & crest pennant when fort is fully lit
  if (lit >= need) {
    // Festive pennant atop the fort
    line(c, [682, 571, 682, 550], "#8c5230", 2);
    poly(c, [[682, 551], [699, 556], [682, 561]], "#d92648");
    ell(c, 682, 549, 2.2, 2.2, "#ffd75e");

    // Drooping garland wire
    c.beginPath();
    c.moveTo(626, 642);
    c.quadraticCurveTo(682, 614, 738, 642);
    c.strokeStyle = "#2b2024";
    c.lineWidth = 1.6;
    c.stroke();

    for (let i = 0; i < 14; i++) {
      const p = i / 13;
      const x = 626 + i * 8.6;
      const y = 642 - Math.sin(p * Math.PI) * 14;
      const hue = (i * 32 + t * 95) % 360;
      const col = `hsl(${hue}, 92%, 68%)`;
      glow(c, x, y, 11, `hsla(${hue}, 95%, 65%, 0.75)`);
      ell(c, x, y, 3, 3.6, col);
      ell(c, x, y - 0.8, 1.2, 1.2, "#ffffff");
    }
  }
}

export const trainX = (t, left, right) =>
  t % 20 < 12 ? left - 60 + ((right - left + 320) * (t % 20)) / 12 : null;

export function drawToyTrain(c, t, left, right, express = false, trackOnly = false) {
  // Stone viaduct body with depth gradient
  const stoneGrad = grad(c, 160, 215, "#67658c", "#454466");
  c.fillStyle = stoneGrad;
  c.fillRect(left, 160, right - left, 55);

  // Subtle horizontal masonry mortar lines
  for (let my = 172; my < 212; my += 10) {
    line(c, [left, my, right, my], "rgba(32, 33, 56, 0.35)", 1);
  }

  // Viaduct arches with recessed stone voussoirs & keystones
  for (let x = Math.floor(left / 92) * 92; x < right; x += 92) {
    // Outer arch stone ring
    c.beginPath();
    c.moveTo(x, 215);
    c.lineTo(x, 188);
    c.arc(x + 46, 188, 46, Math.PI, 0);
    c.lineTo(x + 92, 215);
    c.closePath();
    c.fillStyle = "#3f4062";
    c.fill();

    // Inner deep shadow arch
    c.beginPath();
    c.moveTo(x + 14, 215);
    c.lineTo(x + 14, 193);
    c.arc(x + 46, 193, 32, Math.PI, 0);
    c.lineTo(x + 78, 215);
    c.closePath();
    c.fillStyle = "#262742";
    c.fill();

    // Arch rim highlight & central keystone
    c.beginPath();
    c.arc(x + 46, 193, 32, Math.PI, 0);
    c.strokeStyle = "#7a79a3";
    c.lineWidth = 1.5;
    c.stroke();
    rr(c, x + 42, 156, 8, 9, 2, "#8786b0", "#3a3b5c");
  }

  // Viaduct upper cornice, wooden sleepers & steel rail
  c.fillStyle = "#525175";
  c.fillRect(left, 154, right - left, 9);
  for (let sx = left + 4; sx < right; sx += 11) {
    rr(c, sx, 152, 6, 4, 1, "#4a2c1d");
  }
  c.fillStyle = "#dce7f5";
  c.fillRect(left, 150, right - left, 3.5);
  line(c, [left, 150.5, right, 150.5], "#ffffff", 1.5);

  if (trackOnly) return;

  const x = express ? 290 + Math.sin(t * 0.7) * 3 : trainX(t, left, right);
  if (x === null) return;

  // Passenger coaches (3 detailed festive carriages)
  [0, 1, 2].forEach((i) => {
    const cx = x - 46 - i * 46;
    // Coupler link bar
    line(c, [cx + 18, 143, cx + 28, 143], "#2b242c", 3);

    // Coach body with rich crimson gradient & gold trim
    const coachGrad = grad(c, 125, 147, "#cf1b38", "#8f0e23");
    rr(c, cx - 20, 126, 40, 21, 4, coachGrad, "#f2c14e");

    // Snow-dusted arched carriage roof
    rr(c, cx - 21.5, 122.5, 43, 4.5, 2.5, "#f7fbff", "#b8cde8");

    // Gold waist stripe
    line(c, [cx - 19, 141.5, cx + 19, 141.5], "#f2c14e", 1.4);

    // Warm lit windows with cozy red curtains
    [-12, 2].forEach((d) => {
      glow(c, cx + d + 5, 135, 12, "rgba(255, 215, 110, 0.45)");
      rr(c, cx + d, 130, 10, 9, 2, "#ffe699", "#6e2214");
      poly(c, [[cx + d, 130], [cx + d + 3.5, 130], [cx + d, 136]], "#a8182e");
      poly(c, [[cx + d + 10, 130], [cx + d + 6.5, 130], [cx + d + 10, 136]], "#a8182e");
    });
  });

  // Locomotive boiler, cab, smokestack & cowcatcher
  const boilerGrad = grad(c, 129, 148, "#d91e3c", "#8f0e23");
  rr(c, x - 22, 130, 44, 18, 7, boilerGrad, "#f2c14e");

  // Brass boiler bands & dome
  line(c, [x - 2, 130.5, x - 2, 147.5], "#f5c856", 2);
  line(c, [x + 11, 130.5, x + 11, 147.5], "#f5c856", 2);
  ell(c, x + 3, 128.5, 4.5, 3, "#f5c856");

  // Engineer's cab with warm window & snow roof
  rr(c, x - 24, 116, 18, 31, 3, "#a6112b", "#f2c14e");
  rr(c, x - 26, 113.5, 22, 4, 2, "#f7fbff", "#b8cde8");
  rr(c, x - 20, 120, 10, 9, 2, "#ffe699", "#5c1a14");

  // Flared brass smokestack
  rr(c, x + 8, 116, 9, 15, 2, "#e0a938", "#7a4b12");
  rr(c, x + 6.5, 114, 12, 3.5, 1.5, "#ffd466", "#7a4b12");

  // Festive mini wreath on the smokebox front & golden headlamp beam
  ell(c, x + 21, 139, 4, 5, "#1f7a47");
  ell(c, x + 21, 139, 1.8, 2.2, "#d91e3c");
  glow(c, x + 23, 132, 16, "rgba(255, 235, 150, 0.85)");
  ell(c, x + 22, 132, 3, 3.5, "#fff8d6");
  poly(
    c,
    [
      [x + 24, 131],
      [x + 68, 122],
      [x + 68, 146],
      [x + 24, 134],
    ],
    "rgba(255, 230, 140, 0.16)"
  );

  // Front cowcatcher & chassis bar
  poly(c, [[x + 21, 142], [x + 29, 149], [x + 21, 149]], "#f2c14e");
  rr(c, x - 115, 146.5, 137, 3, 1.5, "#2b242c");

  // Spoked wheels with gold hubs & animated connecting rod
  const wheelAngle = express ? t * 4 : t * 8;
  for (let i = -4; i < 2; i++) {
    const wx = x + i * 24 + 4;
    const wy = 149.5;
    ell(c, wx, wy, 5.2, 5.2, "#1f2036");
    c.strokeStyle = "#d9a74a";
    c.lineWidth = 1.2;
    c.stroke();
    ell(c, wx, wy, 1.8, 1.8, "#f5c856");
  }
  // Animated locomotive drive rod
  const rodOffsetX = Math.cos(wheelAngle) * 2.5;
  const rodOffsetY = Math.sin(wheelAngle) * 1.5;
  line(
    c,
    [x - 20 + rodOffsetX, 149.5 + rodOffsetY, x + 4 + rodOffsetX, 149.5 + rodOffsetY],
    "#e6eef8",
    1.8
  );

  // Billowing warm steam puffs + twinkling magic sparkles
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.75 + i / 6) % 1;
    const sx = x + 12.5 - k * 56;
    const sy = Math.max(92, 110 - k * 34 + Math.sin(k * 6 + i) * 3);
    const puffR = 3.5 + k * 7;

    c.globalAlpha = (1 - k) * 0.55;
    ell(c, sx, sy, puffR, puffR * 0.85, "#fff8e8");

    if (i % 2 === 0) {
      const r = 2 + (1 - k) * 2.2;
      c.globalAlpha = (1 - k) * 0.95;
      poly(
        c,
        [
          [sx, sy - r * 2],
          [sx + r * 0.5, sy],
          [sx, sy + r * 2],
          [sx - r * 0.5, sy],
        ],
        "#ffe8a1"
      );
      poly(
        c,
        [
          [sx - r * 2, sy],
          [sx, sy - r * 0.5],
          [sx + r * 2, sy],
          [sx, sy + r * 0.5],
        ],
        "#fff6d6"
      );
    }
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
  const flicker = 0.82 + Math.sin(t * 9 + lantern.phase) * 0.18;
  const swayX = lantern.x + Math.sin(t * 0.9 + lantern.phase) * 12;
  const tilt = Math.cos(t * 0.9 + lantern.phase) * 0.08;

  c.save();
  c.translate(swayX, lantern.y);
  c.rotate(tilt);

  // Soft outer lantern aura
  glow(c, 0, 0, 34, `rgba(255, 145, 45, ${0.32 * flicker})`);

  // Top hanging wire loop
  c.beginPath();
  c.arc(0, -18.5, 2.5, Math.PI, 0);
  c.strokeStyle = "#d9a74a";
  c.lineWidth = 1.2;
  c.stroke();

  // Lantern paper body path
  c.beginPath();
  c.moveTo(-11, -13);
  c.quadraticCurveTo(0, -21, 11, -13);
  c.lineTo(8, 13);
  c.quadraticCurveTo(0, 18, -8, 13);
  c.closePath();

  // Warm translucent paper gradient (bright bottom core -> rich saffron top)
  const paperGrad = grad(c, -18, 15, "rgba(235, 82, 36, 0.92)", "rgba(255, 175, 65, 0.95)");
  c.fillStyle = paperGrad;
  c.fill();
  c.strokeStyle = "rgba(255, 225, 160, 0.85)";
  c.lineWidth = 1.3;
  c.stroke();

  // Subtle curved bamboo ribs & top/bottom wooden rims
  c.beginPath();
  c.moveTo(-5.5, -15.5);
  c.quadraticCurveTo(-7, 0, -4, 14.5);
  c.moveTo(5.5, -15.5);
  c.quadraticCurveTo(7, 0, 4, 14.5);
  c.strokeStyle = "rgba(160, 55, 18, 0.42)";
  c.lineWidth = 1;
  c.stroke();

  line(c, [-10.5, -13, 10.5, -13], "#8f3b16", 1.6);
  line(c, [-8, 13, 8, 13], "#7a3012", 1.8);

  // Inner flame glow & teardrop candle core
  glow(c, 0, 5.5, 13, `rgba(255, 230, 135, ${0.78 * flicker})`);
  ell(c, 0, 5.5, 3.2, 6.2, "#ffdf78");
  ell(c, 0, 6.5, 1.6, 3.5, "#fffbe6");

  // Tiny drifting spark beneath the lantern
  const sparkK = (t * 0.65 + lantern.phase) % 1;
  c.globalAlpha = (1 - sparkK) * 0.85;
  ell(c, Math.sin(sparkK * 8) * 3, 15 + sparkK * 14, 1.3, 1.3, "#ffd466");
  c.globalAlpha = 1;

  c.restore();
}

export const bug = (i, t) => [
  PERCH[i % 7][0] + Math.sin(t * 0.7 + i * 2.1) * 60,
  PERCH[i % 7][1] + Math.cos(t * 0.9 + i * 1.3) * 34,
];

export function drawGramophone(c, t) {
  // Subtle table contact shadow
  ell(c, 86, 449, 21, 3.5, "rgba(18, 12, 24, 0.35)");

  // Carved mahogany cabinet base with brass trim
  const woodGrad = grad(c, 432, 448, "#824724", "#4a2410");
  rr(c, 68, 432, 36, 16, 3, woodGrad, "#e6b654");

  // Decorative recessed front panel & brass corner accents
  rr(c, 72, 436, 28, 8, 1.5, "#592c14", "#c9963e");
  line(c, [68, 435, 104, 435], "#f2c864", 1);

  // Side wind-up crank handle
  line(c, [104, 440, 109, 440, 109, 435], "#d4a242", 1.8);
  ell(c, 109, 434.5, 1.8, 1.8, "#4a2410");

  // Brass turntable platter & spinning vinyl record
  ell(c, 84, 431, 18, 6.5, "#c9963e");
  ell(c, 84, 430, 17, 6, "#17121a");

  // Subtle vinyl groove ring
  c.beginPath();
  c.ellipse(84, 430, 12, 4.2, 0, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255, 255, 255, 0.14)";
  c.lineWidth = 1;
  c.stroke();

  // Rotating specular reflection line on record
  line(
    c,
    [
      84 - Math.cos(t * 6) * 14,
      430 - Math.sin(t * 6) * 4,
      84 + Math.cos(t * 6) * 14,
      430 + Math.sin(t * 6) * 4,
    ],
    "#7d7382",
    1.5
  );

  // Crimson center record label & brass spindle pin
  ell(c, 84, 430, 4.5, 2.2, "#c3193a");
  ell(c, 84, 429.5, 1.2, 1.2, "#f5cc66");

  // Brass elbow bracket & delicate tonearm needle resting on vinyl
  line(c, [99, 432, 102, 410, 92, 402], "#b8862c", 5.5);
  line(c, [99, 432, 102, 410, 92, 402], "#f2c864", 1.8);
  line(c, [99, 425, 92, 428], "#e6b654", 1.6);

  // Morning-glory brass horn with metallic gradient & fluted ribs
  const hornGrad = grad(c, 380, 408, "#f7cf68", "#b37c22");
  poly(
    c,
    [,
 ,
 ,
 ,
    ],
    hornGrad
  );
  // Horn fluting lines
  line(c, [95, 404, 74, 383], "rgba(125, 78, 16, 0.45)", 1.1);
  line(c, [97, 401, 83, 381], "rgba(125, 78, 16, 0.45)", 1.1);

  // Horn mouth rim & deep interior shadow
  ell(c, 79, 382, 14.5, 7.2, "#f5cc66");
  ell(c, 79, 382, 12.5, 5.8, "#6e4310");
  ell(c, 81, 383, 7, 3.2, "#3b2106");

  // Floating warm golden musical notes with soft aura
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.5 + i / 3) % 1;
    const nx = 74 - k * 26 + Math.sin(k * 8) * 6;
    const ny = 376 - k * 48;

    c.globalAlpha = 1 - k;
    glow(c, nx + 2, ny - 2, 10, "rgba(255, 220, 120, 0.45)");

    // Note stem & flag / double-note beam
    line(c, [nx + 3, ny - 11, nx + 3, ny + 2], "#ffe6a0", 2.2);
    if (i % 2) {
      line(c, [nx + 3, ny - 11, nx + 10, ny - 8, nx + 10, ny + 4], "#ffe6a0", 2.2);
      ell(c, nx + 7.5, ny + 5.5, 4, 3, "#ffe6a0");
    } else {
      poly(
        c,
        [
          [nx + 3, ny - 11],
          [nx + 9, ny - 7],
          [nx + 4.5, ny - 5],
        ],
        "#ffe6a0"
      );
    }
    ell(c, nx, ny + 4, 4.3, 3.3, "#ffe6a0");
    c.globalAlpha = 1;
  }
}

const TAPRI_ROOF = {
  eaves: [-188, 92, 245],
  ridge: [-150, 55, 190],
  snow: [-188, 92, 236],
  lanterns: [-126, 30],
};

function drawSnowRoof(c, roof, t) {
  const [left, right, base] = roof.eaves;
  const [ridgeLeft, ridgeRight, ridgeY] = roof.ridge;
  const [snowLeft, snowRight, snowY] = roof.snow;

  // Shingle base with subtle shadow depth
  poly(c, [[left, base], [ridgeLeft, ridgeY + 5], [ridgeRight, ridgeY + 5], [right, base]], grad(c, ridgeY, base, "#7d4524", "#462312"), "#3a1b0e");

  // Layered timber shingle courses
  for (let y = ridgeY + 14; y < base - 6; y += 11) {
    const ratio = (y - ridgeY) / (base - ridgeY);
    const xL = ridgeLeft + (left - ridgeLeft) * ratio + 4;
    const xR = ridgeRight + (right - ridgeRight) * ratio - 4;
    line(c, [xL, y, xR, y], "rgba(38, 17, 8, 0.45)", 1.5);
  }

  // Deep shadow cast by the snow lip onto the roof
  poly(c, [[snowLeft, snowY + 4], [ridgeLeft, ridgeY + 4], [ridgeRight, ridgeY + 4], [snowRight, snowY + 4], [right - 30, snowY - 6], [right - 67, snowY + 1], [right - 112, snowY - 7], [right - 157, snowY + 1], [left + 38, snowY - 7]], "rgba(25, 35, 65, 0.35)");

  // Fluffy snow blanket with cool blue undertone gradient
  poly(c, [[snowLeft, snowY], [ridgeLeft, ridgeY], [ridgeRight, ridgeY], [snowRight, snowY], [right - 30, snowY - 11], [right - 67, snowY - 4], [right - 112, snowY - 12], [right - 157, snowY - 4], [left + 38, snowY - 12]], grad(c, ridgeY, snowY, "#ffffff", "#d9e7f7"), "#b8cde3");

  // Crisp frost rim highlight along the ridge & eaves
  line(c, [ridgeLeft + 2, ridgeY + 2, ridgeRight - 2, ridgeY + 2], "#ffffff", 2);
  line(c, [left + 10, base - 7, right - 10, base - 7], "#c9d9eb", 4);

  // Hanging brass & glass lanterns with warm flicker
  roof.lanterns.forEach((x, i) => {
    const sway = Math.sin(t * 1.6 + i * 1.8) * 2.2;
    const flicker = 0.42 + Math.sin(t * 7 + i * 3) * 0.08;
    line(c, [x, snowY - 1, x + sway, snowY + 18], "#3a2112", 2);
    ell(c, x + sway, snowY + 14, 2.5, 2.5, "#d49b4b");
    glow(c, x + sway, snowY + 30, 36, `rgba(255, 145, 45, ${flicker})`);

    c.save();
    c.translate(x + sway, snowY + 30);
    poly(c, [[-9, -9], [-7, -15], [7, -15], [9, -9], [7, 10], [-7, 10]], grad(c, -15, 10, "#ffaa44", "#d96b1e"), "#6e3512");
    rr(c, -9, -11, 18, 3, 1, "#5c3014");
    rr(c, -8, 9, 16, 3, 1, "#5c3014");
    line(c, [-4.5, -8, -4.5, 8], "rgba(255, 235, 180, 0.85)", 1.2);
    line(c, [4.5, -8, 4.5, 8], "rgba(255, 235, 180, 0.85)", 1.2);
    ell(c, 0, 0, 3.5, 6.5, "#fff8d6");
    c.restore();
  });
}

export function drawTapri(c, t, G) {
  if (G.tapri && G.kind) glow(c, -40, 400, 275, "rgba(255, 195, 75, 0.62)");

  // Back wooden wall with rich plank depth and warm ambient bounce
  rr(c, -165, 225, 250, 260, 6, grad(c, 225, 485, "#663822", "#3d1e11"));
  for (let x = -140; x < 85; x += 38) {
    line(c, [x, 232, x, 470], "#2b1309", 3);
    line(c, [x + 2, 232, x + 2, 470], "rgba(255, 190, 120, 0.12)", 1.5);
  }

  // Hanging copper saucepans & tea strainer on the back wall
  [[-15, 290, 11], [18, 302, 9]].forEach(([px, py, r]) => {
    line(c, [px, py - 24, px, py - r], "#2b150b", 2.5);
    ell(c, px, py, r, r, grad(c, py - r, py + r, "#e08d4f", "#8a441a"), "#47200a");
    ell(c, px - 2, py - 2, r * 0.65, r * 0.65, "rgba(255, 220, 180, 0.25)");
  });

  drawSnowRoof(c, TAPRI_ROOF, t);

  // Structural corner pillars with wood grain and iron brackets
  [-172, 80].forEach((x) => {
    rr(c, x, 205, 16, 440, 4, grad(c, 205, 645, "#966136", "#543016"), "#3b1f0e");
    line(c, [x + 4, 210, x + 4, 640], "rgba(255, 215, 165, 0.2)", 2);
    rr(c, x - 1, 246, 18, 6, 1, "#2a1e1a");
  });

  drawChaiWallah(c, t, G);

  if (G.up?.upg_copper_samovar) {
    rr(c, 40, 344, 30, 42, 9, grad(c,344,386,"#e29a55","#87421c"), "#f2c26c");
    ell(c, 55, 344, 15, 5, "#f1c77a"); rr(c, 51, 334, 8, 11, 3, "#b96c32", "#f2c26c");
    line(c, [38, 377, 72, 377], "#f3d38a", 2);
  }
  if (G.up?.upg_kulhad_warmer) {
    [-1, 1].forEach((k) => { rr(c, 98 + k * 8, 409, 12, 18, 3, grad(c,409,427,"#d78b5c","#80391f"), "#efc49d"); line(c,[100+k*8,413,107+k*8,413],"#f5c79e",1); });
    line(c,[94,431,124,431],"#bf8a59",3);
  }

  // Front counter base with recessed paneled woodwork
  rr(c, -178, 462, 272, 183, 6, grad(c, 462, 645, "#8f5830", "#4f2a14"), "#361b0c");
  [[-162, 482, 110, 138], [-36, 482, 114, 138]].forEach(([px, py, pw, ph]) => {
    rr(c, px, py, pw, ph, 4, "rgba(38, 18, 8, 0.35)", "rgba(215, 155, 95, 0.22)");
  });

  // Countertop slab with warm polished wood bevel & under-lip shadow
  rr(c, -178, 468, 272, 8, 2, "rgba(25, 10, 4, 0.55)");
  rr(c, -185, 448, 286, 22, 6, grad(c, 448, 470, "#dba770", "#9c6838"), "#573218");
  line(c, [-180, 451, 96, 451], "rgba(255, 240, 210, 0.45)", 2);

  // Glowing iron angeethi (brazier) with hot embers and grate bars
  glow(c, -138, 440, 62, "rgba(255, 115, 25, 0.88)");
  rr(c, -162, 426, 48, 24, 5, "#262123", "#141112");
  [-150, -138, -126].forEach((x, i) => {
    ell(c, x, 436, 5.5, 4.5, i % 2 ? "#ffe066" : "#ff6319");
    ell(c, x, 436, 2.5, 2, "#ffffff");
  });
  [-155, -144, -132, -121].forEach((gx) => line(c, [gx, 427, gx, 448], "#171415", 2));

  // Hammered brass chai patila (kettle) with boiling tea foam & rim glint
  ell(c, -138, 408, 27, 21, grad(c, 388, 428, "#ffe38f", "#9e6314"), "#663d08");
  ell(c, -145, 404, 8, 12, "rgba(255, 255, 230, 0.35)");
  ell(c, -138, 390, 21, 5.5, "#6b3e0d");
  ell(c, -138, 390, 17, 3.5, "#c98642");
  line(c, [-115, 405, -98, 394], "#d39a35", 6);
  line(c, [-114, 403, -99, 393], "#ffe699", 2);

  // Wispy, curling aromatic chai steam
  for (let i = 0; i < 8; i++) {
    const k = (t * 0.4 + i / 8) % 1;
    const sx = -138 + Math.sin(k * 8 + i) * 14;
    const sy = 385 - k * 82;
    ell(c, sx, sy, 4 + k * 10, 3 + k * 8, `rgba(255, 244, 228, ${0.38 * (1 - k)})`);
  }

  // Apothecary glass biscuit & rusk jars with glass highlights & tin lids
  [[-95, "#e6b35c"], [22, "#f1dca8"]].forEach(([x, col]) => {
    rr(c, x, 408, 32, 40, 8, "rgba(215, 238, 255, 0.38)", "#a8c7db");
    for (let i = 0; i < 6; i++) {
      const bx = x + 5 + (i % 2) * 12;
      const by = 416 + Math.floor(i / 2) * 10;
      rr(c, bx, by, 11, 8, 2, col, "#9c6b28");
    }
    line(c, [x + 5, 412, x + 5, 443], "rgba(255, 255, 255, 0.55)", 2);
    rr(c, x + 3, 401, 26, 8, 3, grad(c, 401, 409, "#e02446", "#99112a"), "#6b0a1c");
  });

  // Terracotta kulhad shelf & clay cups with rim shadows
  rr(c, -54, 540, 72, 7, 2, "#c99560", "#5e3618");
  c.save();
  c.translate(-99, 92);
  [[3, 440], [2, 422], [1, 404]].forEach(([n, y], r) => {
    for (let i = 0; i < n; i++) {
      const x = 66 + r * 7 + i * 14;
      poly(c, [[x - 8, y - 10], [x + 8, y - 10], [x + 5, y + 8], [x - 5, y + 8]], grad(c, y - 10, y + 8, "#d47246", "#9e4622"), "#6e2c12");
      ell(c, x, y - 10, 8, 2.5, "#6b2814");
      ell(c, x, y - 10, 6, 1.5, "#3d1408");
    }
  });
  c.restore();

  // Corrugated tin canopy with rivet seams & thick snow cap
  poly(c, [[-195, 225], [-165, 172], [85, 172], [112, 225]], grad(c, 172, 225, "#94a4b5", "#687787"), "#4a5663");
  for (let x = -160; x < 90; x += 22) {
    line(c, [x, 176, x - 8, 222], "#b8c6d4", 5);
    line(c, [x + 3, 176, x - 5, 222], "rgba(45, 55, 68, 0.35)", 2);
  }
  snowCap(c, -160, 80, 172, 15);

  // Hand-painted wooden signboard with gold filigree border & corner rivets
  rr(c, -115, 190, 220, 34, 6, grad(c, 190, 224, "#7a4422", "#4d2812"), "#f0c265");
  rr(c, -111, 194, 212, 26, 4, "rgba(0,0,0,0)", "rgba(240, 194, 101, 0.45)");
  [[-107, 198], [97, 198], [-107, 216], [97, 216]].forEach(([rx, ry]) => ell(c, rx, ry, 2, 2, "#ffd97d"));
  c.fillStyle = "#fff4d6";
  c.font = "bold 14px Georgia";
  c.textAlign = "center";
  c.fillText("✦ CHAI & SUKOON ✦", -5, 212);

  // Lush marigold toran garland with green mango-leaf accents
  for (let i = 0; i <= 18; i++) {
    const x = -188 + i * 16.4;
    const y = 236 + Math.abs(Math.sin((i * Math.PI) / 6)) * 14;
    if (i % 3 === 0) {
      poly(c, [[x - 4, y + 6], [x, y + 16], [x + 4, y + 6]], "#3b7a38");
    }
    ell(c, x, y, 8.5, 8.5, i % 2 ? "#ff9914" : "#ffc824");
    ell(c, x - 1.5, y - 1.5, 4, 4, i % 2 ? "#ffb84d" : "#ffe47a");
    ell(c, x, y, 2.5, 2.5, "#d96207");
  }

  // Swinging warm tungsten bulb on braided cord
  const sw = Math.sin(t * 1.4) * 4;
  line(c, [55, 250, 49, 280, 55 + sw, 312], "#1f130d", 2.5);
  rr(c, 51 + sw, 307, 8, 7, 2, "#b5853b");
  glow(c, 55 + sw, 322, 82, "rgba(255, 192, 72, 0.78)");
  ell(c, 55 + sw, 321, 9, 12, "#fff0b3");
  ell(c, 55 + sw, 322, 3.5, 5.5, "#ffffff");

  // Slate chalkboard menu with chalk dust & header rule
  rr(c, -174, 225, 103, 116, 5, "#1d3029", "#d4a359");
  rr(c, -170, 229, 95, 108, 3, "rgba(255, 255, 255, 0.03)", "rgba(212, 163, 89, 0.35)");
  c.textAlign = "center";
  c.fillStyle = "#fff3d6";
  c.font = "bold 10px Georgia";
  c.fillText("TAPRI MENU", -122.5, 243, 90);
  c.font = "9px Georgia";
  ["Masala Chai · 15", "Bun Maska · 15", "Gajar Halwa · 15", "Kesar Kahwa · 18", "Til-Gud Ladoo · 16"].forEach((m, i) => {
    c.fillText(m, -122.5, 260 + i * 15, 92);
    if (i < 4) line(c, [-160, 265 + i * 15, -85, 265 + i * 15], "rgba(255, 241, 208, 0.12)", 1);
  });
}

export function drawStallBack(c, candy, upgrades = {}) {
  // Ground contact shadow
  ell(c, 380, 645, 330, 30, "rgba(18, 22, 54, 0.36)");

  // Vintage wrought-iron streetlamp with warm snow-capped lantern head
  line(c, [712, 640, 712, 300], "#1b1d33", 11);
  line(c, [709, 635, 709, 305], "rgba(140, 160, 210, 0.25)", 2);
  rr(c, 702, 622, 20, 18, 4, "#1b1d33");
  rr(c, 692, 304, 40, 6, 2, "#1b1d33");

  glow(c, 712, 285, 145, "rgba(255, 188, 82, 0.65)");
  rr(c, 696, 262, 32, 44, 8, grad(c, 262, 306, "#fff0b8", "#f5b849"), "#1b1d33");
  line(c, [706, 263, 706, 305], "#1b1d33", 1.5);
  line(c, [718, 263, 718, 305], "#1b1d33", 1.5);
  poly(c, [[688, 264], [712, 240], [736, 264]], "#232640");
  poly(c, [[691, 261], [712, 241], [733, 261]], "#f4f8ff");
  ell(c, 712, 645, 95, 19, "rgba(255, 192, 92, 0.32)");

  // Stall interior back wall with vertical timber boarding & warm hearth bounce
  rr(c, 130, 185, 500, 330, 10, grad(c, 185, 515, "#542d1c", "#33180d"));
  for (let x = 150; x < 630; x += 45) {
    line(c, [x, 190, x, 505], "#291108", 3);
    line(c, [x + 2, 190, x + 2, 505], "rgba(255, 185, 115, 0.1)", 1.5);
  }
  glow(c, 380, 260, 290, "rgba(255, 178, 72, 0.58)");
  if (upgrades.upg_stone_hearth_oven) {
    rr(c, 483, 344, 108, 112, 12, grad(c,344,456,"#b95331","#612619"), "#e3a04e");
    rr(c, 501, 365, 72, 83, 34, grad(c,365,448,"#231820","#8d3f20"), "#f2c36e");
    glow(c, 537, 417, 40, "rgba(255,137,42,.5)"); ell(c, 537, 430, 18, 7, "#ffae43");
  }
  if (upgrades.upg_gold_star_shaker) {
    rr(c, 566, 280, 22, 42, 6, grad(c,280,322,"#f8d66b","#a66718"), "#fff0a8");
    ell(c, 577, 278, 12, 5, "#fff0a8");
    for (let i = 0; i < 3; i++) { const x = 572 + i * 6; line(c,[x,269,x+2,262],"#ffe58b",1.5); }
  }

  // Framed chalkboard menu inside the left half of the booth
  rr(c, 174, 226, 112, 150, 8, "#1b2e27", "#d4a359");
  rr(c, 178, 230, 104, 142, 6, "rgba(0,0,0,0)", "rgba(212, 163, 89, 0.4)");
  c.save();
  c.beginPath();
  c.rect(181, 233, 98, 136);
  c.clip();

c.textAlign = "center";
c.fillStyle = "#fff3d6";
c.font = "bold 13px Georgia";
c.fillText("Winter Bakery", 230, 256, 92);
line(c, [196, 263, 264, 263], "#d4a359", 1.2);
c.font = "10px Georgia";
["Cocoa · 15", "Waffle · 15", "Gingerbread · 15", "Chestnuts · 15", "Apple Cider · 15", "Mulled Plum · 17", "Fig Walnut Tart · 20"].forEach((item, i) => {
c.fillText(item, 230, 278 + i * 13, 92);
});
c.restore();
// Heavy front timber or candy-cane support pillars with 3D cylindrical shading
[128, 608].forEach((x) => {
rr(c, x, 170, 26, 470, 6, grad(c, 170, 640, "#995a36", "#5c3118"), "#452412");
if (candy) {
c.save();
c.beginPath();
c.rect(x, 170, 26, 470);
c.clip();
c.fillStyle = "#fffaf2";
c.fillRect(x, 170, 26, 470);
for (let y = 160; y < 660; y += 34) {
line(c, [x - 6, y + 24, x + 32, y], "#d61c3b", 13);
line(c, [x - 6, y + 18, x + 32, y - 6], "#ff4d6a", 2.5);
}
rr(c, x, 170, 5, 470, 0, "rgba(40, 20, 30, 0.14)");
rr(c, x + 20, 170, 6, 470, 0, "rgba(40, 20, 30, 0.22)");
c.restore();
} else {
line(c, [x + 5, 175, x + 5, 635], "rgba(255, 215, 165, 0.2)", 2);
}
});
}
export function drawCounter(c, t, G) {
  // Base cabinet with rich wood gradient and subtle ambient occlusion
  const wood = grad(c, 480, 640, "#a8643b", "#5c2d18");
  rr(c, 120, 500, 520, 140, 8, wood, "#3d1c0e");

  // Vertical tongue-and-groove planks with bevel highlights
  for (let x = 185; x < 620; x += 65) {
    line(c, [x, 508, x, 634], "#4a2211", 3);
    line(c, [x + 3, 508, x + 3, 634], "rgba(255, 205, 160, 0.16)", 1.5);
  }

  // Bottom plinth trim & brass corner brackets
  rr(c, 116, 624, 528, 16, 4, "#4a2211", "#2e1308");
  [124, 622].forEach((bx) => {
    rr(c, bx, 510, 14, 24, 3, "#d49b4b", "#6e4716");
    ell(c, bx + 7, 515, 2, 2, "#fff0c2");
    ell(c, bx + 7, 529, 2, 2, "#fff0c2");
  });

  // Countertop slab with warm woodgrain sheen and drop shadow underneath
  rr(c, 110, 506, 540, 10, 4, "rgba(25, 10, 4, 0.35)");
  const topWood = grad(c, 478, 510, "#dba067", "#9e6234");
  rr(c, 105, 478, 550, 32, 10, topWood, "#592c16");
  line(c, [115, 482, 645, 482], "rgba(255, 236, 205, 0.45)", 2);
  line(c, [112, 503, 648, 503], "#733c1e", 2);

  // Lush evergreen pine garland with winter berries & warm micro-twinkles
  for (let x = 130; x <= 630; x += 14) {
    const dip = Math.sin(((x - 130) / 500) * Math.PI * 4) ** 2 * 18;
    const gy = 520 + dip;
    // Deep pine shadow layer
    ell(c, x, gy + 3, 15, 11, "#13472e", 0.35);
    // Mid & bright pine needles
    ell(c, x - 3, gy, 13, 9, "#1e6b43", -0.35);
    ell(c, x + 3, gy - 1, 12, 8, "#2e8b57", 0.35);
    // Red holly berries every third cluster
    if (x % 42 === 4) {
      ell(c, x - 2, gy + 2, 3, 3, "#d92338");
      ell(c, x + 3, gy + 4, 2.8, 2.8, "#b81427");
      ell(c, x - 3, gy + 1, 1, 1, "#ff9aa6");
    }
    // Subtle warm fairy light glint woven in garland
    if (x % 56 === 18) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4 + x);
      glow(c, x, gy + 1, 14, `rgba(255, 210, 110, ${0.45 * pulse})`);
      ell(c, x, gy + 1, 2.5, 2.5, "#fff7d6");
    }
  }

  // Velvet bows with trailing ribbons
  [130, 380, 630].forEach((x) => {
    line(c, [x - 5, 524, x - 11, 546], "#a8142c", 4);
    line(c, [x + 5, 524, x + 11, 546], "#a8142c", 4);
    bow(c, x, 522);
  });

  // Left station: Cast-iron trivet burner & hammered copper pot
  rr(c, 184, 470, 62, 10, 4, "#2b2422", "#171211");
  const ember = 0.55 + 0.25 * Math.sin(t * 5);
  glow(c, 215, 474, 28, `rgba(255, 110, 30, ${ember})`);
  ell(c, 215, 452, 42, 32, grad(c, 420, 484, "#f5ae73", "#7d3819"));
  ell(c, 202, 446, 10, 16, "rgba(255, 235, 210, 0.28)", -0.3);
  ell(c, 215, 427, 35, 10, "#4a200e");
  ell(c, 215, 427, 29, 7, "#8f4a24");
  // Copper bail handle & brass hook
  line(c, [177, 440, 215, 385, 253, 440], "#8c4620", 5);
  line(c, [177, 440, 215, 385, 253, 440], "#e39659", 2.5);
  ell(c, 215, 385, 4, 4, "#ffd584");

  // Right station: Cast-iron waffle maker with golden waffle & handle
  rr(c, 536, 458, 88, 22, 8, "#362c29", "#1c1614");
  line(c, [622, 466, 646, 456], "#261e1c", 5);
  rr(c, 642, 450, 14, 8, 4, "#8c4a27");
  ell(c, 580, 456, 43, 13, "#d99b26");
  ell(c, 580, 450, 35, 9, "#f7cf6a");
  // Waffle grid texture
  for (let wx = -20; wx <= 20; wx += 10) {
    line(c, [580 + wx, 445, 580 + wx, 455], "#c7851c", 1.5);
  }

  // Rising aromatic steam wisps
  const cooking = G.cook > 0;
  for (let i = 0; i < 12; i++) {
    const k = (t * 0.45 + i / 12) % 1;
    const x = i < 7 ? 215 : cooking ? 380 : G.n > 1 ? 380 : 580;
    const sway = Math.sin(k * 7 + i) * (8 + k * 8);
    ell(
      c,
      x + sway,
      430 - k * 88,
      5 + k * 14,
      5 + k * 14,
      `rgba(255, 248, 238, ${0.26 * (1 - k)})`
    );
  }

  // Cooking heat glow & progress arc
  if (cooking) {
    glow(c, 380, 465, 86, "rgba(255, 150, 40, 0.82)");
    c.strokeStyle = "rgba(90, 45, 15, 0.45)";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(380, 440, 58, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = "#ffd666";
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.arc(380, 440, 58, -1.57, -1.57 + 6.283 * (1 - G.cook / G.cookMax));
    c.stroke();
  }

  // Serving wooden board with bevel & warm highlight
  rr(c, 300, 479, 160, 21, 9, "#633518");
  rr(c, 302, 475, 156, 22, 9, grad(c, 475, 497, "#ecc084", "#c48b4b"), "#7a4522");
  line(c, [314, 480, 446, 480], "rgba(255, 245, 220, 0.55)", 2);
  line(c, [314, 488, 446, 488], "#b57d3e", 2.5);

  // Plated food & freshness sparkles
  if (!(G.hold > 0) && !G.fly) {
    const a = G.spring > 0 ? Math.sin((0.7 - G.spring) * 22) * G.spring * 0.5 : 0;
    c.save();
    c.translate(380, 486);
    c.scale(1 + a, 1 - a);
    c.translate(-380, -486);
    drawFood(c, G.kind, G.n, 380, 486 - G.pop * 40, 1.25 + G.pop * 0.3);
    c.restore();

    if (G.n >= 3) {
      for (let i = 0; i < 7; i++) {
        const x = 380 + Math.cos(i * 0.9 + t) * 72;
        const y = 435 + Math.sin(i * 2.1 + t) * 40;
        const r = 3 + 4 * Math.abs(Math.sin(t * 4 + i));
        line(c, [x - r, y, x + r, y], "#fff3b8", 2);
        line(c, [x, y - r, x, y + r], "#fff3b8", 2);
        ell(c, x, y, 1.8, 1.8, "#ffffff");
      }
    }
  }
}

export function drawRoof(c, t) {
  // Pitched shingle roof with warm terracotta-cedar gradient
  const roofGrad = grad(c, 68, 200, "#944633", "#5c271b");
  poly(c, [[132, 200], [205, 80], [575, 80], [650, 200]], roofGrad);

  // Subtle horizontal shingle courses
  for (let row = 1; row <= 4; row++) {
    const ry = 80 + row * 24;
    const inset = (200 - ry) * 0.61;
    line(c, [132 + inset, ry, 650 - inset, ry], "rgba(45, 16, 10, 0.35)", 2);
  }

  // Timber fascia trim along roof slopes
  line(c, [132, 200, 205, 80, 575, 80, 650, 200], "#471e14", 4);

  // Cool blue snow shadow layer underneath for dimensional snow thickness
  poly(
    c,
    [[141, 180], [208, 72], [572, 72], [641, 180], [560, 145], [440, 165], [330, 137], [210, 163]],
    "#cdddf2"
  );
  // Crisp sunlit snow blanket
  poly(
    c,
    [[143, 175], [208, 68], [572, 68], [639, 175], [560, 140], [440, 160], [330, 132], [210, 158]],
    "#f7fbff"
  );
  snowCap(c, 195, 565, 76, 24);

  // Scalloped awning valance with shading, gold piping & snow trim
  for (let x = 92; x < 690; x += 42) {
    const isRed = (x / 42) % 2 < 1;
    // Soft shadow behind each scallop
    ell(c, x, 203, 23, 18, "rgba(35, 12, 8, 0.3)");
    ell(c, x, 200, 23, 18, isRed ? "#c3193a" : "#fff2df");
    // Fabric highlight & subtle gold hem
    ell(c, x - 4, 196, 10, 7, isRed ? "rgba(255, 130, 150, 0.25)" : "rgba(255, 255, 255, 0.6)");
    ell(c, x, 214, 6, 2, "#e0ae58");
  }
  snowCap(c, 85, 675, 191, 14);

  // Festoon light wire
  c.beginPath();
  c.moveTo(95, 222);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(168 + i * 142, 268, 237 + i * 142, 222);
  }
  c.strokeStyle = "#2b1d18";
  c.lineWidth = 3;
  c.stroke();

  // Warm Edison bulbs with brass sockets, halos & filaments
  for (let i = 0; i < 16; i++) {
    const x = 112 + i * 36;
    const y = 228 + Math.sin((((x - 95) % 142) / 142) * Math.PI) * 21;
    const flicker = Math.sin(t * 3 + i) * 5;

    // Brass socket cap
    rr(c, x - 3, y - 2, 6, 5, 1.5, "#b88235", "#4a3010");
    // Outer warm halo
    glow(c, x, y + 8, 44 + flicker, "rgba(255, 185, 75, 0.58)");
    // Amber glass bulb & bright hot core
    ell(c, x, y + 8, 5.2, 8.2, "#ffdf91");
    ell(c, x, y + 8, 2.5, 4.5, "#ffffff");
  }

  // Corner festive bows with ribbon tails
  [141, 621].forEach((bx) => {
    line(c, [bx - 4, 230, bx - 10, 250], "#a8142c", 3.5);
    line(c, [bx + 4, 230, bx + 10, 250], "#a8142c", 3.5);
    bow(c, bx, 228);
  });
}

// Outlined shapes for the shop toys.
function toyShape(c, fill, stroke, trace) {
  c.save();
  c.beginPath();
  trace();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.lineJoin = "round";
    c.stroke();
  }
  c.restore();
}

const toyOval = (c, x, y, rx, ry, fill, stroke) =>
  toyShape(c, fill, stroke, () => c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));

// One source for toy positions: drawing and tapping both read this.
export const TOY_SPOTS = {
  toy_chai_samovar: { x: -307, y: 590, r: 44 },   // small table between the fort shelter and the tapri
  toy_wind_chimes: { x: -305, y: 385, r: 46 },    // bracket on the tapri's left post
  toy_snow_cannon: { x: 805, y: 625, r: 52 },     // open snow to the right of the snowman
  toy_sky_lanterns: { x: 905, y: 640, r: 48 },    // on the ground beside the cannon
};

export function drawVillageToys(c, t, equipped, effects = {}, ready = {}, now = t) {
  if (!equipped?.length) return;
  const has = (id) => equipped.includes(id);

  // 1. Hand-hammered brass samovar with ember firebox, teapot, and cutting-chai glass
  if (has("toy_chai_samovar")) {
    const { x, y } = TOY_SPOTS.toy_chai_samovar;
    const active = (effects.toy_chai_samovar || 0) > 0;
    const edge = "#5a3014";
    const brass = grad(c, y - 22, y + 14, "#ffe7a3", "#9c591e");
    const brassBright = grad(c, y - 24, y + 10, "#fff5cc", "#d48d3b");

    // Ground shadow & turned wooden side-table
    ell(c, x + 5, 655, 38, 7, "rgba(25,20,35,.32)");
    [-21, 31].forEach((d) => {
      line(c, [x + d, y + 23, x + d + (d < 0 ? -3 : 3), 653], "#5c3419", 6.5);
      line(c, [x + d - 1, y + 24, x + d + (d < 0 ? -4 : 2), 652], "#8c5630", 2);
    });
    // Cross stretcher bar & tabletop with beveled edge
    line(c, [x - 22, 639, x + 32, 639], "#6a3f22", 4);
    rr(c, x - 30, y + 18, 72, 9, 3.5, "#c99560", "#5c3419");
    line(c, [x - 27, y + 20, x + 39, y + 20], "#ebd0a4", 1.5);

    // Warm hearth aura
    glow(c, x, y - 6, active ? 58 : 36, active ? "rgba(255,195,80,.72)" : "rgba(255,170,55,.32)");

    // Ornate S-scroll side handles with wooden grips
    [-1, 1].forEach((k) => {
      c.save();
      c.strokeStyle = "#b87a28";
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(x + k * 14, y - 14);
      c.bezierCurveTo(x + k * 28, y - 15, x + k * 28, y + 5, x + k * 15, y + 5);
      c.stroke();
      // Turned dark-wood grip bead on handle
      toyOval(c, x + k * 24, y - 5, 2.5, 4.5, "#4a2511", "#2b1408");
      c.restore();
    });

    // Flared pedestal base & glowing charcoal firebox vent
    toyShape(c, brass, edge, () => {
      c.moveTo(x - 10, y + 11);
      c.lineTo(x + 10, y + 11);
      c.lineTo(x + 15, y + 18);
      c.lineTo(x - 15, y + 18);
      c.closePath();
    });
    // Glowing coal slits inside base
    [-5, 0, 5].forEach((dx) => {
      const flicker = 0.7 + Math.sin(t * 10 + dx) * 0.3;
      line(c, [x + dx, y + 13, x + dx, y + 16.5], `rgba(255, ${Math.floor(140 * flicker)}, 30, .95)`, 2);
    });

    // Main urn body (amphora silhouette)
    toyShape(c, brass, edge, () => {
      c.moveTo(x - 14, y - 20);
      c.bezierCurveTo(x - 24, y - 7, x - 19, y + 8, x - 9, y + 12);
      c.lineTo(x + 9, y + 12);
      c.bezierCurveTo(x + 19, y + 8, x + 24, y - 7, x + 14, y - 20);
      c.closePath();
    });

    // Decorative embossed waist bands & specular reflection
    line(c, [x - 18.5, y - 7, x + 18.5, y - 7], "#8b4f20", 2.2);
    line(c, [x - 18, y - 5.5, x + 18, y - 5.5], "#ffeaa8", 1);
    c.save();
    c.strokeStyle = "rgba(255,252,230,.8)";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x - 11, y - 16);
    c.quadraticCurveTo(x - 15, y - 7, x - 12, y + 2);
    c.stroke();
    c.restore();

    // Crowned brass drip-tray & chimney collar
    toyOval(c, x, y - 20, 16.5, 4.5, brassBright, edge);
    toyOval(c, x, y - 22, 11, 3, "#d99b43", edge);

    // Ceramic Kashmiri/Pahadi teapot perched on top
    toyOval(c, x, y - 29, 9.5, 7.2, grad(c, y - 35, y - 22, "#f06565", "#9e2433"), "#691622");
    line(c, [x - 8, y - 29, x + 8, y - 29], "#ffd97d", 1.3); // gold rim stripe
    // Curved teapot spout & handle
    c.save();
    c.strokeStyle = "#c93b4b";
    c.lineWidth = 2.8;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x + 8, y - 29);
    c.quadraticCurveTo(x + 14, y - 29, x + 16, y - 34);
    c.stroke();
    c.beginPath();
    c.arc(x - 9.5, y - 29, 3.5, Math.PI * 0.5, Math.PI * 1.5);
    c.stroke();
    c.restore();
    // Teapot lid finial
    toyOval(c, x, y - 37, 3.2, 2.8, "#ffe28a", edge);

    // Brass spigot tap with T-valve & amber chai droplet
    line(c, [x, y + 1, x + 11, y + 4], "#7a4218", 4);
    line(c, [x + 9, y - 2, x + 9, y + 2], "#ffe28a", 2.5);
    ell(c, x + 11, y + 4.5, 2.5, 2.5, "#fff0bd");
    if (active) {
      const dropY = y + 7 + ((t * 18) % 9);
      ell(c, x + 11, dropY, 1.8, 2.6, "#d97a2b");
    }

    // Ribbed cutting-chai glass on coaster beside the samovar
    ell(c, x + 30, y + 18, 8.5, 2.2, "#7a4522"); // wooden coaster
    rr(c, x + 24, y + 3, 12, 15, 3, "rgba(225,242,255,.5)", "#89a5ba");
    rr(c, x + 25.5, y + 8, 9, 9, 2, grad(c, y + 8, y + 17, "#d9823b", "#8f4518"));
    line(c, [x + 25.5, y + 8, x + 34.5, y + 8], "#fff4d9", 1.8); // creamy chai froth
    line(c, [x + 26.5, y + 5, x + 26.5, y + 16], "rgba(255,255,255,.65)", 1.2); // glass glint

    // Rising aromatic steam curls
    const steamCount = active ? 6 : 4;
    for (let i = 0; i < steamCount; i++) {
      const k = (t * 0.55 + i / steamCount) % 1;
      const sx = x + Math.sin(t * 2.2 + i * 1.9) * (5 + k * 4);
      const sy = y - 41 - k * 30;
      ell(c, sx, sy, 2.5 + k * 4.5, 3 + k * 5.5, `rgba(255,246,228,${(active ? 0.65 : 0.34) * (1 - k)})`);
    }
  }

  // 2. Pagoda canopy wind chimes with bamboo/glass tubes & moon clapper
  if (has("toy_wind_chimes")) {
    const { x, y } = TOY_SPOTS.toy_wind_chimes;
    const active = (effects.toy_wind_chimes || 0) > 0;
    const sway = Math.sin(t * 2.4) * (active ? 9 : 3);

    // Wrought-iron bracket arm & diagonal scroll brace
    line(c, [-262, y - 30, x - 4, y - 30], "#4a2c18", 5.5);
    line(c, [-262, y - 31, x - 5, y - 31], "#8a5a36", 1.5);
    c.save();
    c.strokeStyle = "#4a2c18";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-262, y - 8);
    c.quadraticCurveTo(-280, y - 12, x + 16, y - 30);
    c.stroke();
    c.restore();
    // Bracket end-cap & hanging ring
    ell(c, x - 4, y - 30, 3.5, 3.5, "#f2c14e");
    line(c, [x, y - 30, x, y - 19], "#d7aa5e", 2);

    if (active) glow(c, x, y + 22, 54, "rgba(255,235,160,.45)");

    // Carved pagoda wooden cap with brass finial & snow dusting
    toyShape(c, grad(c, y - 23, y - 8, "#d48e50", "#6e3b1e"), "#472512", () => {
      c.moveTo(x - 25, y - 8);
      c.quadraticCurveTo(x - 10, y - 14, x, y - 24);
      c.quadraticCurveTo(x + 10, y - 14, x + 25, y - 8);
      c.closePath();
    });
    // Thin snow cap along the top curve
    c.save();
    c.strokeStyle = "#f4f8ff";
    c.lineWidth = 2.5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x - 18, y - 12);
    c.quadraticCurveTo(x, y - 25, x + 18, y - 12);
    c.stroke();
    c.restore();
    line(c, [x - 25, y - 8, x + 25, y - 8], "#f2c14e", 2.8);
    ell(c, x, y - 25, 3, 3, "#ffe48f");

    // 5 graduated bamboo & frosted-teal chime tubes with diagonal cut bottoms
    [30, 41, 48, 37, 29].forEach((len, i) => {
      const px = x - 18 + i * 9;
      const s = Math.sin(t * 2.4 + i * 0.72) * (active ? 7.5 : 2.5);
      const isBamboo = i % 2 === 1;
      const tubeCol = isBamboo ? "#e8c774" : "#9ed2de";
      const darkRim = isBamboo ? "#9c7428" : "#4c8291";

      // Suspension cord & knot bead
      line(c, [px, y - 7, px + s * 0.35, y + 2], "#f6e3b4", 1.1);
      ell(c, px + s * 0.35, y + 2, 1.6, 1.6, "#f2c14e");

      // Chime cylinder
      line(c, [px + s * 0.35, y + 2, px + s, y + len - 4], darkRim, 5.6);
      line(c, [px + s * 0.35, y + 2, px + s, y + len - 4], tubeCol, 4.2);
      // Bamboo node ring
      if (isBamboo) {
        const mx = px + s * 0.68, my = y + len * 0.5;
        line(c, [mx - 2.5, my, mx + 2.5, my], "#b88a35", 1.5);
      }
      // Specular edge highlight
      line(c, [px + s * 0.35 - 1, y + 4, px + s - 1, y + len - 7], "rgba(255,255,255,.72)", 1.2);
    });

    // Center striker string, wooden clapper disc, & crescent moon wind-catcher
    line(c, [x, y - 8, x + sway * 0.5, y + 24], "#f6e3b4", 1.1);
    toyOval(c, x + sway * 0.5, y + 24, 5, 2, "#c9854a", "#5a3014"); // wooden striker
    line(c, [x + sway * 0.5, y + 24, x + sway, y + 53], "#f6e3b4", 1.1);

    // Crescent moon charm + hanging tassel
    toyShape(c, grad(c, y + 52, y + 70, "#fff2b8", "#e5a93b"), "#9c6819", () => {
      c.arc(x + sway, y + 61, 9.5, 0.55, 5.25);
      c.quadraticCurveTo(x + sway - 3.5, y + 61, x + sway + 7.8, y + 66.5);
    });
    line(c, [x + sway + 1, y + 70, x + sway + sway * 0.25, y + 78], "#d9455f", 2);

    // Floating musical chime sparkles
    const notes = active ? 6 : 2;
    for (let i = 0; i < notes; i++) {
      const k = (t * 0.85 + i * 0.23) % 1;
      const sx = x - 30 + ((i * 19) % 62) + Math.sin(t * 3 + i) * 4;
      const sy = y + 34 - k * 42;
      const r = 4.2 * Math.sin(k * Math.PI);
      line(c, [sx - r, sy, sx + r, sy], "#fff7cc", 1.6);
      line(c, [sx, sy - r, sx, sy + r], "#fff7cc", 1.6);
    }
  }

  // 3. Peppermint-striped snow cannon on spoked timber wheels with snowball stack
  if (has("toy_snow_cannon")) {
    const { x, y } = TOY_SPOTS.toy_snow_cannon;
    const active = (effects.toy_snow_cannon || 0) > 0;
    const recoil = active ? Math.abs(Math.sin(t * 18)) * 4 : 0;

    // Ground snow shadow
    ell(c, x + 2, y + 23, 48, 8.5, "rgba(25,22,38,.32)");

    // Stepped wooden gun-carriage cheeks behind wheel
    toyShape(c, "#6b3e21", "#3d2110", () => {
      c.moveTo(x - 24, y + 14);
      c.lineTo(x + 12, y + 14);
      c.lineTo(x + 6, y + 2);
c.lineTo(x - 16, y + 2);
c.closePath();
});
// Articulated cannon barrel (recoils slightly when firing)
c.save();
c.translate(x - recoil * 0.9, y - 2 + recoil * 0.3);
c.rotate(-0.3);
// Breech knob & rear cascabel ring
toyOval(c, -29, 0, 4.5, 4.5, "#f2c14e", "#7d5114");
toyOval(c, -23, 0, 8.5, 12.5, "#386b8a", "#223e52");
// Tapered frosted-steel barrel
toyShape(c, grad(c, -14, 14, "#cbeaf7", "#487e9e"), "#223e52", () => {
c.moveTo(-23, -12.5);
c.lineTo(28, -10.5);
c.lineTo(28, 10.5);
c.lineTo(-23, 12.5);
c.closePath();
});
// Candy-cane red & white stripes + brass reinforcement bands
[-13, 3].forEach((bx) => {
rr(c, bx, -12, 8.5, 24, 2, "#d93d59", "#7d1d30");
line(c, [bx + 2, -10, bx + 2, 10], "rgba(255,255,255,.35)", 1.5);
});
line(c, [-3, -11.5, -3, 11.5], "#f2c14e", 2.5); // trunnion brass band
// Flared brass muzzle crown & dark bore
rr(c, 26, -14.5, 9.5, 29, 4.5, grad(c, -14, 14, "#ffe082", "#b87c24"), "#7d5114");
toyOval(c, 35.5, 0, 4.2, 10.5, "#192c3b", "#f2c14e");
// Top barrel specular sheen & fuse spark
line(c, [-19, -7.5, 23, -6.5], "rgba(255,255,255,.68)", 2.5);
c.strokeStyle = "#d9c39e";
c.lineWidth = 1.8;
c.beginPath();
c.moveTo(-16, -12);
c.quadraticCurveTo(-19, -18, -14, -20);
c.stroke();
if (active) {
glow(c, -14, -20, 14, "rgba(255,210,80,.9)");
ell(c, -14, -20, 3, 3, "#fff7cc");
}
c.restore();
// Spoked wooden carriage wheel with iron rim & brass hub
const wx = x - 8, wy = y + 11;
toyOval(c, wx, wy, 13.5, 13.5, "#5e361c", "#2e180a");
toyOval(c, wx, wy, 10.5, 10.5, "#c98d52", "#4a2a15");
toyOval(c, wx, wy, 7.5, 7.5, "rgba(40,25,20,.25)", "#6a3f22");
for (let i = 0; i < 4; i++) {
const a = (i * Math.PI) / 4 - recoil * 0.08;
line(c, [wx - Math.cos(a) * 10, wy - Math.sin(a) * 10, wx + Math.cos(a) * 10, wy + Math.sin(a) * 10], "#6a3f22", 2.2);
}
toyOval(c, wx, wy, 3.8, 3.8, "#f2c14e", "#5c3419");
// Stacked pyramid of shaded snowballs beside the wheel
[,
,
,
,
,
,
].forEach(([dx, dy]) => {
toyOval(c, x + dx, y + dy, 6.2, 5.8, grad(c, y + dy - 5, y + dy + 5, "#ffffff", "#cfe4f5"), "#86acc7");
ell(c, x + dx - 2, y + dy - 2, 2, 1.4, "#ffffff");
});
// High-velocity snowburst plume & sparkling ice crystals when active
if (active) {
glow(c, x + 36, y - 14, 34, "rgba(220,245,255,.75)");
for (let i = 0; i < 16; i++) {
const k = (t * 1.7 + i / 16) % 1;
const spread = ((i % 5) - 2) * 12;
const px = x + 34 + k * 82;
const py = y - 14 - k * 34 + k * k * 38 + spread * k;
const r = (i % 3 === 0 ? 3.5 : 2) + k * 2.5;
ell(c, px, py, r, r, `rgba(245,252,255,${1 - k})`);
}
}
}
// 4. Cross-woven wicker basket of glowing silk-paper sky lanterns
if (has("toy_sky_lanterns")) {
const { x, y } = TOY_SPOTS.toy_sky_lanterns;
const active = (effects.toy_sky_lanterns || 0) > 0;
// Ground shadow
ell(c, x, y + 6.5, 38, 7.5, "rgba(25,22,38,.3)");
// 3 floating/tethered paper lanterns with internal candle glow & ribbed panels
for (let i = 0; i < 3; i++) {
const lift = active ? i * 11 + (1 - Math.min(1, effects.toy_sky_lanterns / 1.5)) * 48 : 0;
const lx = x - 18 + i * 18 + Math.sin(t * 1.7 + i * 2.1) * (active ? 6 : 1.6);
const ly = y - 34 - (i === 1 ? 8 : 0) - lift + Math.sin(t * 2.1 + i) * 2.2;
const palette = [
["#ff9e44", "#d95b1e"],
["#ff6b81", "#c9324b"],
["#ffd154", "#d98a1e"],
][i];
// Delicate hemp tether string when anchored in basket
if (!active) {
c.save();
c.strokeStyle = "#e8cfa0";
c.lineWidth = 1.1;
c.beginPath();
c.moveTo(lx, ly + 10);
c.quadraticCurveTo(lx + (i - 1) * 3, (ly + y - 16) * 0.5, x - 12 + i * 12, y - 17);
c.stroke();
c.restore();
}
// Warm radial lantern aura
glow(c, lx, ly, active ? 30 : 23, "rgba(255,175,65,.62)");
// Translucent silk-paper lantern body
toyShape(c, grad(c, ly - 13, ly + 10, palette[0], palette[1]), "#7a3518", () => {
c.moveTo(lx - 6.5, ly + 10);
c.bezierCurveTo(lx - 15, ly - 4, lx - 9, ly - 14, lx, ly - 14);
c.bezierCurveTo(lx + 9, ly - 14, lx + 15, ly - 4, lx + 6.5, ly + 10);
c.closePath();
});
// Vertical bamboo rib lines & top crown ring
c.save();
c.strokeStyle = "rgba(120,45,15,.35)";
c.lineWidth = 1;
c.beginPath();
c.moveTo(lx - 3, ly - 13.5);
c.quadraticCurveTo(lx - 6.5, ly - 2, lx - 3, ly + 10);
c.moveTo(lx + 3, ly - 13.5);
c.quadraticCurveTo(lx + 6.5, ly - 2, lx + 3, ly + 10);
c.stroke();
c.restore();
line(c, [lx - 4, ly - 14, lx + 4, ly - 14], "#6b3a1e", 2);
// Inner luminous candle core & bamboo burner frame
ell(c, lx, ly + 2, 4.5, 7.5, "rgba(255,245,185,.92)");
line(c, [lx - 7.5, ly + 10, lx + 7.5, ly + 10], "#5e3117", 2.6);
ell(c, lx, ly + 9.5, 2.2, 3.2, "#fff9cf");
// Drifting ember sparks beneath ascending lanterns
if (active) {
const sparkY = ly + 15 + ((t * 22 + i * 7) % 14);
ell(c, lx + Math.sin(t * 6 + i) * 3, sparkY, 1.5, 1.5, "#ffd970");
}
}
// Woven wicker basket body with side rope handles
[-27, 27].forEach((hx) => {
c.save();
c.strokeStyle = "#8a5428";
c.lineWidth = 3;
c.beginPath();
c.arc(x + hx, y - 14, 5, 0, Math.PI * 2);
c.stroke();
c.restore();
});
toyShape(c, grad(c, y - 18, y + 5, "#cf9150", "#73421e"), "#472512", () => {
c.moveTo(x - 28, y - 17);
c.lineTo(x + 28, y - 17);
c.lineTo(x + 22, y + 5);
c.lineTo(x - 22, y + 5);
c.closePath();
});
// Vertical ribs & horizontal basket weave texture
for (let i = -2; i <= 2; i++) {
line(c, [x + i * 10, y - 15, x + i * 8.5, y + 3.5], "#7a4720", 2.2);
}
[-11, -5, 1].forEach((dy, row) => {
line(c, [x - 25 + row, y + dy, x + 25 - row, y + dy], "#e6b473", 1.6);
});
// Braided top wicker rim with highlight
rr(c, x - 31, y - 21.5, 62, 7.5, 3.8, "#dba362", "#522e14");
line(c, [x - 28, y - 19.5, x + 28, y - 19.5], "#f5cfa0", 1.3);
}
}
