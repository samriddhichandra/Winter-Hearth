import { ell, rr, poly, line, glow, grad, snowCap } from "./canvasPrimitives.js";

// Stable pseudo-random so the cached static layer looks the same on every redraw.
const seed = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const wrap = (v, span) => ((v % span) + span) % span;

// One palette for the whole scene: blue hour, opal light, champagne brass.
const PAL = {
  pearl: "#f7f3ff", frost: "#e6edff", brass: "#e8cd96", brassDeep: "#8c6f4b",
  ink: "#121735", amber: "255,196,128", opal: "150,245,220", iris: "175,165,255", rose: "255,180,215",
};
const SERIF = "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif";

// Soft elliptical light, used for clouds, mist and reflections.
function haze(ctx, x, y, r, squash, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, squash); glow(ctx, 0, 0, r, color); ctx.restore();
}

// Four-point diamond sparkle.
function sparkle(ctx, x, y, r, color) {
  const k = r * 0.14;
  const d = r * 0.36;

  // Soft optical bloom behind the star core
  glow(ctx, x, y, r * 2.4, "rgba(235, 242, 255, 0.22)");

  // Delicate 45-degree diagonal cross-rays for celestial refraction
  poly(
    ctx,
    [
      [x - d, y - d],
      [x, y - k * 0.7],
      [x + d, y - d],
      [x + k * 0.7, y],
      [x + d, y + d],
      [x, y + k * 0.7],
      [x - d, y + d],
      [x - k * 0.7, y],
    ],
    "rgba(255, 250, 240, 0.45)"
  );

  // Needle-sharp primary 4-point starburst
  poly(
    ctx,
    [
      [x, y - r],
      [x + k, y - k],
      [x + r, y],
      [x + k, y + k],
      [x, y + r],
      [x - k, y + k],
      [x - r, y],
      [x - k, y - k],
    ],
    color
  );

  // Incandescent pinpoint core
  ell(ctx, x, y, Math.max(0.8, r * 0.16), Math.max(0.8, r * 0.16), "#ffffff");
}

function drawSky(ctx, left, right, top) {
  const width = right - left;

  // 1. Multi-stop twilight-to-zenith atmospheric gradient
  const sky = ctx.createLinearGradient(0, top, 0, 720);
  [
    [0.0, "#040617"],
    [0.18, "#0b1033"],
    [0.36, "#1b2159"],
    [0.54, "#3b3e82"],
    [0.70, "#7669a8"],
    [0.84, "#c78fb8"],
    [0.94, "#f4b9b8"],
    [1.0, "#ffe0c8"],
  ].forEach(([at, c]) => sky.addColorStop(at, c));

  ctx.fillStyle = sky;
  ctx.fillRect(left, top, width, 760 - top);

  // 2. Warm horizon afterglow & subtle vertical atmospheric vignette
  const horizonGlow = ctx.createRadialGradient(
    left + width * 0.52,
    660,
    20,
    left + width * 0.52,
    660,
    Math.max(420, width * 0.65)
  );
  horizonGlow.addColorStop(0, "rgba(255, 214, 178, 0.34)");
  horizonGlow.addColorStop(0.45, "rgba(218, 152, 186, 0.14)");
  horizonGlow.addColorStop(1, "rgba(20, 24, 64, 0)");
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(left, top, width, 760 - top);

  // 3. Layered Milky Way rift (broad outer nebula + warm inner dust core)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 22; i++) {
    const k = i / 21;
    const mx = left + k * width;
    const my = 265 - k * 235 + (seed(i) - 0.5) * 46;
    const rad = 115 + seed(i + 30) * 85;
    haze(ctx, mx, my, rad, 0.36, "rgba(148, 156, 245, 0.055)");
    if (i % 2 === 0) {
      haze(ctx, mx + 18, my - 10, rad * 0.55, 0.28, "rgba(235, 195, 225, 0.045)");
    }
  }
  ctx.restore();

  // 4. Silk-curtain aurora borealis with luminous bottom edges and pleated folds
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const ribbons = [
    { base: 72, rgb: PAL.opal, phase: 0.0, alpha: 0.15, amp: 36, height: 135 },
    { base: 118, rgb: PAL.iris, phase: 2.1, alpha: 0.13, amp: 42, height: 125 },
    { base: 56, rgb: PAL.rose, phase: 4.2, alpha: 0.085, amp: 28, height: 105 },
  ];

  ribbons.forEach(({ base, rgb, phase, alpha, amp, height }) => {
    for (let x = left; x < right; x += 3) {
      // Compound harmonic wave for organic drapery motion
      const wave =
        Math.sin(x * 0.0045 + phase) * amp +
        Math.sin(x * 0.012 + phase * 1.4) * 14 +
        Math.cos(x * 0.023 - phase) * 5;
      const y = base + wave;
      const h = height + Math.sin(x * 0.008 + phase * 2.1) * 42;

      // Vertical silk pleats modulated by phase-shifted ripples
      const pleat =
        0.52 +
        0.48 *
          Math.pow(
            0.5 + 0.5 * Math.sin(x * 0.052 + Math.sin(x * 0.011 + phase) * 3.4 + phase),
            1.4
          );

      const a = alpha * pleat;
      const veil = ctx.createLinearGradient(0, y - 28, 0, y + h);
      veil.addColorStop(0.0, `rgba(${rgb}, 0)`);
      veil.addColorStop(0.28, `rgba(${rgb}, ${(a * 0.45).toFixed(4)})`);
      veil.addColorStop(0.72, `rgba(${rgb}, ${a.toFixed(4)})`); // Brighter lower curtain edge
      veil.addColorStop(0.9, `rgba(${rgb}, ${(a * 0.3).toFixed(4)})`);
      veil.addColorStop(1.0, `rgba(${rgb}, 0)`);

      ctx.fillStyle = veil;
      ctx.fillRect(x, y - 28, 3.5, h + 28);
    }
  });
  ctx.restore();

  // 5. Three-tier celestial starfield (dust, colored mid-stars, and hero beacons)
  const starTints = [
    "238, 242, 255", // Cool starlight
    "255, 244, 224", // Warm gold
    "214, 228, 255", // Ice blue
    "255, 224, 238", // Pale rose
  ];

  for (let i = 0; i < 230; i++) {
    const sx = left + seed(i) * width;
    // Concentrate stars higher in the zenith and fade naturally toward horizon haze
    const depth = Math.pow(seed(i + 200), 1.65);
    const sy = top + depth * (375 - top);
    const horizonFade = 1 - Math.min(1, Math.max(0, (sy - 260) / 120));
    const tint = starTints[i % starTints.length];

    if (i % 29 === 0 && horizonFade > 0.35) {
      // Hero beacon stars with multi-ray refraction
      const starR = 5.5 + seed(i + 50) * 3.5;
      glow(ctx, sx, sy, starR * 2.8, `rgba(${tint}, ${(0.32 * horizonFade).toFixed(3)})`);
      sparkle(ctx, sx, sy, starR, PAL.pearl);
    } else if (i % 7 === 0) {
      // Mid-tier luminous stars with soft halos
      const r = 0.9 + seed(i + 400) * 0.7;
      const alpha = (0.45 + seed(i + 600) * 0.45) * horizonFade;
      glow(ctx, sx, sy, r * 5.5, `rgba(${tint}, ${(alpha * 0.25).toFixed(3)})`);
      ell(ctx, sx, sy, r, r, `rgba(${tint}, ${alpha.toFixed(3)})`);
    } else {
      // Fine background cosmic dust
      const r = 0.35 + seed(i + 400) * 0.55;
      const alpha = (0.2 + seed(i + 600) * 0.5) * horizonFade;
      ell(ctx, sx, sy, r, r, `rgba(${tint}, ${alpha.toFixed(3)})`);
    }
  }
}


function drawMoon(ctx, x, y) {
  // 1. Multi-layered atmospheric winter sky bloom
  glow(ctx, x, y, 320, "rgba(150, 165, 255, 0.16)");
  glow(ctx, x, y, 185, "rgba(195, 210, 255, 0.24)");
  glow(ctx, x, y, 95, "rgba(245, 244, 255, 0.48)");

  // 2. Ice-crystal lunar halo (22° ring), inner corona & paraselenae ("moon dogs")
  ctx.save();
  // Outer faint ice-crystal ring
  ctx.strokeStyle = "rgba(220, 228, 255, 0.11)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(x, y, 112, 0, Math.PI * 2);
  ctx.stroke();

  // Primary 22° prismatic ice-crystal halo with subtle warm-violet double rim
  ctx.strokeStyle = "rgba(235, 238, 255, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 226, 210, 0.12)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(x, y, 76.5, 0, Math.PI * 2);
  ctx.stroke();

  // Delicate dashed inner frost ring
  ctx.setLineDash([2, 6]);
  ctx.strokeStyle = "rgba(255, 252, 240, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Left & right paraselenae ("moon dogs") where ice crystals refract light on the 74px ring
  [-74, 74].forEach((dx) => {
    glow(ctx, x + dx, y, 18, "rgba(240, 244, 255, 0.28)");
    sparkle(ctx, x + dx, y, 5.5, "rgba(255, 252, 245, 0.85)");
  });

  // 3. Soft pearlescent corona hugging the lunar limb
  ell(ctx, x, y, 44.5, 44.5, "rgba(255, 252, 242, 0.16)");

  // 4. Main lunar disc clipped cleanly for internal geography & terminator shading
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 41, 0, Math.PI * 2);
  ctx.clip();

  // Base warm ivory-to-lavender pearl gradient
  ell(ctx, x, y, 41, 41, grad(ctx, y - 41, y + 41, "#fffef7", "#d5cef4"));

  // Subtle upper-left sunlit radiance & lower-right twilight limb falloff
  glow(ctx, x - 14, y - 15, 42, "rgba(255, 255, 250, 0.45)");
  ell(ctx, x + 12, y + 14, 38, 38, "rgba(130, 125, 195, 0.14)");

  // Sculpted lunar maria (seas) with soft feathered edges & subtle sunlit crater rims
  const maria = [
    [-13, -10, 10.5, 9, -0.35],
    [-4, -18, 6.5, 5, 0.2],
    [11, 12, 7.5, 6.2, 0.4],
    [-10, 16, 5.5, 4.5, -0.2],
    [15, -11, 4.5, 3.8, 0.15],
    [2, 2, 6, 4.8, -0.4]
  ];

  maria.forEach(([dx, dy, rx, ry, rot]) => {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(rot);
    // Faint sunlit inner bevel on the lower-right rim of each basin
    ell(ctx, 0.8, 0.8, rx, ry, "rgba(255, 253, 245, 0.25)");
    // Soft lavender-slate basin fill
    ell(ctx, 0, 0, rx, ry, "rgba(154, 148, 212, 0.20)");
    ell(ctx, -0.6, -0.6, rx * 0.65, ry * 0.65, "rgba(138, 132, 198, 0.12)");
    ctx.restore();
  });

  // Tycho-style bright impact point & delicate radial ray streaks near the south pole
  const tychoX = x + 6;
  const tychoY = y + 23;
  ell(ctx, tychoX, tychoY, 2.2, 1.8, "rgba(255, 255, 250, 0.65)");
  ctx.strokeStyle = "rgba(255, 254, 248, 0.18)";
  ctx.lineWidth = 0.8;
  [
    [-18, -14],
    [-8, -26],
    [7, -22],
    [16, -9]
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.moveTo(tychoX, tychoY);
    ctx.lineTo(tychoX + rx, tychoY + ry);
    ctx.stroke();
  });

  // Crisp upper-left silver crescent rim light
  ctx.strokeStyle = "rgba(255, 255, 252, 0.78)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, 40.2, Math.PI * 0.82, Math.PI * 1.78);
  ctx.stroke();

  ctx.restore();

  // 5. Layered drifting cirrus cloud wisps & tiny starlight dust around the halo
  haze(ctx, x - 44, y + 31, 105, 0.15, "rgba(232, 222, 255, 0.45)");
  haze(ctx, x + 36, y + 25, 78, 0.11, "rgba(210, 220, 255, 0.38)");
  haze(ctx, x - 18, y + 36, 65, 0.12, "rgba(255, 246, 240, 0.32)");

  // Curated celestial sparkles framing the lunar halo
  sparkle(ctx, x - 56, y - 48, 4.2, "rgba(255, 253, 245, 0.9)");
  sparkle(ctx, x + 62, y - 42, 3.2, "rgba(225, 232, 255, 0.75)");
}



function drawRanges(ctx, left, right) {
  // Four ranges: farther ones are paler and dissolve into rose-lit air.
  [
    [405, "#aba3d4", "#8b86bd", 112, 0.0030, 0.7],
    [455, "#7a7cb4", "#57609a", 94, 0.0038, 2.6],
    [508, "#4e5890", "#333d70", 66, 0.0047, 4.4],
    [552, "#2b3562", "#1a2248", 44, 0.0060, 1.3],
  ].forEach(([base, high, low, amp, freq, phase], row) => {
    const ridge = (x) => base
      - Math.pow(Math.abs(Math.sin(x * freq + phase)), 1.6) * amp
      - Math.sin(x * freq * 3.1 + phase) * amp * 0.13
      - Math.sin(x * freq * 8.3 + phase) * amp * 0.04;
    const pts = [];
    for (let x = left; x <= right + 12; x += 6) pts.push([x, ridge(x)]);
    const rock = ctx.createLinearGradient(0, base - amp, 0, base + 40);
    rock.addColorStop(0, high); rock.addColorStop(1, low);
    poly(ctx, [[left, 610], ...pts, [right + 12, 610]], rock);

    // Moonlit snow caps with soft, ragged lower edges on the two highest ranges.
    if (row < 2) {
      let run = [];
      const flush = () => {
        if (run.length > 2) {
          const under = run.map(([x, y], i) => {
            const depth = Math.max(0, (base - y) / amp - 0.45) * amp * 0.55;
            return [x, y + depth * (i % 2 ? 0.55 : 0.8 + seed(i + row * 99) * 0.45)];
          }).reverse();
          poly(ctx, [...run, ...under], row ? "rgba(214,218,250,.55)" : "rgba(250,240,255,.78)");
        }
        run = [];
      };
      pts.forEach(([x, y]) => { if ((base - y) / amp > 0.45) run.push([x, y]); else flush(); });
      flush();
    }

    const mist = ctx.createLinearGradient(0, base - 46, 0, base + 40);
    mist.addColorStop(0, "rgba(220,200,240,0)"); mist.addColorStop(0.6, `rgba(220,200,240,${0.3 - row * 0.05})`);
    mist.addColorStop(1, "rgba(220,200,240,0)");
    ctx.fillStyle = mist; ctx.fillRect(left, base - 46, right - left, 86);
  });
}

// Himalayan deodar with asymmetrical drooping boughs, twilight rim-snow, and ambient base drift.
function drawDeodar(ctx, x, y, h) {
  // Soft ambient snow drift & cool twilight shadow grounding the trunk
  ell(ctx, x, y + 18, h * 0.24, 5.5, "rgba(12, 18, 42, 0.55)");
  ell(ctx, x, y + 16, h * 0.18, 4, "rgba(218, 228, 255, 0.35)");

  // Tapered cedar trunk with subtle bark highlight
  poly(
    ctx,
    [
      [x - 1.5, y - h * 0.25],
      [x + 1.5, y - h * 0.25],
      [x + 3.8, y + 18],
      [x - 3.8, y + 18],
    ],
    grad(ctx, y - h * 0.25, y + 18, "#382f54", "#18152c")
  );
  line(ctx, [x - 1.2, y - h * 0.15, x - 2, y + 16], "rgba(180, 195, 240, 0.16)", 1);

  const tiers = 5;
  for (let t = tiers; t >= 0; t--) {
    const ratio = t / tiers;
    const yy = y - h + ratio * h * 0.72;
    const foot = yy + h * (0.22 + ratio * 0.08);
    const half = 6 + t * 5.8;
    // Slight organic sway so tiers feel windswept rather than stamped
    const skew = Math.sin(x * 0.13 + t * 1.7) * 2.2;

    // Deep under-canopy shadow for volume between bough layers
    if (t < tiers) {
      ell(ctx, x + skew * 0.4, foot + 2, half * 0.68, 4.5, "rgba(8, 12, 28, 0.48)");
    }

    // Main drooping pine bough silhouette
    poly(
      ctx,
      [
        [x + skew * 0.3, yy],
        [x - half * 0.48 + skew, foot - 10],
        [x - half + skew, foot + 4],
        [x - half * 0.58 + skew, foot - 1],
        [x - half * 0.22 + skew * 0.5, foot + 3],
        [x, foot - 1.5],
        [x + half * 0.22 + skew * 0.5, foot + 3],
        [x + half * 0.58 + skew, foot - 1],
        [x + half + skew, foot + 4],
        [x + half * 0.48 + skew, foot - 10],
      ],
      grad(ctx, yy, foot + 4, "#315475", "#101e33")
    );

    // Moonlit snow blanket resting along the upper left & crown ridges
    poly(
      ctx,
      [
        [x + skew * 0.3, yy + 0.5],
        [x - half * 0.46 + skew, foot - 10],
        [x - half * 0.92 + skew, foot + 2.5],
        [x - half * 0.45 + skew, foot - 4.5],
        [x + skew * 0.2, yy + 5.5],
        [x + half * 0.35 + skew, foot - 6.5],
        [x + half * 0.72 + skew, foot],
        [x + half * 0.44 + skew, foot - 9.5],
      ],
      grad(ctx, yy, foot, "rgba(246, 249, 255, 0.92)", "rgba(182, 202, 242, 0.55)")
    );

    // Crisp silver-blue frost rim catchlight on the moon-facing edge
    line(
      ctx,
      [x - half * 0.9 + skew, foot + 2, x - half * 0.46 + skew, foot - 9.5, x + skew * 0.3, yy + 1],
      "rgba(255, 255, 255, 0.75)",
      1.3
    );
  }
}

// Heritage Kalka-Shimla railway signboard & double-bezel station clock.
function drawClockAndBoard(ctx, right) {
  const bx = right - 325;
  const bw = 280;
  const bh = 72;
  const by = 218;
  const midX = bx + bw / 2;
  const midY = by + bh / 2;
  const cx = right - 390;
  const cy = 250;

  // 1. Warm atmospheric lantern aura behind both fixtures
  glow(ctx, midX, midY, 210, `rgba(${PAL.amber}, 0.22)`);
  glow(ctx, cx, cy, 88, `rgba(${PAL.amber}, 0.38)`);

  // 2. Wrought-brass suspension rods with decorative collars & finial rings
  [right - 285, right - 85, cx].forEach((rx) => {
    line(ctx, [rx, 184, rx, 220], PAL.brassDeep, 2.2);
    line(ctx, [rx - 0.6, 186, rx - 0.6, 218], "rgba(255, 242, 200, 0.45)", 0.8);
    ell(ctx, rx, 186, 3.6, 3.6, PAL.brass, PAL.brassDeep);
    ell(ctx, rx, 216, 2.8, 2.2, PAL.brass);
  });

  // Delicate scroll-arch brace linking the clock and signboard
  ctx.save();
  ctx.strokeStyle = PAL.brassDeep;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 28, 232);
  ctx.quadraticCurveTo((cx + bx) / 2, 216, bx + 4, 232);
  ctx.stroke();
  ctx.restore();

  // 3. Heritage Enamel & Brass Station Board
  // Outer cast-brass frame with warm metallic sheen
  rr(ctx, bx, by, bw, bh, 36, grad(ctx, by, by + bh, "#f5d796", "#6e4e26"), "#382818");
  // Recessed shadow groove
  rr(ctx, bx + 4.5, by + 4.5, bw - 9, bh - 9, 31.5, "#14162b");
  // Deep Prussian-indigo vitreous enamel face
  rr(
    ctx,
    bx + 7,
    by + 7,
    bw - 14,
    bh - 14,
    29,
    grad(ctx, by + 7, by + bh - 7, "#0b112b", "#1e2a57"),
    PAL.brass
  );
  // Hairline inner gold pinstripe
  rr(ctx, bx + 11, by + 11, bw - 22, bh - 22, 25, "rgba(0,0,0,0)", "rgba(245, 215, 150, 0.38)");

  // Subtle top glass reflection arc across the enamel
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(midX, by + 16, bw * 0.36, 7, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 248, 230, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Engraved brass corner rosettes & celestial sparkles
  sparkle(ctx, bx + 22, midY, 6.5, "#ffe7ad");
  sparkle(ctx, bx + bw - 22, midY, 6.5, "#ffe7ad");
  [bx + 34, bx + bw - 34].forEach((dx) => ell(ctx, dx, midY, 1.8, 1.8, PAL.brass));

  // Typography with warm gold leaf glow & crisp tracking
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `italic bold 16.5px ${SERIF}`;
  ctx.shadowColor = `rgba(${PAL.amber}, 0.95)`;
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#fff1cc";
  ctx.fillText("KALKA – SHIMLA EXPRESS", midX, midY + 1, 212);
  ctx.restore();

  // 4. Antique Station Master Clock
  // Outer turned-brass casing & bevel ring
  ell(ctx, cx, cy, 32, 32, grad(ctx, cy - 32, cy + 32, "#ffeab8", "#6d4e27"), "#362718");
  ell(ctx, cx, cy, 27.5, 27.5, grad(ctx, cy - 27, cy + 27, "#8a6838", "#f7dc9c"));
  // Warm parchment dial face with subtle inner vignette
  ell(ctx, cx, cy, 24.5, 24.5, grad(ctx, cy - 22, cy + 24, "#fffdf5", "#ead9b7"), PAL.brassDeep);
  // Classic railway inner minute track ring
  ell(ctx, cx, cy, 18.5, 18.5, "rgba(0,0,0,0)", "rgba(90, 74, 85, 0.32)");

  // 12 precision hour markers (bold cardinal ticks, delicate minor ticks)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const isCardinal = i % 3 === 0;
    const inner = isCardinal ? 16.5 : 19;
    const outer = 22;
    line(
      ctx,
      [
        cx + Math.cos(a) * inner,
        cy + Math.sin(a) * inner,
        cx + Math.cos(a) * outer,
        cy + Math.sin(a) * outer,
      ],
      isCardinal ? "#2d2438" : "#6c5b66",
      isCardinal ? 2 : 1
    );
  }

  // Blued-steel Breguet-style clock hands with counterweights
  // Hour hand
  line(ctx, [cx + 2.5, cy + 2.5, cx - 9.5, cy - 9.5], "#1e1b33", 2.6);
  ell(ctx, cx - 6, cy - 6, 2.2, 2.2, "#1e1b33");
  // Minute hand
  line(ctx, [cx - 3, cy + 3.5, cx + 12.5, cy - 14.5], "#1e1b33", 1.7);

  // Convex glass crystal crescent highlight & brass center cap
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 21, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ell(ctx, cx, cy, 3.2, 3.2, "#c89646", "#3d2a14");
  ell(ctx, cx - 0.8, cy - 0.8, 1.1, 1.1, "#fff6d6");
}

// Small snow roof keeps the clock, signboard, and their hanging lights together
// as one grounded station fixture instead of leaving them suspended in the sky.
function drawClockBoardRoof(ctx, right) {
  const left = right - 455;
  const edge = right + 12;
  const span = edge - left;
  const midX = (left + edge) * 0.5;

  // 1. Warm ambient hearth/lantern bounce beneath the eaves
  glow(ctx, midX - 20, 198, 220, `rgba(${PAL.amber},.16)`);

  // 2. Architectural timber posts, knee-braces & brass joinery
  [left + 18, edge - 18].forEach((x, idx) => {
    const dir = idx === 0 ? 1 : -1;

    // Back shadow & main chamfered timber post
    line(ctx, [x + 2, 168, x + 2, 228], "rgba(18, 14, 32, 0.55)", 6);
    line(ctx, [x, 166, x, 226], "#362530", 5.5);
    line(ctx, [x - 1, 168, x - 1, 224], PAL.brassDeep, 1.2);

    // Angled Victorian corbel knee-brace supporting the canopy overhang
    line(ctx, [x, 212, x + dir * 24, 181], "#362530", 4);
    line(ctx, [x, 210, x + dir * 22, 181], PAL.brassDeep, 1);

    // Turned brass finial caps & collar rings
    rr(ctx, x - 4.5, 221, 9, 5, 2, PAL.brassDeep, "#241822");
    ell(ctx, x, 166, 4.5, 4.5, PAL.brass);
    ell(ctx, x - 1, 165, 1.8, 1.8, "#fff5d6");
  });

  // 3. Pitched timber canopy with layered shingle courses & deep fascia
  poly(
    ctx,
    [[left, 171], [left + 22, 148], [edge - 26, 148], [edge, 171], [edge, 182], [left, 182]],
    grad(ctx, 148, 182, "#785346", "#2b1e33"),
    "#382631"
  );

  // Subtle horizontal shingle & rafter ribs across the roof pitch
  [155, 163].forEach((ry, i) => {
    const inset = (171 - ry) * 0.95;
    line(ctx, [left + inset + 2, ry, edge - inset - 2, ry], "rgba(28, 18, 28, 0.42)", 1.3);
    line(ctx, [left + inset + 3, ry + 1.2, edge - inset - 3, ry + 1.2], "rgba(255, 220, 185, 0.12)", 1);
    void i;
  });

  // Recessed fascia molding & warm under-eave shadow
  rr(ctx, left + 2, 173, span - 4, 8, 2, "#291c2b");
  line(ctx, [left + 5, 172, edge - 5, 172], PAL.brass, 1.8);
  line(ctx, [left + 6, 181, edge - 6, 181], PAL.brassDeep, 1.2);

  // Brass filigree studs along the fascia board
  for (let x = left + 28; x <= edge - 28; x += 26) {
    ell(ctx, x, 177, 1.6, 1.6, PAL.brass);
  }

  // 4. Sculpted snow cornice & delicate glass icicles along the eave
  // Soft cool shadow cast under the snow lip
  rr(ctx, left - 4, 173, span + 8, 11, 5.5, "rgba(22, 26, 54, 0.45)");

  // Translucent crystalline icicles hanging along the brass trim
  for (let x = left + 16; x < edge - 14; x += 19) {
    const drop = 5 + ((x * 7) % 7);
    poly(
      ctx,
      [[x - 2, 180], [x + 2, 180], [x, 180 + drop]],
      "rgba(225, 238, 255, 0.72)"
    );
    line(ctx, [x - 0.5, 180, x - 0.5, 180 + drop * 0.7], "rgba(255, 255, 255, 0.85)", 0.8);
  }

  // Main snow lip with moonlit pearl top and twilight periwinkle shadow
  rr(
    ctx,
    left - 5,
    169,
    span + 10,
    12,
    6,
    grad(ctx, 169, 181, "#ffffff", "#c2cee8"),
    "rgba(118, 130, 170, 0.65)"
  );

  // Soft pillowy snowdrifts along the canopy crown
  for (let x = left + 24; x < edge - 18; x += 23) {
    ell(ctx, x, 151, 13.5, 8.5, "#dce4f7");
    ell(ctx, x, 149.5, 12.5, 7, "#f9fbff");
  }

  // Crisp moonlight specular highlight & tiny frost glints
  line(ctx, [left + 12, 157, edge - 12, 157], "rgba(255, 255, 255, 0.82)", 1.4);
  line(ctx, [left + 2, 171, edge - 2, 171], "rgba(255, 255, 255, 0.9)", 1.3);
  sparkle(ctx, left + 36, 149, 4.5, "#ffffff");
  sparkle(ctx, edge - 64, 170, 4, "#fff7e0");
}

// Heritage suspended railway lantern with stepped brass pagoda hood, protective cage, and incandescent flame core.
function drawLantern(ctx, x) {
  // 1. Layered atmospheric illumination (wide twilight bloom + warm amber lantern halo)
  glow(ctx, x, 282, 145, `rgba(${PAL.amber}, 0.16)`);
  glow(ctx, x, 282, 82, `rgba(${PAL.amber}, 0.48)`);

  // 2. Suspension chain/rod with top mounting eyelet & warm rim catchlight
  line(ctx, [x, 170, x, 244], PAL.brassDeep, 1.8);
  line(ctx, [x - 0.6, 172, x - 0.6, 242], "rgba(255, 244, 210, 0.55)", 0.8);
  ell(ctx, x, 172, 3, 3, PAL.brass, PAL.brassDeep);
  // Brass bail ring & crown loop
  ell(ctx, x, 242, 4.2, 4.2, "rgba(0,0,0,0)", PAL.brass);
  ell(ctx, x, 246.5, 2.6, 2.2, "#ffe6a3", PAL.brassDeep);

  // 3. Stepped Brass Pagoda Hood & Chimney Vent
  // Upper chimney cap
  poly(
    ctx,
    [
      [x - 7, 253],
      [x - 3, 247.5],
      [x + 3, 247.5],
      [x + 7, 253],
    ],
    grad(ctx, 247, 253, "#fce2a6", "#7a572c"),
    PAL.brassDeep
  );
  // Main flared rain-hood with warm metallic gradient
  poly(
    ctx,
    [
      [x - 21, 263],
      [x - 11, 254.5],
      [x + 11, 254.5],
      [x + 21, 263],
    ],
    grad(ctx, 254, 263, "#e8c47c", "#4f3824"),
    PAL.brass
  );
  // Crisp sunlit/lamplit bevel rim along the hood eaves
  line(ctx, [x - 20, 263, x + 20, 263], "#ffebb8", 1.3);
  line(ctx, [x - 10, 254.5, x + 10, 254.5], "rgba(255, 246, 214, 0.65)", 0.9);

  // 4. Seeded Glass Globe & Inner Incandescent Flame
  // Outer amber-tinted glass body
  rr(
    ctx,
    x - 14.5,
    263,
    29,
    39,
    13.5,
    grad(ctx, 263, 302, "#fff5cf", "#e88b3c"),
    PAL.brassDeep
  );

  // Warm inner radial glow & teardrop candle/oil flame
  glow(ctx, x, 281, 22, "rgba(255, 252, 232, 0.92)");
  ell(ctx, x, 282, 6.5, 9.5, "rgba(255, 246, 205, 0.75)");
  poly(
    ctx,
    [
      [x, 273],
      [x - 3.6, 282],
      [x, 286.5],
      [x + 3.6, 282],
    ],
    "#ffffff"
  );
  // Tiny brass burner wick-cup inside the base of the globe
  rr(ctx, x - 4.5, 295.5, 9, 5.5, 2, "#6e4e2a", PAL.brassDeep);

  // Curved glass specular reflection highlights
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.62)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 10, 269);
  ctx.quadraticCurveTo(x - 11.5, 282, x - 9.5, 294);
  ctx.stroke();
  ctx.restore();

  // 5. Protective Brass Wire Cage & Turned Base Cup
  // Horizontal equatorial guard ring
  line(ctx, [x - 14.5, 282.5, x + 14.5, 282.5], PAL.brassDeep, 1.3);
  line(ctx, [x - 14, 282, x + 14, 282], "rgba(255, 234, 178, 0.6)", 0.7);

  // Vertical curved guard ribs
  [-7.5, 0, 7.5].forEach((d) => {
    line(ctx, [x + d, 264.5, x + d, 300.5], "rgba(74, 52, 32, 0.72)", 1.15);
  });

  // Turned brass bottom basin & collar
  poly(
    ctx,
    [
      [x - 12, 301.5],
      [x + 12, 301.5],
      [x + 8, 306],
      [x - 8, 306],
    ],
    grad(ctx, 301, 306, "#d9b266", "#5c4022"),
    PAL.brassDeep
  );

  // 6. Delicate Finial Drop & Starlight Sparkle
  line(ctx, [x, 306, x, 314], PAL.brass, 1.3);
  ell(ctx, x, 309.5, 2.2, 2.2, "#ffe5a3", PAL.brassDeep);
  sparkle(ctx, x, 317, 5.5, "#fff0c2");
}

// Compact snow hood for the freestanding platform lanterns.
function drawLanternCanopy(ctx, x) {
  // 1. Soft warm lantern aura spilling onto the underside of the hood
  glow(ctx, x, 253, 38, `rgba(${PAL.amber},.18)`);

  // 2. Central brass suspension crown & turned finial spire
  line(ctx, [x, 224, x, 234], PAL.brassDeep, 2.2);
  ell(ctx, x, 226, 2.6, 2.6, PAL.brass);
  ell(ctx, x - 0.7, 225.3, 1, 1, "#fff5d6");
  // Flared brass cupola base seating onto the ridge
  poly(
    ctx,
    [[x - 5, 233], [x - 2.5, 229], [x + 2.5, 229], [x + 5, 233]],
    PAL.brass,
    "#3a251d"
  );

  // 3. Timber brackets with delicate wrought-iron C-scrolls & cross-tie
  [-1, 1].forEach((dir) => {
    const bx = x + dir * 17;
    // Chamfered timber drop-post
    line(ctx, [bx, 232, bx, 250], "#362530", 3.4);
    line(ctx, [bx - dir * 0.6, 233, bx - dir * 0.6, 249], PAL.brassDeep, 1);

    // Delicate wrought-iron scroll bracket cradling the hood
    ctx.save();
    ctx.strokeStyle = PAL.brassDeep;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(bx - dir * 4.5, 243, 4.5, dir === 1 ? -Math.PI * 0.5 : Math.PI * 0.5, dir === 1 ? Math.PI * 0.5 : -Math.PI * 0.5);
    ctx.stroke();
    ctx.restore();

    // Brass rivet & tiny teardrop pendant at the bracket tip
    ell(ctx, bx, 234, 2.1, 2.1, PAL.brass);
    ell(ctx, bx, 251, 1.8, 2.5, PAL.brassDeep);
  });

  // Brass tie-bar linking the two brackets
  line(ctx, [x - 17, 234, x + 17, 234], PAL.brassDeep, 2);
  line(ctx, [x - 16, 233.4, x + 16, 233.4], PAL.brass, 0.9);

  // 4. Pitched timber hood with shingled roof grain & recessed brass fascia
  poly(
    ctx,
    [[x - 26, 244], [x - 18, 233], [x + 18, 233], [x + 26, 244], [x + 23, 248.5], [x - 23, 248.5]],
    grad(ctx, 233, 248.5, "#785346", "#2b1e33"),
    "#382631"
  );

  // Subtle horizontal shingle ridge & warm under-eave trim
  line(ctx, [x - 21, 238.5, x + 21, 238.5], "rgba(26, 17, 26, 0.45)", 1.1);
  line(ctx, [x - 20, 239.3, x + 20, 239.3], "rgba(255, 224, 190, 0.14)", 0.8);
  line(ctx, [x - 22, 244, x + 22, 244], PAL.brass, 1.6);
  line(ctx, [x - 21, 247.5, x + 21, 247.5], PAL.brassDeep, 1);

  // Three tiny brass filigree studs along the hood fascia
  [-12, 0, 12].forEach((dx) => {
    ell(ctx, x + dx, 245.8, 1.2, 1.2, PAL.brass);
  });

  // 5. Sculpted snow cap, tiny crystal icicles & frost glint
  // Cool shadow under the snow lip
  rr(ctx, x - 28.5, 243.5, 57, 6.5, 3.2, "rgba(22, 26, 54, 0.42)");

  // Delicate miniature icicles along the eave corners
  [-21, -13, 13, 21].forEach((dx, idx) => {
    const drop = 3.5 + (idx % 2) * 2;
    poly(
      ctx,
      [[x + dx - 1.3, 248], [x + dx + 1.3, 248], [x + dx, 248 + drop]],
      "rgba(225, 238, 255, 0.72)"
    );
  });

  // Main snow cornice with pearl highlight & twilight shadow
  rr(
    ctx,
    x - 29,
    241.5,
    58,
    7,
    3.5,
    grad(ctx, 241.5, 248.5, "#ffffff", "#c2cee8"),
    "rgba(118, 130, 170, 0.62)"
  );

  // Layered snow mounds crowning the hood
  ell(ctx, x - 15, 235.5, 10.5, 5.8, "#dce4f7");
  ell(ctx, x - 15, 234.5, 9.8, 5, "#f9fbff");
  ell(ctx, x + 15, 235.5, 10.5, 5.8, "#dce4f7");
  ell(ctx, x + 15, 234.5, 9.8, 5, "#f9fbff");
  ell(ctx, x, 234.2, 12.5, 6.8, "#dce4f7");
  ell(ctx, x, 233, 11.8, 6, "#ffffff");

  // Crisp moonlit rim & frost sparkle
  line(ctx, [x - 25, 242.6, x + 25, 242.6], "rgba(255, 255, 255, 0.88)", 1.1);
  sparkle(ctx, x + 9, 232.5, 3.6, "#ffffff");
}


function drawPlatform(ctx, left, right) {
  const w = right - left;

  // 1. Base stone gradient & sub-platform embankment
  ctx.fillStyle = grad(ctx, 548, 728, "#dcdbf4", "#242a4e");
  ctx.fillRect(left, 548, w, 180);

  // Subtle horizontal atmospheric banding across the stone promenade
  const deckGrad = ctx.createLinearGradient(0, 548, 0, 628);
  deckGrad.addColorStop(0, "rgba(248, 246, 255, 0.55)");
  deckGrad.addColorStop(0.45, "rgba(182, 184, 224, 0.22)");
  deckGrad.addColorStop(0.85, "rgba(86, 92, 148, 0.28)");
  deckGrad.addColorStop(1, "rgba(32, 36, 68, 0.55)");
  ctx.fillStyle = deckGrad;
  ctx.fillRect(left, 548, w, 80);

  // 2. Perspective Victorian Flagstone Masonry
  const rows = [548, 558, 572, 592, 618, 658];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1];
    const step = 58 + r * 14;
    const stagger = (r % 2) * (step * 0.5);

    // Horizontal mortar groove + soft top bevel catchlight
    line(ctx, [left, y0, right, y0], "rgba(48, 52, 96, 0.26)", 1.3);
    line(ctx, [left, y0 + 1.4, right, y0 + 1.4], "rgba(255, 252, 255, 0.34)", 1);

    // Angled perspective joints
    const startX = Math.floor((left - stagger) / step) * step + stagger;
    for (let x = startX, i = 0; x < right + step; x += step, i++) {
      const jitter = (seed(r * 100 + i) - 0.5) * 8;
      const topX = x + jitter;
      const botX = topX - (10 + r * 3.5);
      line(ctx, [topX, y0, botX, y1], "rgba(48, 52, 96, 0.22)", 1.2);
      line(ctx, [topX + 1.3, y0 + 1, botX + 1.3, y1 - 1], "rgba(255, 250, 255, 0.22)", 0.9);
    }
  }

  // 3. Warm Station-Lamp Light Pools & Specular Stone Sheen
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let x = left + 125; x < right; x += 620) {
    // Wide ambient golden wash across the flagstones
    haze(ctx, x, 588, 165, 0.26, `rgba(${PAL.amber}, 0.24)`);
    // Tighter, warmer core pool directly beneath each lamp post
    haze(ctx, x, 586, 82, 0.24, "rgba(255, 232, 175, 0.28)");
  }
  ctx.restore();

  // 4. Sculpted Platform Coping Edge, Frost Lip & Amber Tactile Trim
  // Soft periwinkle shadow under the snow overhang
  line(ctx, [left, 553, right, 553], "rgba(115, 125, 185, 0.45)", 4);
  // Crisp snow-dusted coping stone edge
  line(ctx, [left, 549.5, right, 549.5], "#ffffff", 4.5);
  // Organic snow pillowing along the top edge
  for (let x = left, i = 0; x < right; x += 38, i++) {
    const sw = 22 + seed(i + 40) * 14;
    const sh = 2.2 + seed(i + 80) * 1.6;
    ell(ctx, x + sw * 0.5, 549, sw * 0.55, sh, "rgba(255, 253, 255, 0.92)");
  }
  // Faint vintage brass/amber heritage safety line inset from the edge
  line(ctx, [left, 557.5, right, 557.5], "rgba(246, 194, 108, 0.42)", 2);
  line(ctx, [left, 559, right, 559], "rgba(75, 65, 110, 0.18)", 1);

  // 5. Hoarfrost Crystals & Diamond Dust Glints across the Stone
  for (let i = 0; i < 190; i++) {
    const x = left + seed(i + 900) * w;
    const y = 553 + seed(i + 950) * 71;
    if (i % 19 === 0) {
      sparkle(ctx, x, y, 3.2 + seed(i + 12) * 1.8, "rgba(255, 255, 255, 0.95)");
    } else if (i % 5 === 0) {
      ell(ctx, x, y, 1.3, 0.8, "rgba(218, 228, 255, 0.55)");
    } else {
      ell(ctx, x, y, 0.85, 0.85, "rgba(255, 253, 255, 0.78)");
    }
  }

  // Deep ambient occlusion shadow tucked beneath the platform lip
  const lipShadow = ctx.createLinearGradient(0, 624, 0, 634);
  lipShadow.addColorStop(0, "rgba(16, 18, 38, 0.65)");
  lipShadow.addColorStop(1, "rgba(16, 18, 38, 0)");
  ctx.fillStyle = lipShadow;
  ctx.fillRect(left, 624, w, 10);

  // 6. Crushed Granite Ballast Bed (y = 628..658)
  rr(ctx, left, 628, w, 30, 3, grad(ctx, 628, 658, "#3a3856", "#222138"), "#1b1a2e");
  // Crushed stone aggregate texture
  const gravelCount = Math.floor(w * 0.45);
  for (let i = 0; i < gravelCount; i++) {
    const gx = left + seed(i + 1400) * w;
    const gy = 630 + seed(i + 1800) * 26;
    const lightStone = i % 3 === 0;
    ell(
      ctx,
      gx,
      gy,
      1.6 + seed(i + 2100) * 1.2,
      1.0 + seed(i + 2300) * 0.7,
      lightStone ? "rgba(145, 148, 188, 0.24)" : "rgba(22, 21, 38, 0.45)"
    );
  }

  // 7. Weathered Timber Sleepers & Iron Tie Plates
  const startSleeper = Math.floor(left / 30) * 30;
  for (let x = startSleeper, i = 0; x < right; x += 30, i++) {
    const tone = seed(i + 300) > 0.5 ? "#5b4d61" : "#4e4255";
    // Sleeper drop shadow in ballast
    rr(ctx, x + 1.5, 631.5, 13, 26.5, 2.5, "rgba(15, 14, 28, 0.55)");
    // Timber body
    rr(ctx, x, 630, 13, 27, 2.5, tone, "#2b263c");
    // Frost/moonlight top edge & wood grain striation
    line(ctx, [x + 1.5, 631, x + 11.5, 631], "rgba(220, 224, 250, 0.32)", 1.2);
    line(ctx, [x + 4, 633, x + 4, 655], "rgba(34, 28, 46, 0.35)", 1);
    // Cast-iron rail tie plates under both rails
    rr(ctx, x - 1, 635, 15, 6, 1, "#2f304a");
    rr(ctx, x - 1, 643, 15, 6, 1, "#2f304a");
  }

  // 8. Dual-Tone Steel Rails (Moonlit Crown + Warm Amber Inner Web)
  [[640, 636.2], [648, 644.2]].forEach(([bed, shine]) => {
    // Rail base shadow
    line(ctx, [left, bed + 1, right, bed + 1], "rgba(12, 13, 26, 0.75)", 7.5);
    // Steel rail body
    line(ctx, [left, bed, right, bed], "#282a44", 6.5);
    // Subtle warm amber reflection along the rail web from station lamps
    line(ctx, [left, bed - 1.5, right, bed - 1.5], "rgba(255, 198, 120, 0.24)", 1.6);
    // Crisp moonlit steel crown
    line(ctx, [left, shine, right, shine], "#eef0ff", 2.3);
  });

  // Soft snow bank blending the lower embankment below the tracks (y = 658..728)
  const lowerSnow = ctx.createLinearGradient(0, 658, 0, 728);
  lowerSnow.addColorStop(0, "rgba(195, 202, 238, 0.22)");
  lowerSnow.addColorStop(0.25, "rgba(130, 138, 190, 0.12)");
  lowerSnow.addColorStop(1, "rgba(20, 24, 52, 0.45)");
  ctx.fillStyle = lowerSnow;
  ctx.fillRect(left, 658, w, 70);
}


function drawBench(ctx, x) {
  // 1. Layered Ground Ambient Occlusion & Soft Contact Shadows
  haze(ctx, x + 92, 567, 114, 0.11, "rgba(18, 20, 52, 0.62)");
  ell(ctx, x + 58, 565, 62, 4.5, "rgba(22, 24, 58, 0.35)");
  ell(ctx, x + 154, 565, 30, 4.5, "rgba(22, 24, 58, 0.42)");

  // 2. Backrest Slats (Mahogany with Warm Top Rim & Brass Rivets)
  [492, 505].forEach((y, idx) => {
    rr(ctx, x + 2, y, 112, 8.5, 4, grad(ctx, y, y + 8.5, "#bc8362", "#683f3a"), "#362535");
    // Top bevel catchlight & subtle wood-grain line
    line(ctx, [x + 5, y + 1.5, x + 111, y + 1.5], "rgba(255, 224, 190, 0.35)", 1);
    line(ctx, [x + 12, y + 4.8, x + 104, y + 4.8], "rgba(58, 30, 28, 0.25)", 0.9);
    // Brass carriage bolts at each iron bracket
    [10, 58, 106].forEach((bx) => {
      ell(ctx, x + bx, y + 4.2, 1.4, 1.4, PAL.brass);
    });
    void idx;
  });

  // 3. Contoured Seat Plank with Front Bullnose Lip
  // Subtle under-seat shadow
  rr(ctx, x + 1, 523, 114, 7, 3, "rgba(24, 20, 44, 0.45)");
  // Main seat board
  rr(ctx, x - 2, 518, 120, 11, 5, grad(ctx, 518, 529, "#cc9169", "#633c32"), "#362535");
  // Warm rim highlight along the front edge
  line(ctx, [x + 2, 519.6, x + 114, 519.6], "rgba(255, 230, 196, 0.44)", 1.3);
  line(ctx, [x + 8, 524, x + 108, 524], "rgba(62, 34, 28, 0.24)", 1);

  // 4. Ornate Victorian Cast-Iron Frame, Stretcher & Brass Armrest Scrolls
  // Rear ornamental center scroll & under-seat stretcher bar
  line(ctx, [x + 58, 494, x + 58, 526], "#2a2742", 3.2);
  ell(ctx, x + 58, 500, 6.5, 4.5, "rgba(0,0,0,0)", "#2a2742", 2);
  line(ctx, [x + 9, 546, x + 107, 546], "#26233d", 2.8);
  line(ctx, [x + 10, 545.2, x + 106, 545.2], "rgba(175, 182, 228, 0.22)", 0.9);

  // Left & Right Cast-Iron Standards with Splayed Feet
  [[10, 8, -1], [106, 108, 1]].forEach(([a, b, dir]) => {
    // Main back-to-leg iron spine
    line(ctx, [x + a, 493, x + b, 565], "#292642", 4.2);
    // Specular silver-blue edge highlight on the ironwork
    line(ctx, [x + a - dir * 1, 494, x + b - dir * 1, 564], "rgba(195, 204, 248, 0.25)", 1);
    // Front leg drop from seat corner
    line(ctx, [x + b + dir * 2, 528, x + b + dir * 4, 565], "#292642", 3.8);
    // Cast-iron foot pads resting on stone
    ell(ctx, x + b, 565, 3.8, 1.8, "#201e36");
    ell(ctx, x + b + dir * 4, 565, 3.8, 1.8, "#201e36");
  });

  // Scrolled Brass Armrest Loops & Finials
  [[2, -1], [114, 1]].forEach(([ax, dir]) => {
    // Iron support stem
    line(ctx, [x + ax, 521, x + ax + dir * 2, 513], "#292642", 3);
    // Brass armrest scroll
    ell(ctx, x + ax, 515, 6.5, 5.5, "rgba(0,0,0,0)", PAL.brass, 2.2);
    ell(ctx, x + ax - dir * 2, 511, 2.2, 2.2, "#ffe59e");
  });

  // Soft Snow Pillow Resting on the Backrest Top Rail
  snowCap(ctx, x + 2, x + 114, 493, 5.5);

  // 5. Heirloom Victorian Steamer Trunk (x + 128..180, y = 532..564)
  // Main burgundy-plum leather body
  rr(ctx, x + 128, 532, 52, 32, 6.5, grad(ctx, 532, 564, "#945e66", "#462b42"), "#291c33");
  // Lid seam & warm top rim highlight
  line(ctx, [x + 129, 540.5, x + 179, 540.5], "#271a30", 1.8);
  line(ctx, [x + 130, 541.5, x + 178, 541.5], "rgba(255, 215, 205, 0.24)", 0.9);

  // Top Leather Carry Handle
  ell(ctx, x + 154, 531.5, 8, 3.5, "rgba(0,0,0,0)", "#5c3542", 2.4);
  [146, 162].forEach((hx) => ell(ctx, x + hx, 532.5, 1.8, 1.8, PAL.brass));

  // Reinforced Brass Corner Caps (4 corners)
  [[128.5, 532.5], [174.5, 532.5], [128.5, 558.5], [174.5, 558.5]].forEach(([cx, cy]) => {
    rr(ctx, x + cx, cy, 5, 5, 1.5, PAL.brass, "#5c4218");
  });

  // Twin Belted Leather Straps with Brass Buckles
  [137, 167].forEach((d) => {
    // Rich saddle-leather strap
    line(ctx, [x + d, 533.5, x + d, 562.5], "#4a2836", 4.2);
    line(ctx, [x + d, 533.5, x + d, 562.5], "rgba(215, 145, 130, 0.25)", 1.2);
    // Brass buckle & keeper loop
    rr(ctx, x + d - 2.6, 546, 5.2, 4.5, 1.2, "rgba(0,0,0,0)", PAL.brass, 1.5);
    line(ctx, [x + d - 2, 553.5, x + d + 2, 553.5], PAL.brass, 1.6);
  });

  // Central Brass Escutcheon Lock Plate
  rr(ctx, x + 151.5, 538.5, 5, 6.5, 1.5, "#f5d47a", "#5c4218");
  ell(ctx, x + 154, 542, 0.9, 1.3, "#2b1d12");

  // Cream Parchment Luggage Tag Hanging from Handle
  line(ctx, [x + 152, 533, x + 149, 545], "rgba(235, 220, 195, 0.7)", 0.9);
  rr(ctx, x + 145.5, 545, 15, 9, 2.5, "#f6e0a6", "#8c6d3f");
  // Tiny red wax/grommet eyelet & calligraphic ink lines on tag
  ell(ctx, x + 148, 547.5, 1.1, 1.1, "#b84343");
  line(ctx, [x + 150.5, 548, x + 158, 548], "rgba(92, 68, 48, 0.55)", 0.9);
  line(ctx, [x + 148, 551, x + 156.5, 551], "rgba(92, 68, 48, 0.45)", 0.9);

  // Soft Snow Drift Resting on the Trunk Lid
  snowCap(ctx, x + 128, x + 180, 533, 5.2);
}


// Static station scenery is rendered into the engine's existing offscreen cache.
export function drawStationStaticLayer(ctx, width, height, state = {}) {
  const { s = 1, ox = 0, oy = 0 } = state;
  const left = -ox / s - 70, right = (width - ox) / s + 70;
  const top = Math.min(0, -oy / s);
  ctx.clearRect(0, 0, width, height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);

  drawSky(ctx, left, right, top);
  drawMoon(ctx, right - 145, 98);

  // Subtle moonlight wash drifting down toward the ridge
  glow(ctx, right - 145, 130, 320, "rgba(210,222,255,.07)");

  // Keep the open skyline clear behind the station stalls; no bridge or canopy arches.
  drawRanges(ctx, left, right);

  // Distant atmospheric valley mist nestled in the mountain foothills
  for (let x = left - 60, i = 0; x < right + 220; x += 260, i++) {
    haze(ctx, x, 502 + seed(i + 40) * 14, 210, 0.24, "rgba(175,185,235,.15)");
  }

  // Far ridge silhouette deodars (softer, mist-veiled for aerial perspective)
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let x = left + 25, i = 0; x < right + 40; x += 88, i++) {
    drawDeodar(ctx, x + seed(i + 50) * 36, 514 + seed(i + 60) * 14, 36 + seed(i + 70) * 34);
  }
  ctx.restore();

  // Foreground treeline deodars
  for (let x = left - 10, i = 0; x < right + 40; x += 74, i++) {
    drawDeodar(ctx, x + seed(i + 5) * 40, 532 + seed(i + 15) * 24, 52 + seed(i + 25) * 58);
  }

  // Layered silver-lavender ground mist drifting along the platform edge
  for (let x = left, i = 0; x < right + 200; x += 230, i++) {
    haze(ctx, x, 538, 170, 0.22, "rgba(215,200,245,.24)");
    haze(ctx, x + 115, 546, 130, 0.18, "rgba(255,228,195,.12)");
  }

  drawClockBoardRoof(ctx, right);
  drawClockAndBoard(ctx, right);
  for (let x = left + 125; x < right; x += 620) {
    drawLanternCanopy(ctx, x);
    drawLantern(ctx, x);
  }
  drawPlatform(ctx, left, right);
  for (let x = left + 210; x < right; x += 780) drawBench(ctx, x);

  // Continuous foreground snowfield covering the warm sand colored ground.
  const foregroundSnow = ctx.createLinearGradient(0, 658, 0, 760);
  foregroundSnow.addColorStop(0, "#f7fbff");
  foregroundSnow.addColorStop(0.42, "#e8f2ff");
  foregroundSnow.addColorStop(1, "#d8e8fb");
  ctx.fillStyle = foregroundSnow;
  ctx.fillRect(left, 658, right - left, 102);
  // Low rolling drifts and cool blue shadows give the snowfield depth.
  for (let x = left - 40, i = 0; x < right + 80; x += 150, i++) {
    const y = 682 + seed(i + 420) * 34;
    ell(ctx, x + 75, y, 104, 24 + seed(i + 460) * 12, "rgba(255,255,255,.72)");
    ell(ctx, x + 96, y + 13, 112, 18, "rgba(154,186,224,.12)");
  }
  for (let i = 0; i < 150; i++) {
    const x = left + seed(i + 510) * (right - left);
    const y = 666 + seed(i + 610) * 88;
    if (i % 13 === 0) sparkle(ctx, x, y, 2.2 + seed(i + 710) * 1.8, "rgba(255,255,255,.9)");
    else ell(ctx, x, y, 1 + seed(i + 810), 0.7, "rgba(255,255,255,.62)");
  }

  // Dusk veil, feathered so it has no hard edge, so the stalls stand out.
  const veil = ctx.createLinearGradient(0, 185, 0, 580);
  [
    [0, "rgba(14,16,48,0)"],
    [0.24, "rgba(14,16,48,.30)"],
    [0.55, "rgba(18,20,56,.32)"],
    [0.82, "rgba(14,16,48,.24)"],
    [1, "rgba(14,16,48,0)"],
  ].forEach(([at, c]) => veil.addColorStop(at, c));
  ctx.fillStyle = veil; ctx.fillRect(left, 185, right - left, 395);

  // Stalls keep their exact geometry, framed in frosted glass and fine brass.
  for (const x of [-285, 335]) {
    const w = 480, h = 465, y = 192;

    // Warm hearth aura & soft floor spill
    glow(ctx, x + w / 2, 430, 310, `rgba(${PAL.amber},.15)`);
    ell(ctx, x + w / 2, y + h + 4, 235, 14, `rgba(${PAL.amber},.16)`);

    // Frosted glass interior gradient (warm hearth at base, twilight indigo at crown)
    const glass = ctx.createLinearGradient(0, y, 0, y + h);
    glass.addColorStop(0, "rgba(30,26,58,.30)");
    glass.addColorStop(0.55, "rgba(44,34,68,.22)");
    glass.addColorStop(1, "rgba(72,46,54,.26)");
    rr(ctx, x, y, w, h, 8, glass, "rgba(232,205,150,.82)");

    // Top moonlight specular sheen across the upper glass pane
    const sheen = ctx.createLinearGradient(0, y + 6, 0, y + 85);
    sheen.addColorStop(0, "rgba(235,244,255,.11)");
    sheen.addColorStop(1, "rgba(235,244,255,0)");
    rr(ctx, x + 6, y + 6, w - 12, 78, 5, sheen);

    // Fine inner hairline bezel & subtle shadow inset
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 6, "rgba(0,0,0,0)", "rgba(255,238,205,.32)");
    rr(ctx, x + 9, y + 9, w - 18, h - 18, 4, "rgba(0,0,0,0)", "rgba(14,16,42,.35)");

    // Delicate top & bottom transom friezes
    line(ctx, [x + 26, y + 18, x + w - 26, y + 18], "rgba(232,205,150,.34)", 1.2);
    line(ctx, [x + 26, y + h - 18, x + w - 26, y + h - 18], "rgba(232,205,150,.34)", 1.2);

    // Double-ruled vertical brass mullions with central diamond nodes
    [x + 12, x + w - 12].forEach((mx) => {
      line(ctx, [mx, y + 22, mx, y + h - 26], "rgba(232,205,150,.48)", 1.8);
      line(ctx, [mx + (mx < x + 100 ? 4 : -4), y + 28, mx + (mx < x + 100 ? 4 : -4), y + h - 32], "rgba(255,242,210,.20)", 1);
      sparkle(ctx, mx, y + h / 2, 5, "rgba(255,232,176,.75)");
    });

    // Corner filigree brackets & star-cut brass medallions
    [
      [x + 12, y + 14, 1, 1],
      [x + w - 12, y + 14, -1, 1],
      [x + 12, y + h - 17, 1, -1],
      [x + w - 12, y + h - 17, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      line(ctx, [cx + dx * 10, cy, cx + dx * 22, cy], "rgba(232,205,150,.55)", 1.4);
      line(ctx, [cx, cy + dy * 10, cx, cy + dy * 22], "rgba(232,205,150,.55)", 1.4);
      glow(ctx, cx, cy, 15, `rgba(${PAL.amber},.55)`);
      sparkle(ctx, cx, cy, 9.5, "#ffe8b0");
      ell(ctx, cx, cy, 2, 2, "#fff9e6");
    });
  }

  ctx.restore();
}
function drawCoach(ctx, x) {
  // Ground contact shadow & warm window light spill onto the tracks
  ell(ctx, x + 79, 639, 86, 6, "rgba(10,12,28,.45)");
  ell(ctx, x + 79, 637, 74, 4, `rgba(${PAL.amber},.14)`);

  // Heavy iron coupling drawbar with spring buffer plates
  line(ctx, [x + 152, 598, x + 172, 598], "#14162e", 6);
  line(ctx, [x + 154, 596, x + 170, 596], "rgba(160,175,215,.28)", 1.5);
  rr(ctx, x + 168, 592, 4, 12, 1.5, "#23284a", "#10142b");
  rr(ctx, x + 153, 593, 5, 10, 1.5, "#23284a", PAL.brassDeep);

  // Undercarriage chassis frame & twin bogie side-beams
  rr(ctx, x + 8, 603, 142, 7, 3, "#141730", "#0c0e20");
  rr(ctx, x + 16, 610, 54, 9, 4, "#1a1e3c", "#0f1228");
  rr(ctx, x + 88, 610, 54, 9, 4, "#1a1e3c", "#0f1228");
  line(ctx, [x + 22, 613, x + 64, 613], "rgba(232,205,150,.32)", 1);
  line(ctx, [x + 94, 613, x + 136, 613], "rgba(232,205,150,.32)", 1);

  // Spoked brass-rimmed bogie wheels with journal axle caps
  [28, 58, 101, 131].forEach((d) => {
    const wx = x + d, wy = 626;
    ell(ctx, wx, wy, 14, 14, "#1d1f3b", PAL.brass);
    ell(ctx, wx, wy, 10.5, 10.5, "#13152a", "rgba(232,205,150,.45)");
    for (let a = 0; a < 4; a++) {
      const rad = (a * Math.PI) / 4;
      line(ctx, [wx - Math.cos(rad) * 9, wy - Math.sin(rad) * 9, wx + Math.cos(rad) * 9, wy + Math.sin(rad) * 9], "rgba(232,205,150,.32)", 1.1);
    }
    ell(ctx, wx, wy, 4.5, 4.5, PAL.brassDeep, PAL.brass);
    ell(ctx, wx, wy, 2, 2, "#fff2c6");
  });

  // Main carriage body in deep twilight sapphire-indigo
  rr(ctx, x, 540, 158, 66, 13, grad(ctx, 540, 606, "#5a6aa6", "#192042"), "#10142b");

  // Lower wainscoting panel & moonlight upper shoulder highlight
  rr(ctx, x + 4, 588, 150, 15, 7, "rgba(14,18,40,.42)");
  line(ctx, [x + 12, 546, x + 146, 546], "rgba(215,228,255,.32)", 1.4);

  // Sculpted snow-draped clerestory roof with brass eaves trim
  rr(ctx, x + 18, 529, 122, 7, 3.5, grad(ctx, 529, 536, "#f7f9ff", "#c8d2f2"), "rgba(110,124,175,.55)");
  for (let vx = x + 36; vx <= x + 122; vx += 43) {
    rr(ctx, vx - 3, 526, 6, 4, 1.5, "#eef2ff", PAL.brassDeep);
  }
  rr(ctx, x - 3, 534, 164, 11, 5, grad(ctx, 534, 545, "#ffffff", "#cfd8f6"), "rgba(120,135,185,.45)");
  line(ctx, [x + 2, 536.5, x + 156, 536.5], "#ffffff", 1.5);
  line(ctx, [x - 1, 544.5, x + 161, 544.5], PAL.brass, 1.4);

  // Brass waist belt-rail & decorative lower pinstripe
  line(ctx, [x + 5, 586, x + 153, 586], "rgba(255,238,195,.45)", 1);
  line(ctx, [x + 6, 588, x + 152, 588], PAL.brass, 2.2);
  line(ctx, [x + 10, 601, x + 148, 601], "rgba(232,205,150,.38)", 1);

  // End boarding handrails & brass vestibule grab-bars
  [x + 6, x + 152].forEach((gx) => {
    line(ctx, [gx, 554, gx, 597], PAL.brass, 1.6);
    ell(ctx, gx, 554, 1.8, 1.8, "#fff2c6");
    ell(ctx, gx, 597, 1.8, 1.8, "#fff2c6");
  });

  // Four arched brass-framed passenger windows with velvet drapes & frost glow
  for (let i = 0; i < 4; i++) {
    const wx = x + 14 + i * 35;

    // Soft exterior amber halo around each lit window
    glow(ctx, wx + 12, 565, 32, `rgba(${PAL.amber},.36)`);

    // Outer recessed casing & luminous interior glass
    rr(ctx, wx - 1.5, 551.5, 27, 28, 10, "rgba(16,20,44,.55)");
    rr(ctx, wx, 553, 24, 25, 9, grad(ctx, 553, 578, "#fff8dc", "#ffba68"), PAL.brassDeep);

    // Subtle interior warm curtain swags & transom mullion bar
    rr(ctx, wx + 2, 555, 5, 19, 3, "rgba(148,54,48,.34)");
    rr(ctx, wx + 17, 555, 5, 19, 3, "rgba(148,54,48,.34)");
    line(ctx, [wx + 2, 561, wx + 22, 561], PAL.brassDeep, 1.2);
    line(ctx, [wx + 2, 560, wx + 22, 560], "rgba(255,244,210,.55)", 0.8);

    // Fine brass bezel & window sill ledge
    rr(ctx, wx + 1, 554, 22, 23, 8, "rgba(0,0,0,0)", "rgba(255,242,200,.55)");
    line(ctx, [wx - 1, 578.5, wx + 25, 578.5], PAL.brass, 1.8);

    // Brass crest stud centered below each window
    ell(ctx, wx + 12, 594.5, 2.2, 2.2, PAL.brass);
    ell(ctx, wx + 12, 594.5, 0.9, 0.9, "#fff6d6");
  }
}


function drawEngine(ctx, x, time) {
  // Ground contact shadow & warm headlamp floor spill
  ell(ctx, x + 116, 640, 118, 7, "rgba(10,12,28,.48)");
  ell(ctx, x + 238, 639, 44, 5, "rgba(255,232,175,.16)");

  // Rear coupling drawbar & buffer plate (links seamlessly to drawCoach)
  line(ctx, [x - 4, 598, x + 16, 598], "#14162e", 6);
  rr(ctx, x - 4, 592, 4, 12, 1.5, "#23284a", "#10142b");

  // Front cowcatcher pilot & iron buffer beam
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 206, 610);
  ctx.lineTo(x + 232, 634);
  ctx.lineTo(x + 204, 634);
  ctx.closePath();
  ctx.fillStyle = "#181d3b";
  ctx.fill();
  ctx.strokeStyle = PAL.brassDeep;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let b = 0; b < 3; b++) {
    line(ctx, [x + 208 + b * 4, 614, x + 214 + b * 6, 633], "rgba(232,205,150,.36)", 1);
  }
  ctx.restore();

  // Heavy locomotive chassis underframe & steam chest cylinder
  rr(ctx, x + 18, 608, 194, 8, 3.5, "#13162e", "#0b0d1f");
  rr(ctx, x + 162, 604, 34, 15, 5, "#1c2244", PAL.brassDeep);
  line(ctx, [x + 166, 608, x + 192, 608], "rgba(232,205,150,.35)", 1);

  // Brass steam dome & sand dome nestled on the boiler crown
  rr(ctx, x + 150, 553, 18, 18, 8, grad(ctx, 553, 571, "#ffe6a6", "#8c5c24"), "#4f3112");
  ell(ctx, x + 159, 554, 6, 2.5, "#fff4cf");
  rr(ctx, x + 128, 558, 14, 13, 6, grad(ctx, 558, 571, "#f2cf86", "#7a4e1d"), "#4f3112");

  // Fluted smokestack with flared brass crown & rim highlight
  rr(ctx, x + 176, 535, 17, 34, 5, grad(ctx, 535, 569, "#2d3766", "#161c3c"), PAL.brass);
  line(ctx, [x + 180, 538, x + 180, 566], "rgba(195,212,255,.28)", 1.3);
  rr(ctx, x + 172, 530, 25, 8, 4, grad(ctx, 530, 538, "#ffebb5", "#9c6828"), PAL.brassDeep);
  line(ctx, [x + 175, 532, x + 194, 532], "#fff9df", 1.2);

  // Lower main boiler body in deep twilight sapphire-indigo
  rr(ctx, x + 14, 567, 206, 47, 16, grad(ctx, 567, 614, "#4e659e", "#141a38"), "#0f1228");

  // Smokebox nose cone collar & moonlight upper boiler sheen
  rr(ctx, x + 172, 568, 47, 45, 15, grad(ctx, 568, 613, "#252f59", "#111630"), "#0f1228");
  line(ctx, [x + 28, 572, x + 206, 572], "rgba(220,232,255,.32)", 1.4);

  // Vertical brass boiler bands with rivet studs
  [48, 86, 124, 168].forEach((bx) => {
    line(ctx, [x + bx, 568, x + bx, 612], PAL.brass, 1.8);
    line(ctx, [x + bx + 2, 569, x + bx + 2, 611], "rgba(255,244,210,.30)", 0.8);
  });

  // Upper engineer cab cabin with recessed paneling
  rr(ctx, x + 40, 528, 115, 50, 22, grad(ctx, 528, 578, "#6279b0", "#222e57"), "#0f1228");
  rr(ctx, x + 45, 533, 105, 40, 18, "rgba(0,0,0,0)", "rgba(232,205,150,.28)");

  // Sculpted snow-laden cab roof with brass eave molding
  rr(ctx, x + 36, 522, 124, 9, 4, grad(ctx, 522, 531, "#ffffff", "#cdd7f5"), "rgba(120,135,185,.45)");
  line(ctx, [x + 40, 524, x + 156, 524], "#ffffff", 1.5);
  line(ctx, [x + 38, 531, x + 158, 531], PAL.brass, 1.4);

  // Three oval porthole cab windows with golden hearth glow & brass bezels
  for (let i = 0; i < 3; i++) {
    const wx = x + 66 + i * 29;
    glow(ctx, wx, 552, 29, `rgba(${PAL.amber},.38)`);
    ell(ctx, wx, 552, 11.5, 13.5, "rgba(14,18,40,.55)");
    ell(ctx, wx, 552, 10, 12, grad(ctx, 540, 564, "#fff8dc", "#ffba68"), PAL.brassDeep);
    line(ctx, [wx - 8, 552, wx + 8, 552], PAL.brassDeep, 1.1);
    ell(ctx, wx, 552, 8.5, 10.5, "rgba(0,0,0,0)", "rgba(255,245,215,.55)");
  }

  // Brass running board, handrail & lower footplate trim
  line(ctx, [x + 20, 578.5, x + 214, 578.5], "rgba(255,240,200,.42)", 1);
  line(ctx, [x + 20, 580, x + 214, 580], PAL.brass, 2.5);
  line(ctx, [x + 24, 606, x + 208, 606], PAL.brassDeep, 2);
  [36, 96, 156, 206].forEach((px) => {
    ell(ctx, x + px, 580, 2.2, 2.2, "#fff3cc");
  });

  // Brass builder's nameplate centered on the boiler flank
  rr(ctx, x + 90, 587, 32, 11, 4, "#1a2042", PAL.brass);
  line(ctx, [x + 95, 592.5, x + 117, 592.5], "rgba(255,235,185,.65)", 1.4);

  // Warm radial headlamp cone & beveled brass lantern housing
  ctx.save();
  const beam = ctx.createLinearGradient(x + 218, 590, x + 315, 590);
  beam.addColorStop(0, "rgba(255,242,195,.34)");
  beam.addColorStop(0.55, "rgba(255,228,165,.11)");
  beam.addColorStop(1, "rgba(255,228,165,0)");
  ctx.beginPath();
  ctx.moveTo(x + 218, 583);
  ctx.lineTo(x + 315, 560);
  ctx.lineTo(x + 315, 624);
  ctx.lineTo(x + 218, 597);
  ctx.closePath();
  ctx.fillStyle = beam;
  ctx.fill();
  ctx.restore();

  glow(ctx, x + 216, 590, 48, "rgba(255,236,180,.72)");
  rr(ctx, x + 206, 581, 10, 18, 3, grad(ctx, 581, 599, "#f5d084", "#8a5820"), PAL.brassDeep);
  ell(ctx, x + 216, 590, 8, 9, "#fffbe2", PAL.brass);
  ell(ctx, x + 217, 590, 4.5, 5.5, "#ffffff");

  // Animated driving & trailing wheels with counterweights and brass axle hubs
  const wheels = [[42, 21], [96, 14], [132, 14], [180, 20]];
  wheels.forEach(([dx, r]) => {
    const cx = x + dx, cy = 640 - r, a = (time * 58) / r;
    ell(ctx, cx, cy, r, r, "#1d1f3b", PAL.brass);
    ell(ctx, cx, cy, r - 3.2, r - 3.2, "#13152a", "rgba(232,205,150,.45)");
    for (let i = 0; i < 3; i++) {
      const t = a + i * Math.PI / 3, dxr = Math.cos(t) * r * 0.76, dyr = Math.sin(t) * r * 0.76;
      line(ctx, [cx - dxr, cy - dyr, cx + dxr, cy + dyr], "rgba(232,205,150,.45)", 1.5);
    }
    // Rotating crankpin stud
    const px = cx + Math.cos(a) * r * 0.45, py = cy + Math.sin(a) * r * 0.45;
    ell(ctx, px, py, 2.2, 2.2, PAL.brass);
    ell(ctx, cx, cy, 4.5, 4.5, PAL.brassDeep, PAL.brass);
    ell(ctx, cx, cy, 2.2, 2.2, "#fff4d2");
  });

  // Synchronized brass-trimmed coupling rod connecting the middle bogie pair
  const rMid = 14, aMid = (time * 58) / rMid;
  const rx = Math.cos(aMid) * rMid * 0.45, ry = Math.sin(aMid) * rMid * 0.45;
  line(ctx, [x + 96 + rx, 626 + ry, x + 132 + rx, 626 + ry], "#b8becf", 3);
  line(ctx, [x + 96 + rx, 626 + ry, x + 132 + rx, 626 + ry], PAL.brass, 1.2);
}



export function drawStationDynamicLayer(ctx, width, height, time, state = {}) {
  const { s = 1, ox = 0, oy = 0 } = state;
  const left = -ox / s - 40, right = (width - ox) / s + 40;
  const span = right - left + 1100, x = left - 520 + ((time * 58) % span);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);

  // Breathing stars and one occasional shooting star.
  for (let i = 0; i < 14; i++) {
    const pulse = 0.5 + 0.5 * Math.sin(time * (0.6 + seed(i + 3)) + i * 2.4);
    sparkle(ctx, left + seed(i + 700) * (right - left), 25 + seed(i + 730) * 165, 2 + pulse * 4, `rgba(245,242,255,${0.2 + pulse * 0.65})`);
  }
  const shoot = (time % 13) / 1.1;
  if (shoot < 1) {
    const hx = left + (right - left) * 0.2 + shoot * 260, hy = 50 + shoot * 90;
    ctx.save(); ctx.globalAlpha = Math.sin(shoot * Math.PI);
    line(ctx, [hx - 70, hy - 24, hx, hy], "rgba(225,230,255,.55)", 1.4); glow(ctx, hx, hy, 14, "rgba(255,245,255,.9)");
    ctx.restore();
  }

  ctx.save(); ctx.globalCompositeOperation = "lighter";
  haze(ctx, x + 250, 598, 190, 0.24, "rgba(255,222,160,.36)");
  ctx.restore();
  drawCoach(ctx, x - 372); drawCoach(ctx, x - 172);
  drawEngine(ctx, x, time);

  // Steam that blooms and takes on a lilac tint as it fades.
  for (let i = 0; i < 14; i++) {
    const k = wrap(time * 0.26 + i / 14, 1);
    const px = x + 184 - k * 170 + Math.sin(time * 1.1 + i) * 8, py = 524 - k * 118;
    glow(ctx, px, py, 14 + k * 42, `rgba(232,226,255,${0.42 * (1 - k)})`);
  }

  for (let i = 0; i < 4; i++) {
    const mx = left + wrap(i * 310 + time * (6 + i * 2), right - left + 400) - 200;
    haze(ctx, mx, 628 + Math.sin(time * 0.35 + i) * 7, 180, 0.18, "rgba(205,200,255,.2)");
  }

  // Warm motes rising like tiny wishes.
  for (let i = 0; i < 16; i++) {
    const k = wrap(time * (0.035 + seed(i + 40) * 0.03) + seed(i + 60), 1);
    const mx = left + seed(i + 80) * (right - left) + Math.sin(time * 0.7 + i) * 18, my = 630 - k * 370;
    const a = Math.sin(k * Math.PI);
    glow(ctx, mx, my, 9, `rgba(${PAL.amber},${a * 0.55})`); ell(ctx, mx, my, 1.3, 1.3, `rgba(255,244,210,${a})`);
  }

  // Three depths of snowfall; the nearest flakes are soft and out of focus.
  for (let i = 0; i < 66; i++) {
    const depth = i % 3, r = 0.7 + depth * 0.75;
    const sx = left + wrap(seed(i + 10) * (right - left) + time * (5 + depth * 4) + Math.sin(time * 0.9 + i) * (6 + depth * 5), right - left);
    const sy = 140 + ((seed(i + 90) * 500 + time * (11 + depth * 9)) % 500);
    const fade = Math.min(1, (sy - 140) / 60, (640 - sy) / 60);
    if (i % 11 === 0) glow(ctx, sx, sy, 8, `rgba(240,244,255,${0.55 * fade})`);
    else ell(ctx, sx, sy, r, r, `rgba(246,248,255,${(0.35 + depth * 0.2) * fade})`);
  }

  ctx.globalCompositeOperation = "lighter";
  for (let lx = left + 125, i = 0; lx < right; lx += 620, i++) {
    const flicker = Math.sin(time * 2.3 + i) * 0.6 + Math.sin(time * 5.7 + i * 3) * 0.4;
    glow(ctx, lx, 282, 62 + flicker * 4, `rgba(255,190,100,${0.22 + flicker * 0.05})`);
  }
  ctx.restore();
}
export function drawStationStallSign(ctx, x, y, width, label) {
  const mid = x + width / 2;
  const h = 34;

  // 1. Layered Ethereal Amber Halo & Soft Downward Cast Light
  glow(ctx, mid, y + 17, width * 0.72, `rgba(${PAL.amber}, 0.24)`);
  glow(ctx, mid, y + 21, width * 0.42, "rgba(255, 224, 155, 0.18)");

  // 2. Sculpted Suspension Chains, Brass Rosettes & Acorn Finials
  [x + 22, x + width - 22].forEach((cx, idx) => {
    const dir = idx === 0 ? -1 : 1;

    // Vertical suspension rod + fine wrought-iron scroll curl
    line(ctx, [cx, y - 15, cx, y + 1], "#2a243d", 2.2);
    line(ctx, [cx - 0.5, y - 14, cx - 0.5, y], PAL.brassDeep, 1.1);
    ell(ctx, cx + dir * 4.5, y - 6, 4.5, 4.5, "rgba(0,0,0,0)", PAL.brassDeep, 1.3);

    // Upper ceiling/canopy mount rosette
    ell(ctx, cx, y - 15, 3.6, 3.6, PAL.brassDeep);
    ell(ctx, cx, y - 15, 2.2, 2.2, PAL.brass);
    ell(ctx, cx - 0.6, y - 15.6, 0.8, 0.8, "#fff2c6");

    // Top collar ring where chain meets the sign bezel
    rr(ctx, cx - 2.5, y - 2.5, 5, 4, 1.5, PAL.brass, "#4a3314");

    // Bottom decorative brass drop finial beneath the plaque
    line(ctx, [cx, y + h, cx, y + h + 4.5], PAL.brassDeep, 1.6);
    ell(ctx, cx, y + h + 5.5, 2.2, 3, PAL.brass);
    ell(ctx, cx - 0.5, y + h + 4.8, 0.7, 1, "#fff2c6");
  });

  // Top center crest ornament (subtle crown bead)
  ell(ctx, mid, y - 1.5, 4.5, 2.4, PAL.brassDeep);
  ell(ctx, mid, y - 2, 2.4, 2.4, PAL.brass);
  ell(ctx, mid - 0.6, y - 2.6, 0.8, 0.8, "#fff3cc");

  // 3. Outer Cast-Brass Bezel & Drop Shadow
  rr(ctx, x, y + 1.5, width, h, 17, "rgba(14, 13, 30, 0.55)");
  rr(ctx, x, y, width, h, 17, grad(ctx, y, y + h, "#684f7d", "#1e1938"), PAL.brass);

  // Specular rim catchlight along the upper brass curve
  line(ctx, [x + 18, y + 0.8, x + width - 18, y + 0.8], "rgba(255, 242, 196, 0.65)", 1.1);

  // 4. Recessed Vitreous Enamel Face & Double Filigree Border
  rr(ctx, x + 3, y + 3, width - 6, h - 6, 14, grad(ctx, y + 3, y + h - 3, "#4c3963", "#1b1634"), "rgba(42, 28, 18, 0.7)");
  // Inner warm gilt hairline frame
  rr(ctx, x + 5, y + 5, width - 10, h - 10, 12, "rgba(0,0,0,0)", "rgba(255, 224, 165, 0.48)");

  // Subtle internal warm lantern sheen across the enamel center
  const innerSheen = ctx.createRadialGradient(mid, y + 17, 4, mid, y + 17, width * 0.42);
  innerSheen.addColorStop(0, "rgba(255, 210, 135, 0.16)");
  innerSheen.addColorStop(1, "rgba(255, 210, 135, 0)");
  ctx.fillStyle = innerSheen;
  ctx.fillRect(x + 8, y + 6, width - 16, h - 12);

  // 5. Celestial End-Cap Star Medallions & Flanking Micro-Beads
  [x + 17, x + width - 17].forEach((sx, idx) => {
    const inward = idx === 0 ? 1 : -1;
    // Soft aura behind each star
    glow(ctx, sx, y + 17, 9, `rgba(${PAL.amber}, 0.35)`);
    sparkle(ctx, sx, y + 17, 5.4, "#ffebb8");
    ell(ctx, sx, y + 17, 1.2, 1.2, "#ffffff");
    // Tiny flanking gilt dots & hairline accent toward the text
    ell(ctx, sx + inward * 7.5, y + 17, 1.1, 1.1, "rgba(255, 222, 155, 0.75)");
    line(ctx, [sx + inward * 10.5, y + 17, sx + inward * 15, y + 17], "rgba(255, 222, 155, 0.38)", 0.9);
  });

  // 6. Fresh Snow Pillow Resting Along the Top Rim
  snowCap(ctx, x + 15, x + width - 15, y + 1, 4.2);

  // 7. Luminous Engraved Serif Typography
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold 13.5px ${SERIF}`;

  // Crisp dark engraved shadow beneath the gold leaf
  ctx.fillStyle = "rgba(16, 12, 30, 0.85)";
  ctx.fillText(label, mid, y + 18.8, width - 56);

  // Warm glowing cream-gold lettering
  ctx.fillStyle = "#fff5d4";
  ctx.shadowColor = `rgba(${PAL.amber}, 0.95)`;
  ctx.shadowBlur = 9;
  ctx.fillText(label, mid, y + 17.6, width - 56);
  ctx.restore();
}
