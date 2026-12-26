import { ell, rr, poly, line, glow, grad, snowCap } from "./canvasPrimitives.js";

const seed = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const TAU = Math.PI * 2;
const LANTERNS = [-250, 315, 770];

function range(ctx, left, right, peaks, base, fill, rim) {
  const w = right - left;
  const pts = peaks.map(([f, y]) => [left + w * f, y]);
  poly(ctx, [[left, base], ...pts, [right, base]], fill);
  // Moonlit snow on each summit, following the two adjoining slopes.
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i], a = pts[i - 1], b = pts[i + 1];
    if (py > a[1] || py > b[1]) continue;
    const l = [px + (a[0] - px) * 0.32, py + (a[1] - py) * 0.32];
    const r = [px + (b[0] - px) * 0.3, py + (b[1] - py) * 0.3];
    poly(ctx, [l, [px, py], r, [px + (r[0] - px) * 0.45, r[1] - 12], [px + 3, r[1] + 2], [px + (l[0] - px) * 0.4, l[1] - 10]], rim);
    line(ctx, [l[0], l[1], px, py, r[0], r[1]], "rgba(240,246,255,.7)", 1.2);
  }
}
function tree(ctx, x, y, h, chinar) {
  ctx.save();

  // 1. Soft Snow-Drift Grounding & Moonlight Rim
  const wScale = Math.max(0.75, h / 46);
  ell(ctx, x, y + 1.2, 13 * wScale, 2.6, "rgba(15, 20, 42, 0.52)");
  ell(ctx, x, y + 0.5, 10.5 * wScale, 2, "#b5c7e6");

  if (chinar) {
    // --- KASHMIRI CHINAR (Sculpted Trunk, Amber-Frost Canopy & Hanging Lantern) ---
    const trunkTop = y - h * 0.64;

    // Tapered gnarled trunk with subtle root flare
    poly(
      ctx,
      [
        [x - 2.6 * wScale, y],
        [x - 1.3 * wScale, trunkTop],
        [x + 1.3 * wScale, trunkTop],
        [x + 2.6 * wScale, y],
      ],
      grad(ctx, trunkTop, y, "#342b42", "#171c2e")
    );
    // Moonlit bark highlight & fork branches
    line(ctx, [x - 0.8 * wScale, y - 2, x - 0.4 * wScale, trunkTop + 2], "rgba(185, 205, 240, 0.25)", 0.9);
    line(ctx, [x, y - h * 0.44, x - 7.5 * wScale, y - h * 0.62], "#242238", 1.7);
    line(ctx, [x, y - h * 0.5, x + 7.5 * wScale, y - h * 0.68], "#242238", 1.5);

    // Layered ethereal foliage clouds (deep twilight indigo -> frosted sage & amber)
    const canopy = [
      [-6.5, 0.54, 11.5, 7.6, "#17273b", "#223852"],
      [6.8, 0.60, 10.5, 7.0, "#192b40", "#27405c"],
      [-4.2, 0.72, 9.2, 6.2, "#1f344d", "#324d6e"],
      [3.8, 0.79, 8.2, 5.6, "#243b57", "#3b597d"],
      [0, 0.88, 6.8, 4.6, "#2c4666", "#4b6d94"],
    ];

    canopy.forEach(([ox, hy, rx, ry, cDark, cLight]) => {
      const cx = x + ox * wScale;
      const cy = y - h * hy;
      const rX = rx * wScale;
      const rY = ry * wScale;

      ell(ctx, cx, cy, rX, rY, grad(ctx, cy - rY, cy + rY, cLight, cDark));
      // Soft frost-kissed upper crescent on each bough cluster
      ell(ctx, cx - rX * 0.12, cy - rY * 0.45, rX * 0.72, rY * 0.36, "rgba(218, 232, 255, 0.22)");
    });

    // Curated Decor: Warm Brass Paper Lantern suspended from the lower bough
    const lx = x - 6.8 * wScale;
    const ly = y - h * 0.46;
    line(ctx, [lx, y - h * 0.58, lx, ly - 1.6], "rgba(235, 200, 130, 0.6)", 0.7);
    glow(ctx, lx, ly, 9, "rgba(255, 198, 92, 0.34)");
    ell(ctx, lx, ly, 1.5, 2.1, "#ffd978");
    ell(ctx, lx, ly, 0.7, 1.1, "#fff8db");

    // Curated Decor: Fallen autumn-frost leaves & tiny snow-stone at the base
    ell(ctx, x + 4.5 * wScale, y + 0.4, 2.2, 1.1, "#626d8a");
    [
      [-5.5, 0.6, "#d98a4e"],
      [-3.2, 1.1, "#c46d45"],
      [2.8, 0.9, "#e3a65b"],
    ].forEach(([dx, dy, col]) => ell(ctx, x + dx * wScale, y + dy, 1.1, 0.55, col));

    ctx.restore();
    return;
  }

  // --- HIMALAYAN PINE (Tiered Boughs, Snow Drapes & Warm Fairy Twinkles) ---
  // Visible dark timber trunk anchor
  poly(
    ctx,
    [
      [x - 2.1 * wScale, y + 0.5],
      [x - 0.9 * wScale, y - h * 0.35],
      [x + 0.9 * wScale, y - h * 0.35],
      [x + 2.1 * wScale, y + 0.5],
    ],
    "#1c1829"
  );

  // 4 sculpted, softly curving tiers instead of rigid triangles
  const tiers = [
    { base: 0.05, tip: 0.46, half: 14.5, cTop: "#24435c", cBot: "#122336" },
    { base: 0.27, tip: 0.66, half: 11.8, cTop: "#2b4f6b", cBot: "#15283d" },
    { base: 0.48, tip: 0.84, half: 9.0, cTop: "#335c7a", cBot: "#192f47" },
    { base: 0.68, tip: 1.0, half: 6.0, cTop: "#3d6b8c", cBot: "#1e3752" },
  ];

  tiers.forEach(({ base, tip, half, cTop, cBot }) => {
    const by = y - h * base;
    const ty = y - h * tip;
    const hw = half * wScale;

    // Main needle tier with subtle upward bough sweep
    poly(
      ctx,
      [
        [x - hw, by],
        [x - hw * 0.45, by - (by - ty) * 0.38],
        [x, ty],
        [x + hw * 0.45, by - (by - ty) * 0.38],
        [x + hw, by],
        [x, by - 1.6],
      ],
      grad(ctx, ty, by, cTop, cBot)
    );

    // Moonlit snow mantle resting on the upper-left slope of each bough
    poly(
      ctx,
      [
        [x, ty],
        [x - hw * 0.72, by - (by - ty) * 0.22],
        [x - hw * 0.32, by - (by - ty) * 0.42],
        [x + hw * 0.28, by - (by - ty) * 0.52],
      ],
      grad(ctx, ty, by, "rgba(255, 255, 255, 0.92)", "rgba(186, 208, 240, 0.75)")
    );
  });

  // Curated Decor: Delicate Starlight Frost Tip & Warm Ember Fairy Lights
  glow(ctx, x, y - h, 6, "rgba(215, 235, 255, 0.45)");
  ell(ctx, x, y - h, 1.1, 1.1, "#ffffff");

  [
    [-4.8, 0.22, "#ffd573"],
    [3.6, 0.36, "#ffb85c"],
    [-2.4, 0.56, "#ffe49e"],
    [2.1, 0.72, "#ffd573"],
  ].forEach(([fx, fy, col]) => {
    const px = x + fx * wScale;
    const py = y - h * fy;
    glow(ctx, px, py, 4.5, "rgba(255, 205, 105, 0.38)");
    ell(ctx, px, py, 0.85, 0.85, col);
  });

  ctx.restore();
}

// Ethereal Kashmiri dressing for cottage(). Paste BELOW your cottage code,
// then call cottageEthereal(ctx, x, y, scale, t) instead of cottage(...).
const COTTAGE_SIZE = 1;
const GRANDEUR = 1.7;
const K = {
  walnut: "#5b3a35",
  gold: "#e8bd68",
  lapis: "#426da0",
  ivory: "#fff0cf",
  madder: "#a83d48",
  crimson: "#b52b43",
  teal: "#4d9b91",
  saffron: "#e49a35",
};

// Self-contained Kashmiri winter house. Paste BELOW your existing cottage code.
// It replaces cottage() and cottageEthereal(); needs none of your helpers.
(() => {
  // Keep each cottage within its shoreline slot at the default camera scale.
  // The former 2.6x size made adjacent houses collide on typical view widths.
  const SIZE = 1.65;
  const BASE = { ivory: "#f3ead6", gold: "#d9ae5b", saffron: "#e8952f", crimson: "#9c2a2f",
    madder: "#c2483c", teal: "#1f6f72", lapis: "#233a6c", walnut: "#4a2a1e",
    umber: "#2c1812", snow: "#f7f4ec", shade: "#c9d3e4" };

  // wall, trim band, shutters, deep accent, tree leaves, balcony, chimney positions
  const LOOKS = [
    { wall: "#94563f", trim: "#233a6c", accent: "#1f6f72", deep: "#9c2a2f", leaf: ["#9c2a2f", "#c2483c", "#e8952f"], balcony: true, chim: [-18, 18] },
    { wall: "#e6d3ae", trim: "#1f6f72", accent: "#233a6c", deep: "#1d5560", leaf: ["#d9ae5b", "#e8952f", "#f0c766"], balcony: false, chim: [18] },
    { wall: "#8e4a55", trim: "#4f2d5c", accent: "#5b7a4a", deep: "#6d2344", leaf: ["#c96a7c", "#e3a0a8", "#9c3d58"], balcony: true, chim: [-18] },
    { wall: "#4f6272", trim: "#7c1f2b", accent: "#d08a32", deep: "#24415e", leaf: ["#2f5d50", "#4f7f68", "#dfe8ee"], balcony: false, chim: [-18, 18] },
  ];
  const seen = new Map(); // each new position gets the next look

  function draw(ctx, x, y, scale = 1, t = 0, look) {
    const key = Math.round(x) + "," + Math.round(y);
    if (!seen.has(key)) seen.set(key, seen.size);
    const v = LOOKS[(look ?? seen.get(key)) % LOOKS.length];
    const K = { ...BASE, lapis: v.trim, teal: v.accent, crimson: v.deep };
    const paint = (fill, edge, w = 0.5) => {
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
    };
    const ell = (px, py, rx, ry, fill) => {
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, 7); paint(fill);
    };
    const poly = (p, fill, edge) => {
      ctx.beginPath(); p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
      ctx.closePath(); paint(fill, edge);
    };
    const line = (p, color, w) => {
      ctx.beginPath(); p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
      paint(null, color, w);
    };
    const box = (a, b, w, h, fill, edge) =>
      poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], fill, edge);
    const glow = (px, py, r, rgb, a) => {
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ell(px, py, r, r, g);
    };
    const flower = (px, py, r, petal, heart, n = 6) => {
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n;
        ell(px + Math.cos(a) * r, py + Math.sin(a) * r, r * 0.65, r * 0.65, petal);
      }
      ell(px, py, r * 0.55, r * 0.55, heart);
    };
    const curve = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n, v = 1 - u;
      return [0, 1].map((k) => v * v * a[k] + 2 * u * v * c[k] + u * u * b[k]);
    });
    const arch = (cx, top, w, h, fill) => {
      const l = cx - w / 2, r = cx + w / 2, s = top + w * 0.55;
      ctx.beginPath(); ctx.moveTo(l, top + h); ctx.lineTo(l, s);
      ctx.quadraticCurveTo(l, top + w * 0.2, cx, top);
      ctx.quadraticCurveTo(r, top + w * 0.2, r, s);
      ctx.lineTo(r, top + h); ctx.closePath(); paint(fill, K.gold);
    };
    // Lit window with walnut lattice
    const win = (cx, top, w, h) => {
      glow(cx, top + h / 2, w * 1.5, "255,190,96", 0.35);
      arch(cx, top - 0.8, w + 1.8, h + 1.4, K.walnut);
      arch(cx, top, w, h, "#ffd98a");
      ctx.save(); ctx.clip();
      for (let d = -h; d <= w + h; d += 1.9) {
        const a = cx - w / 2 + d;
        line([[a, top], [a - h, top + h]], K.walnut, 0.28);
        line([[a - h, top], [a, top + h]], K.walnut, 0.28);
      }
      ctx.restore();
      box(cx - w / 2 - 1.4, top + h, w + 2.8, 1.2, K.snow);
    };

    const S = scale * SIZE;
    ctx.save();
    ctx.translate(x, y + 27 * scale);
    ctx.scale(S, S);
    ctx.translate(0, -27);
    ctx.lineCap = ctx.lineJoin = "round";

    // Halo and walnut-and-gilt arch
    glow(0, -4, 66, "255,232,196", 0.32);
    glow(-30, 8, 36, "190,176,235", 0.22);
    glow(30, 8, 36, "150,214,210", 0.22);
    [-1, 1].forEach((d) => {
      const p = curve([d * 49, 29], [d * 53, -38], [0, -51], 34);
      line(p, K.walnut, 3.2); line(p, K.gold, 1.5); line(p, K.lapis, 0.8);
      p.forEach(([a, b], i) => i % 3 === 1 && flower(a, b, 1.1, i % 2 ? K.ivory : K.madder, K.gold));
    });
    flower(0, -51, 2.6, K.crimson, K.gold, 8);

    // Snowbank
    ell(0, 31, 52, 7, "rgba(40,34,60,0.3)");
    ell(0, 29, 48, 5.5, K.shade);
    ell(0, 28, 36, 3.6, K.snow);

    // Chinar trees
    [-37, 37].forEach((tx) => {
      line([[tx, 28], [tx, 4]], K.walnut, 2.4);
      for (let i = 0; i < 80; i++) {
        const a = i * 2.4, r = Math.sqrt(i / 80);
        flower(tx + Math.cos(a) * r * 11, -2 + Math.sin(a) * r * 13, 1.1,
          v.leaf[i % 3], K.walnut, 5);
      }
    });

    // Chimneys and smoke
    v.chim.forEach((cx) => {
      box(cx - 2.6, -27, 5.2, 16, "#9a5a40", K.umber);
      box(cx - 3.4, -28.6, 6.8, 2.2, K.snow);
      for (let i = 0; i < 6; i++) {
        const p = (i + ((t * 0.22) % 1)) / 6;
        ell(cx + p * 8, -30 - p * 15, 1.3 + p * 3, 1 + p * 2, `rgba(236,232,240,${0.4 * (1 - p)})`);
      }
    });

    // Brick and timber walls
    box(-24, -8, 48, 35, v.wall, K.umber);
    for (let b = -6; b < 25; b += 1.7) line([[-23.5, b], [23.5, b]], "rgba(243,234,214,0.3)", 0.2);
    [-23, -11.5, 11.5, 23].forEach((b) => line([[b, -7], [b, 25]], K.walnut, 1.5));
    box(-25, 24, 50, 3.6, "#7d798c", "#3d394d");
    box(-25.5, 6.6, 51, 3.4, K.lapis, K.gold);
    for (let i = 0; i < 17; i++) flower(-22.8 + i * 2.85, 8.3, 0.7, i % 2 ? K.ivory : K.gold, K.crimson);
    [-17.5, 17.5].forEach((cx) => {
      win(cx, -5.5, 7, 10); win(cx, 12, 7, 10);
      [-6.6, 4.2].forEach((d) => {
        box(cx + d, 14, 2.4, 8, K.teal, K.umber);
        flower(cx + d + 1.2, 18, 0.55, K.gold, K.crimson);
      });
    });

    // Snow roof, carved fringe, icicles and eight-point star
    poly([[-32, -7], [-15, -22], [0, -31], [15, -22], [32, -7]], K.snow, K.shade);
    box(-31, -8.2, 62, 1.8, K.walnut, K.gold);
    for (let p = -29.5; p <= 30; p += 2.4) poly([[p - 1, -6.4], [p + 1, -6.4], [p, -3.7]], K.walnut);
    for (let p = -29; p <= 30; p += 4.8)
      poly([[p - 0.35, -4], [p + 0.35, -4], [p, -1.5 + Math.sin(p)]], "rgba(225,240,255,0.85)");
    flower(0, -20, 3.4, K.teal, K.gold, 8);
    flower(0, -20, 1.4, K.crimson, "#ffe3a0", 8);
    line([[0, -30], [0, -35]], K.gold, 0.8);
    ell(0, -33, 1.3, 1.3, K.gold);

    // Balcony, or one tall arched window
    if (v.balcony) {
      poly([[-13, -5], [0, -13.5], [13, -5]], K.snow, K.gold);
      box(-11.5, -5.4, 23, 14, K.walnut, K.umber);
      [-6.8, 0, 6.8].forEach((c) => win(c, -3.4, 4.8, 8.2));
      box(-12.5, 4.6, 25, 5, K.umber, K.gold);
      for (let p = -10.8; p <= 11; p += 2.7) arch(p, 5.3, 1.9, 3.7, K.crimson);
    } else {
      win(0, -5, 11, 13);
    }
    arch(0, 11, 13, 16, K.lapis);
    arch(0, 13, 9, 14, "#5a3222");
    line([[0, 15], [0, 27]], K.umber, 0.5);
    [-2.2, 2.2].forEach((d) => flower(d, 20, 0.8, K.gold, K.walnut));

    // Flower swags, dried chillies, lanterns
    [[-30, -13], [13, 30]].forEach(([a, b]) =>
      curve([a, -6], [(a + b) / 2, 3], [b, -6], 14).forEach(([p, q], i) =>
        flower(p, q, 0.62, i % 2 ? K.saffron : K.crimson, K.gold, 5)));
    [-23, 23].forEach((p) => {
      line([[p, -4], [p, 6]], K.ivory, 0.2);
      for (let i = 0; i < 9; i++)
        ell(p + (i % 2 ? 0.7 : -0.7), -2.8 + i, 0.45, 0.9, i % 3 ? "#a8231f" : "#c99a45");
    });
    [[-40, -23], [40, -23], [-30, -36], [30, -36], [-8.5, 9], [8.5, 9]].forEach(([p, q], i) => {
      const s = p + Math.sin(t + i) * 0.5;
      line([[p, q], [s, q + 5]], K.gold, 0.25);
      glow(s, q + 7.5, 7, "255,205,130", 0.45);
      ell(s, q + 7.5, 1.9, 2.4, i % 2 ? K.lapis : K.teal);
      flower(s, q + 7.5, 0.6, K.ivory, K.crimson);
      line([[s, q + 10], [s, q + 12.5]], K.crimson, 0.5);
    });

    // Carpet path
    poly([[-5.5, 28], [5.5, 28], [10, 37], [-10, 37]], K.crimson);
    poly([[-4.3, 29], [4.3, 29], [8, 36], [-8, 36]], K.lapis, K.gold);
    [30.5, 34].forEach((q) => flower(0, q, 1, K.ivory, K.madder, 8));

    // Samovar and kangri
    ell(-23, 30, 4, 4.4, "#c9784a");
    box(-25, 33.8, 4, 1.6, "#8c4a2a");
    box(-25.2, 24, 4.4, 2, "#c9784a", K.gold);
    line([[-19.5, 30], [-16.5, 29], [-16, 27]], K.gold, 0.9);
    flower(-23, 30, 0.8, K.gold, K.crimson);
    glow(22, 30, 9, "255,150,70", 0.55);
    line(curve([18, 30], [22, 20], [26, 30], 16), "#b98243", 0.9);
    poly([[17.4, 30], [26.6, 30], [24.8, 35], [19.2, 35]], "#b98243", "#6e4423");
    ell(22, 30, 4.4, 1.2, "#ef6b2e");

    // Saffron crocuses and drifting gold
    [-47, -43, -33, -14, 13, 31, 35, 44, 48].forEach((p, i) => {
      const q = 32 + (i % 3);
      line([[p, q + 3], [p, q]], "#4f7350", 0.4);
      [-0.85, 0.85, 0].forEach((d) => ell(p + d, q - 0.7, 0.75, 1.7, d ? "#7d5ba6" : "#a586cc"));
      line([[p, q - 1], [p + 0.3, q - 3]], "#e0541f", 0.25);
    });
    for (let i = 0; i < 28; i++) {
      const p = ((i * 47) % 97) - 48 + Math.sin(t * 0.5 + i) * 2;
      const q = 34 - ((i * 29 + t * 2.2) % 78);
      glow(p, q, 1.6, "255,216,140", 0.5 + 0.35 * Math.sin(t * 2 + i));
    }
    ctx.restore();
  }

  window.cottage = window.cottageEthereal = draw;
})();// Broken column of light on water: wider and fainter as it falls, with ethereal atmospheric sheen.
function reflection(ctx, x, y, len, strength) {
  if (len <= 0 || strength <= 0) return;
  ctx.save();

  // 1. Shoreline Waterline Kiss & Soft Vertical Bloom
  glow(ctx, x, y + 2, 16, `rgba(255, 224, 145, ${strength * 0.42})`);
  ell(ctx, x, y + 1, 9, 2.2, `rgba(255, 246, 214, ${strength * 0.65})`);
  ell(ctx, x, y + len * 0.35, 14 + len * 0.12, len * 0.42, `rgba(251, 191, 36, ${strength * 0.08})`);

  // 2. Additive Silk-Water Shimmer Ribbons
  ctx.globalCompositeOperation = "lighter";

  const step = 4.5;
  for (let i = 0; i * step < len; i++) {
    const k = (i * step) / len;
    const falloff = Math.pow(1 - k, 1.35);
    const py = y + i * step;

    // Organic current meander (smooth sine wave + subtle deterministic ripple jitter)
    const meander = Math.sin(k * 7.5 + x * 0.08) * (1.8 + k * 4.5);
    const jitter = (seed(x * 0.73 + i * 3.1) - 0.5) * (3.5 + k * 5);
    const cx = x + meander + jitter;

    // Outer ambient shimmer band (transitions from warm amber to cool moonlit lavender-gold)
    const outerHalf = 3.2 + seed(x + i * 1.7) * 5.5 + k * 7.5;
    const outerRgb = i % 3 === 0 ? "216, 226, 255" : i % 2 ? "245, 168, 56" : "253, 218, 112";
    const outerAlpha = strength * falloff * 0.52;

    line(
      ctx,
      [cx - outerHalf, py, cx + outerHalf, py],
      `rgba(${outerRgb}, ${outerAlpha})`,
      1.6 + k * 0.9
    );

    // Inner incandescent core thread (tighter, hotter, concentrated near the top)
    if (k < 0.78 && seed(x * 1.9 + i) > 0.22) {
      const innerHalf = outerHalf * (0.34 + seed(x + i * 5) * 0.2);
      const coreAlpha = strength * Math.pow(1 - k / 0.78, 1.6) * 0.85;
      line(
        ctx,
        [cx - innerHalf, py, cx + innerHalf, py],
        `rgba(255, 248, 225, ${coreAlpha})`,
        1.15
      );
    }

    // Curated Decor: Floating Starlight Glints & Hairline Ripple Rings
    if (i > 1 && i % 4 === 0 && seed(x * 2.3 + i) > 0.45) {
      const side = seed(x + i * 9) > 0.5 ? 1 : -1;
      const gx = cx + side * (outerHalf + 2.5 + seed(i) * 4);
      const gy = py + 1.2;

      // Delicate concentric water-ripple arc
      ell(ctx, gx, gy, 3.2 + k * 2, 0.9 + k * 0.4, `rgba(210, 226, 255, ${strength * falloff * 0.22})`);
      // Tiny diamond star-glint on the crest
      ell(ctx, gx, gy - 0.3, 0.85, 0.85, `rgba(255, 250, 232, ${strength * falloff * 0.85})`);
    }
  }

  // 3. Curated Decor: Drifting Diya / Lotus Candle Petal on the Current (for prominent reflections)
  if (len >= 36 && strength >= 0.35) {
    const dy = y + len * (0.42 + seed(x * 3.1) * 0.22);
    const dx = x + Math.sin(dy * 0.09) * 5 + (seed(x) - 0.5) * 6;

    ctx.globalCompositeOperation = "source-over";
    glow(ctx, dx, dy, 8, `rgba(255, 195, 85, ${strength * 0.45})`);
    // Subtle dark boat/leaf cradle + warm flame bead
    ell(ctx, dx, dy + 0.8, 2.6, 0.9, "#241c33");
    ell(ctx, dx, dy - 0.4, 0.95, 1.35, "#ffe48f");
    ell(ctx, dx, dy - 0.6, 0.45, 0.65, "#ffffff");
  }

  ctx.restore();
}
// Uses your existing helpers: ell, line, glow
function shikara(ctx, x, y, scale, lantern = false, t = 0) {
  const SIZE = 2; // overall size
  const C = { // natural-dye Kashmiri palette
    madder: "#6e1f2a", rose: "#a4525a", indigo: "#1f2f52", teal: "#2f5d5c",
    saffron: "#c27a2c", ivory: "#e9dcc0", zari: "#c9a66b", sage: "#77805a",
    walnut: "#2e1b12", walnutL: "#6a452c"
  };
  const sway = Math.sin(t * 0.0009) * 1.4;
  const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  const path = (d, fill, stroke, w = 0.4) => {
    const p = d instanceof Path2D ? d : new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(p); }
    return p;
  };
  const lin = (x0, y0, x1, y1, stops) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  };
  const clipped = (p, fn) => { ctx.save(); ctx.clip(p); fn(); ctx.restore(); };
  // fine badam motif, hand-embroidery weight
  const paisley = (px, py, s, a, col) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(s, s);
    path("M0 4C-4 3-4-2 0-3C3-4 3-7 1-8C6-6 6 3 0 4Z", null, col, 0.45);
    path("M0 2C-2 1.5-2-1 0-1.5C2-2 2.5-3.5 2.3-4.5C3.8-2 3 2 0 2Z", null, col, 0.3);
    for (let k = 0; k < 4; k++) ell(ctx, -0.6 + k * 0.5, 0.8 - k * 0.7, 0.3, 0.3, col);
    ctx.restore();
  };
  // embroidered vine with tiny blossoms
  const vine = (x0, x1, py, amp, col) => {
    let d = `M${x0} ${py}`;
    for (let px = x0; px < x1; px += 6)
      d += `q3 ${((px - x0) / 6) % 2 ? amp : -amp} 6 0`;
    path(d, null, col, 0.3);
    for (let px = x0 + 3, i = 0; px < x1; px += 6, i++)
      ell(ctx, px, py + (i % 2 ? -1 : 1), 0.55, 0.55, i % 2 ? C.rose : col);
  };
  // draped cloth: pleats painted as soft light and shadow inside the silhouette
  const cloth = (d, x0, x1, base, alpha, seed) => {
    const p = new Path2D(d);
    ctx.save(); ctx.globalAlpha = alpha;
    path(p, base);
    clipped(p, () => {
      const step = (x1 - x0) / 7;
      for (let i = -1; i < 8; i++) {
        const fx = x0 + i * step + rnd(seed + i) * 2 + sway;
        ctx.fillStyle = lin(fx, 0, fx + step, 0,
          ["rgba(15,5,8,0.5)", "rgba(255,238,215,0.28)", "rgba(15,5,8,0.5)"]);
        ctx.fillRect(fx, -56, step, 68);
      }
      ctx.fillStyle = lin(0, -52, 0, 6, ["rgba(10,5,10,0.55)", "rgba(10,5,10,0)", "rgba(255,200,130,0.18)"]);
      ctx.fillRect(x0 - 8, -56, x1 - x0 + 16, 68);
    });
    ctx.restore();
  };

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SIZE, scale * SIZE);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const hull = new Path2D("M-104-16C-86-3-68 3-44 4H46C70 3 88-5 108-22C97 2 76 14 48 17Q0 23-48 17C-76 14-94 3-104-16Z");

  // 1. Water: broken reflection and fine ripples
  ctx.save();
  ctx.translate(0, 35); ctx.scale(1, -0.65); ctx.globalAlpha = 0.2;
  path(hull, C.walnutL);
  for (let i = 0; i < 9; i++) line(ctx, [-34 + rnd(i) * 8, -10 - i * 5, 34 - rnd(i + 5) * 8, -10 - i * 5], "rgba(164,82,90,0.6)", 2);
  ctx.restore();
  for (let i = 0; i < 90; i++) {
    const py = 18 + rnd(i) * 30, w = 3 + rnd(i + 9) * 15;
    const px = (rnd(i + 4) - 0.5) * 200 + Math.sin(t * 0.0012 + i) * 3;
    line(ctx, [px - w / 2, py, px + w / 2, py],
      i % 3 ? "rgba(140,175,190,0.2)" : "rgba(235,200,145,0.24)", 0.35);
  }

  // 2. Shaded interior with walnut pinjrakari lattice
  const room = path("M-39 3V-50H39V3Z", lin(0, -50, 0, 3, ["#0f121f", "#2a2430", "#4a3128"]));
  glow(ctx, 0, -28, 34, "rgba(235,175,105,0.28)");
  clipped(room, () => {
    for (let k = -90; k <= 90; k += 6) {
      line(ctx, [k, -52, k + 30, 0], "rgba(201,166,107,0.16)", 0.35);
      line(ctx, [k, -52, k - 30, 0], "rgba(201,166,107,0.16)", 0.35);
    }
  });

  // 3. Posts
  [-39, 39].forEach(px => {
    ctx.fillStyle = lin(px - 1.6, 0, px + 1.6, 0, [C.walnut, "#96704a", C.walnut]);
    ctx.fillRect(px - 1.6, -50, 3.2, 54);
    for (let py = -44; py < 0; py += 7) paisley(px, py, 0.2, 0, C.zari);
  });

  // 4. Seating: pashmina-covered cushions
  path("M-37-6Q0-8 37-6L38 4H-38Z", lin(0, -8, 0, 4, [C.madder, "#3a0f17"]));
  vine(-36, 36, -1, 2, C.zari);
  [[-27, C.teal], [-15, C.saffron], [15, C.indigo], [27, C.rose]].forEach(([cx, col], i) => {
    const p = `M${cx - 6}-6Q${cx - 7}-12 ${cx - 5}-17Q${cx}-15.5 ${cx + 5}-17Q${cx + 7}-12 ${cx + 6}-6Q${cx}-7.5 ${cx - 6}-6Z`;
    path(p, col);
    path(p, lin(cx - 6, -17, cx + 6, -6, ["rgba(255,235,205,0.25)", "rgba(0,0,0,0)", "rgba(0,0,0,0.45)"]));
    paisley(cx, -11, 0.55, i % 2 ? -0.5 : 0.5, C.ivory);
  });

  // 5. Copper samovar and two kahwa cups
  path("M-5-6h10l-2-3C8-13 6-19 3-21h-6C-6-19-8-13-3-9Z",
    lin(-6, 0, 6, 0, ["#4a2314", "#c98a55", "#f0c99a", "#8a4a28", "#3d1c10"]));
  path("M-5-15Q-10-16-9-21M5-12Q10-14 8-19M-3-21Q0-25 3-21M0-24v-2", null, "#a9744a", 0.8);
  vine(-5, 5, -14, 1.2, "#f2d3a6");
  [-10, 10].forEach(cx => path(`M${cx - 1.8}-9h3.6l-.7 3h-2.2Z`, C.ivory));

  // 6. Curtains: gossamer voile behind, embroidered wool-silk in front
  [[-40, 1], [40, -1]].forEach(([px, d], side) => {
    const X = v => px + d * v, s = sway * d;
    const span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
    cloth(`M${X(0)}-50H${X(38)}C${X(34 + s)}-34 ${X(22)}-22 ${X(8)}-17C${X(20 + s)}-10 ${X(24 + s)}-2 ${X(29 + s)} 6Q${X(12)} 2 ${X(-2)} 7V-20Z`,
      ...span(0, 38), C.ivory, 0.22, side + 2);
    const main = `M${X(-2)}-50H${X(22)}C${X(20 + s)}-34 ${X(12)}-23 ${X(5)}-18C${X(10 + s)}-11 ${X(13 + s)}-2 ${X(16 + s)} 7Q${X(6)} 4 ${X(-4)} 8V-19Z`;
    cloth(main, ...span(-4, 22), C.madder, 0.96, side + 11);
    path(`M${X(22)}-50C${X(20 + s)}-34 ${X(12)}-23 ${X(5)}-18C${X(10 + s)}-11 ${X(13 + s)}-2 ${X(16 + s)} 7`,
      null, C.zari, 0.9);
    ctx.setLineDash([0.4, 1.8]);
    path(`M${X(20)}-50C${X(18 + s)}-35 ${X(10)}-24 ${X(3)}-19C${X(8 + s)}-11 ${X(11 + s)}-2 ${X(14 + s)} 6`,
      null, C.ivory, 0.8);
    ctx.setLineDash([]);
    [[5, -43], [13, -39], [6, -31], [4, -8], [8, 0]].forEach(([u, v], i) =>
      paisley(X(u), v, 0.45, d * (i % 2 ? -0.4 : 0.5), "rgba(220,188,128,0.75)"));
    // twisted cord and silk tassel
    path(`M${X(-2)}-20Q${X(2)}-16 ${X(7)}-19`, null, C.zari, 1.1);
    for (let k = -4; k <= 4; k++)
      line(ctx, [X(4), -17, X(4) + k * 0.45 + s, -5 + rnd(k + 7) * 2], k % 2 ? C.zari : C.saffron, 0.25);
    ell(ctx, X(4), -16.5, 1.1, 1.4, C.zari);
  });

  // 7. Roof: low curved canopy with embroidered valance
  const roof = path("M-52-53C-36-56-30-68 0-69C30-68 36-56 52-53Q0-50-52-53Z",
    lin(0, -69, 0, -51, ["#8d3540", C.madder, "#2f0c13"]), C.zari, 0.5);
  clipped(roof, () => {
    for (let px = -42; px <= 42; px += 10.5) paisley(px, -58, 0.65, px / 70, "rgba(220,188,128,0.7)");
  });
  path("M-31-63Q0-67 31-63", null, C.zari, 0.5);
  path("M-2-69q-1-3 2-4q3 1 2 4ZM0-73v-4", C.zari, C.zari, 0.6);
  let val = "M-50-53H50V-48";
  for (let px = 50; px > -50; px -= 10) val += `q-5 6-10 0`;
  path(val + "Z", lin(0, -53, 0, -44, [C.indigo, "#111a30"]), C.zari, 0.35);
  vine(-48, 48, -49.5, 2, C.zari);
  for (let px = -50; px <= 50; px += 2.5)
    line(ctx, [px, -46, px + sway * 0.3, -43.5 + rnd(px) * 1.2], "rgba(201,166,107,0.6)", 0.25);
  path("M-51-54H51V-52H-51Z", C.walnut);

  // 8. Deodar hull: polished grain, carved and painted band
  path(hull, lin(0, -12, 0, 21, ["#805538", "#4a2c1b", "#170c07"]));
  clipped(hull, () => {
    for (let i = 0; i < 55; i++) {
      const gy = -18 + i * 0.75;
      path(`M-108 ${gy}C-50 ${gy + 7 + rnd(i) * 3} 50 ${gy + 7 + rnd(i + 3) * 3} 112 ${gy - 5}`,
        null, rnd(i + 1) > 0.5 ? "rgba(20,8,3,0.3)" : "rgba(196,146,98,0.2)", 0.3);
    }
    vine(-72, 72, 12, 3.4, "rgba(214,178,118,0.75)");
    for (let px = -60; px <= 60; px += 20) paisley(px, 12, 0.5, 1.2, "rgba(214,178,118,0.8)");
  });
  path("M-104-16C-86-3-68 3-44 4H46C70 3 88-5 108-22", null, "#b8895a", 1.1);
  path("M-84 5Q-48 10 0 10Q54 10 88 0", null, C.zari, 0.4);
  line(ctx, [-76, 19, 76, 19], "rgba(235,205,160,0.22)", 0.6);

  // Heart-shaped paddle
  line(ctx, [-52, -2, -83, 20], C.walnutL, 1.2);
  path("M-82 19C-89 17-95 22-96 29C-89 30-82 27-82 19Z", lin(-96, 19, -82, 29, ["#4a2c1b", "#9a6c45"]));

  // 9. Brass lantern with soft reflected light
  if (lantern) {
    path("M90-10C93-30 85-38 77-32v4", null, "#8d6a3c", 0.8);
    glow(ctx, 77, -22, 30, "rgba(245,180,85,0.3)");
    path("M74.5-28h5l1.5 8l-4 4l-4-4Z", "rgba(250,220,160,0.9)", "#6d4c25", 0.7);
    path("M77-28v12M74 -22q3 3 6 0", null, "#6d4c25", 0.35);
    for (let i = 0; i < 8; i++)
      line(ctx, [73 + rnd(i) * 4, 22 + i * 3, 79 + rnd(i + 2) * 4, 22 + i * 3], `rgba(245,190,100,${0.4 - i * 0.04})`, 0.6);
  }

  // 10. A few fallen chinar leaves on the water
  [[-70, 32, 0.4], [58, 37, -0.7], [20, 43, 1.9]].forEach(([lx, ly, a]) => {
    ctx.save(); ctx.translate(lx + sway, ly); ctx.scale(0.55, 0.28); ctx.rotate(a);
    path("M0-7L2-3L6-5L5-1L8 1L3 2L4 6L0 4L-4 6L-3 2L-8 1L-5-1L-6-5L-2-3Z", "#9c4a24");
    ctx.restore();
  });

  ctx.restore();
}
function drawStallTrim(ctx, x, canopy) {
  ctx.save();

  // 1. Deep Atmospheric Frame & Carved Deodar Cedar Structure
  const frameGrad = ctx.createLinearGradient(x, 184, x, 655);
  frameGrad.addColorStop(0, "rgba(56, 31, 21, 0.78)");
  frameGrad.addColorStop(0.5, "rgba(38, 20, 15, 0.72)");
  frameGrad.addColorStop(1, "rgba(22, 12, 10, 0.85)");

  // Outer carved frame with subtle warm rim highlight
  rr(ctx, x, 184, 480, 471, 9, frameGrad, "#9e6b43");
  rr(ctx, x + 3, 187, 474, 465, 8, null, "rgba(243, 207, 122, 0.22)");

  // Inner twilight recess with warm hearth ambient glow
  const recessGrad = ctx.createLinearGradient(x, 191, x, 643);
  recessGrad.addColorStop(0, "rgba(18, 22, 42, 0.42)");
  recessGrad.addColorStop(0.6, "rgba(32, 22, 34, 0.26)");
  recessGrad.addColorStop(1, "rgba(75, 42, 22, 0.34)");
  rr(ctx, x + 7, 191, 466, 452, 7, recessGrad, "rgba(240, 200, 121, 0.65)");

  // 2. Turned Side Pilasters with Brass Capitals & Bases (Framing the Stall)
  [x + 11, x + 469].forEach((px) => {
    line(ctx, [px, 202, px, 640], "#6e4228", 5);
    line(ctx, [px - 1, 204, px - 1, 638], "rgba(230, 184, 106, 0.45)", 1.2);
    // Brass lotus rings & corner brackets
    [244, 274, 440, 634].forEach((ry) => {
      ell(ctx, px, ry, 4.2, 2.2, "#d9a04e");
      ell(ctx, px, ry - 0.5, 2.5, 1, "#fce5a6");
    });
  });

  // 3. Intricate Kashmiri Pinjrakari Lattice Frieze (y: 243 -> 274)
  rr(ctx, x + 15, 243, 450, 31, 3, "rgba(28, 16, 12, 0.45)", "rgba(226, 178, 112, 0.45)");
  line(ctx, [x + 17, 245.5, x + 463, 245.5], "rgba(243, 207, 122, 0.35)", 0.8);
  line(ctx, [x + 17, 271.5, x + 463, 271.5], "rgba(243, 207, 122, 0.35)", 0.8);

  for (let px = x + 18; px < x + 458; px += 24) {
    const cx = px + 12;
    const cy = 258.5;
    // Outer cedar & gold geometric weave
    line(ctx, [px, 246, cx, cy, px + 24, 246], "rgba(226, 178, 112, 0.65)", 1.2);
    line(ctx, [px, 271, cx, cy, px + 24, 271], "rgba(226, 178, 112, 0.65)", 1.2);
    // Inner octagonal star lattice
    poly(ctx, [
      [cx, cy - 8.5], [cx + 8.5, cy], [cx, cy + 8.5], [cx - 8.5, cy]
    ], "rgba(243, 207, 122, 0.14)", "rgba(243, 207, 122, 0.55)");
    // Gilded brass rosette stud at center
    ell(ctx, cx, cy, 2.4, 2.4, "#f0c879");
    ell(ctx, cx - 0.5, cy - 0.5, 1, 1, "#fff6d6");
  }

  // 4. Hand-Loomed Saffron & Canopy Tapestry Valance with Zari Embroidery
  for (let i = 0; i < 12; i++) {
    const px = x + 18 + i * 37;
    const mid = px + 18.5;
    const isSaffron = i % 2 === 1;
    const baseColor = isSaffron ? "#d9912f" : canopy;

    // Banner body & subtle inner shadow fold
    poly(ctx, [[px, 205], [px + 37, 205], [px + 37, 224], [mid, 237], [px, 224]], baseColor);
    poly(ctx, [[px + 2, 206], [px + 7, 206], [px + 7, 223], [px + 2, 223]], "rgba(18, 8, 6, 0.18)");

    // Fine gold zari border & embroidered lotus motif inside each pennant
    line(ctx, [px + 1.5, 223.5, mid, 235.5, px + 35.5, 223.5], "rgba(255, 236, 179, 0.7)", 1);
    poly(ctx, [
      [mid, 217], [mid + 4.5, 222.5], [mid, 228], [mid - 4.5, 222.5]
    ], isSaffron ? "rgba(125, 28, 42, 0.55)" : "rgba(243, 207, 122, 0.45)");
    ell(ctx, mid, 222.5, 1.4, 1.4, "#fff2c6");

    // Suspended brass bell & pearl droplet tassel
    line(ctx, [mid, 237, mid, 240.5], "#f0c879", 1.1);
    ell(ctx, mid, 241.5, 2.1, 2.8, "#f3cf7a");
    ell(ctx, mid, 244.8, 1.1, 1.4, "#fff8e1");
  }

  // Upper braided zari cord with miniature brass studs
  line(ctx, [x + 18, 211, x + 462, 211], "rgba(255, 235, 185, 0.75)", 1.6);
  line(ctx, [x + 18, 213.5, x + 462, 213.5], "rgba(168, 108, 42, 0.6)", 0.9);
  for (let bx = x + 36.5; bx < x + 460; bx += 37) {
    ell(ctx, bx, 211, 2, 2, "#ffe8a3");
  }

  // 5. Carved Cedar Eave, Frosted Scallops & Crystalline Icicles
  const eaveGrad = ctx.createLinearGradient(x, 182, x, 198);
  eaveGrad.addColorStop(0, "#75472b");
  eaveGrad.addColorStop(0.5, "#5c3722");
  eaveGrad.addColorStop(1, "#3b2113");
  rr(ctx, x + 6, 182, 468, 16, 4, eaveGrad, "#b88256");
  line(ctx, [x + 10, 185, x + 470, 185], "rgba(245, 210, 148, 0.4)", 1);

  for (let px = x + 6; px < x + 470; px += 26) {
    const sx = px + 13;
    // Layered carved wooden scallop with gold bead
    ell(ctx, sx, 198, 12.5, 6.2, "#4a2b19");
    ell(ctx, sx, 197.5, 9.5, 4.2, "#693e26");
    ell(ctx, sx, 199.5, 1.6, 1.6, "#e6b86a");

    // Translucent ice-blue icicle with moonlit specular highlight
    const h = 8 + seed(px) * 14;
    poly(ctx, [[sx - 2.2, 202], [sx + 0.5, 202 + h], [sx + 2.8, 202]], "rgba(205, 236, 252, 0.78)");
    line(ctx, [sx - 0.8, 202.5, sx + 0.3, 202 + h * 0.82], "rgba(255, 255, 255, 0.85)", 0.8);

    // Secondary delicate mini-icicle between scallops
    if (seed(px + 7) > 0.42 && px + 26 < x + 470) {
      const h2 = 4 + seed(px + 13) * 7;
      poly(ctx, [[px + 25, 199], [px + 26, 199 + h2], [px + 27.2, 199]], "rgba(218, 242, 255, 0.65)");
    }
  }

  // 6. Soft Moonlit Snow Cap with Frosted Rim Shimmer
  snowCap(ctx, x + 6, x + 474, 183, 7.5, "rgba(238, 246, 252, 0.94)");
  line(ctx, [x + 12, 182.5, x + 468, 182.5], "rgba(255, 255, 255, 0.75)", 1.1);

  ctx.restore();
}


function samovar(ctx, x) {
  ctx.save();

  // 1. Ethereal Ambient Halo & Warm Hearth Bloom
  glow(ctx, x, 258, 72, "rgba(255, 182, 74, 0.24)");
  glow(ctx, x, 260, 36, "rgba(255, 224, 150, 0.38)");

  // 2. Braided Brass Suspension Chain & Ornate Canopy Cap
  line(ctx, [x, 211, x, 232], "#8f6632", 2.4);
  line(ctx, [x - 0.5, 211, x - 0.5, 232], "#f4d799", 0.9);
  for (let cy = 214; cy <= 228; cy += 4.5) {
    ell(ctx, x, cy, 1.5, 2.2, "#e8c27a");
  }
  // Suspension ring & bell-shaped smoke cap
  ell(ctx, x, 232, 3.2, 3.2, "none", "#e8c27a");
  poly(
    ctx,
    [
      [x - 7, 238],
      [x - 3, 234],
      [x + 3, 234],
      [x + 7, 238],
    ],
    grad(ctx, 234, 238, "#fae1a8", "#8d5d28")
  );
  ell(ctx, x, 236, 5.5, 3, "#f7dca0");

  // 3. Stepped Crown Collar with Beaded Rim
  rr(ctx, x - 8.5, 238, 17, 6, 2.5, grad(ctx, 238, 244, "#d9a760", "#7c4c22"), "#5c3416");
  line(ctx, [x - 7, 240.5, x + 7, 240.5], "rgba(255, 244, 210, 0.65)", 1);
  for (let bx = x - 6; bx <= x + 6; bx += 3) {
    ell(ctx, bx, 243.5, 0.9, 0.9, "#ffe9b8");
  }

  // 4. Sculpted Handle & Curved Gooseneck Spout (Drawn behind/beside body)
  // Left scrolled ear-handle with ivory insulator grip
  line(ctx, [x - 13, 250, x - 23, 254, x - 22, 265, x - 13, 269], "#9e6d34", 3);
  line(ctx, [x - 13, 250, x - 22.5, 254, x - 21.5, 265, x - 13, 269], "#f6d794", 1.3);
  ell(ctx, x - 22.5, 259.5, 2.2, 4.2, "#fff5e0"); // Carved bone/wood heat grip

  // Right S-curved spout with collar & droplet glint
  line(ctx, [x + 12, 264, x + 20, 260, x + 24, 251], "#9e6d34", 3.4);
  line(ctx, [x + 12, 263.5, x + 19.5, 259.5, x + 23.5, 251], "#fae0a2", 1.5);
  ell(ctx, x + 14, 263, 2.6, 3.2, "#e8ba6e"); // Spout flange
  ell(ctx, x + 24.5, 253.5, 1.1, 1.6, "rgba(255, 242, 195, 0.85)"); // Golden chai glint

  // 5. Hand-Beaten Brass Urn Body (Layered Metallic Depth)
  const bodyGrad = grad(ctx, 242, 276, "#fbe1a6", "#7d491e");
  ell(ctx, x, 259, 15.5, 18, bodyGrad, "#5c3416");
  // Inner warm core glow & vertical specular highlight
  ell(ctx, x - 1, 259, 12.5, 15, "rgba(255, 196, 98, 0.18)");
  line(ctx, [x - 9, 247, x - 11.5, 259, x - 8.5, 271], "rgba(255, 250, 232, 0.55)", 1.8);
  // Subtle equator ribbing (chased brass bands)
  line(ctx, [x - 14.5, 253, x + 14.5, 253], "rgba(92, 52, 22, 0.55)", 1);
  line(ctx, [x - 14.5, 265, x + 14.5, 265], "rgba(92, 52, 22, 0.55)", 1);

  // 6. Artisanal Jaali Perforations (Diamond Lattice Glowing from Within)
  const lattice = [
    [0, -7],
    [-6, -3.5], [6, -3.5],
    [-9, 0], [0, 0], [9, 0],
    [-6, 3.5], [6, 3.5],
,
  ];
  lattice.forEach(([dx, dy], idx) => {
    const px = x + dx;
    const py = 259 + dy;
    const isCenter = idx === 4;
    glow(ctx, px, py, isCenter ? 7 : 4.5, "rgba(255, 175, 55, 0.45)");
    ell(ctx, px, py, isCenter ? 2.1 : 1.4, isCenter ? 2.1 : 1.4, "#ff9d2e");
    ell(ctx, px, py, isCenter ? 1.2 : 0.8, isCenter ? 1.2 : 0.8, "#fff7d6");
  });

  // 7. Curated Artisanal Decor: Miniature Hanging Brass Ghungroo Bells & Tassel
  [-11, 11].forEach((dx) => {
    line(ctx, [x + dx, 273, x + dx * 1.05, 279], "#d9a760", 1);
    ell(ctx, x + dx * 1.05, 280.5, 2, 2.2, "#fae0a2");
    ell(ctx, x + dx * 1.05, 281.5, 0.8, 0.8, "#6e3e18");
  });

  // 8. Pedestal Base & Finial Drop
  rr(ctx, x - 9.5, 276, 19, 5.5, 2.5, grad(ctx, 276, 281.5, "#9c6832", "#4e2a14"), "#3d200e");
  line(ctx, [x - 7.5, 277.5, x + 7.5, 277.5], "rgba(255, 226, 165, 0.5)", 1);
  // Central brass finial drop beneath base
  poly(
    ctx,
    [
      [x - 3, 281.5],
      [x + 3, 281.5],
      [x, 286],
    ],
    "#c9934b"
  );
  ell(ctx, x, 286.5, 1.4, 1.4, "#ffe7ad");

  ctx.restore();
}


export function drawDalLakeStaticLayer(ctx, width, height, state = {}) {
  const { s = 1, ox = 0, oy = 0, time = 0 } = state;
  const left = -ox / s - 80, right = (width - ox) / s + 80;
  const top = Math.min(0, -oy / s), bottom = Math.max(780, (height - oy) / s);
  const span = right - left;
  ctx.clearRect(0, 0, width, height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);

  // Sky
  const sky = grad(ctx, 0, 450, "#060b1c", "#6d7fa3");
  sky.addColorStop(0.3, "#0c1530");
  sky.addColorStop(0.55, "#132342");
  sky.addColorStop(0.78, "#244663");
  ctx.fillStyle = sky; ctx.fillRect(left, top, span, 470 - top);

  for (let i = 0; i < 28; i++) {
    const x = left + seed(i + 10) * span, y = 20 + seed(i + 50) * 220, r = 0.6 + seed(i + 100) * 1.3;
    ell(ctx, x, y, r, r, `rgba(232,240,255,${0.45 + seed(i + 130) * 0.5})`);
    if (i % 7 === 0) poly(ctx, [[x, y - 7], [x + 1.4, y - 1.4], [x + 7, y], [x + 1.4, y + 1.4], [x, y + 7], [x - 1.4, y + 1.4], [x - 7, y], [x - 1.4, y - 1.4]], "rgba(232,240,255,.7)");
  }

  // Crescent moon with layered halo
  const mx = right - 200, my = 96;
  glow(ctx, mx, my, 150, "rgba(148,180,230,.14)");
  glow(ctx, mx, my, 72, "rgba(205,226,255,.26)");
  glow(ctx, mx, my, 36, "rgba(240,246,255,.35)");
  ctx.beginPath();
  ctx.arc(mx, my, 23, -Math.PI / 2, Math.PI / 2);
  ctx.bezierCurveTo(mx + 10, my + 14, mx + 10, my - 14, mx, my - 23);
  ctx.fillStyle = "#eef2e6"; ctx.fill();

  // Aurora veil: S-curved ribbons, feathered by stacking widths.
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.lineCap = "round";
  [["94,234,212", 0.11, 118], ["167,139,250", 0.08, 166]].forEach(([rgb, a, y], b) => {
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(left, y + 30);
      ctx.bezierCurveTo(left + span * 0.28, y - 75 + b * 20, left + span * 0.5, y + 85, left + span * 0.68, y + 5);
      ctx.bezierCurveTo(left + span * 0.82, y - 50, left + span * 0.92, y - 10, right, y - 30);
      ctx.lineWidth = 60 - k * 14;
      ctx.strokeStyle = `rgba(${rgb},${a * 0.35})`;
      ctx.stroke();
    }
  });
  ctx.restore();

  // Pir Panjal ranges
  range(ctx, left, right, [[0, 350], [0.11, 222], [0.2, 330], [0.33, 196], [0.45, 345], [0.58, 250], [0.69, 340], [0.82, 214], [0.92, 318], [1, 260]], 450, "#56668f", "#d5def2");
  range(ctx, left, right, [[0, 390], [0.16, 310], [0.28, 395], [0.42, 296], [0.55, 404], [0.72, 318], [0.85, 400], [1, 332]], 450, "#324667", "#9fb2d4");

  // Far shore: treeline, cottages, mist
  rr(ctx, left, 434, span, 18, 0, "#162a3b");
  for (let i = 0, x = left; x < right; i++, x += 26 + seed(i) * 20) {
    tree(ctx, x, 446, 28 + seed(i + 60) * 34, i % 5 === 2);
  }
  const cottageSlots = 10;
  const cottageStep = span / cottageSlots;
  const cottages = Array.from({ length: cottageSlots }, (_, i) => [
    left + (i + 0.5) * cottageStep,
    Math.min(0.38, cottageStep * 0.78 / (106 * COTTAGE_SIZE)),
  ]);
  cottages.forEach(([x, k]) => cottageEthereal(ctx, x, 428, k, time));
  const mist = grad(ctx, 420, 470, "rgba(160,180,215,0)", "rgba(160,180,215,0)");
  mist.addColorStop(0.55, "rgba(170,190,222,.3)");
  ctx.fillStyle = mist; ctx.fillRect(left, 420, span, 50);

  // Water, reflections, then shore ice over them
  const water = grad(ctx, 450, 580, "#3d6680", "#08172f");
  water.addColorStop(0.3, "#1c5266");
  water.addColorStop(0.65, "#0f3150");
  ctx.fillStyle = water; ctx.fillRect(left, 450, span, 130);
  cottages.forEach(([x, k]) => reflection(ctx, x, 456, 42 * k + 8, 0.45));
  LANTERNS.forEach((x) => reflection(ctx, x, 470, 56, 0.75));

  const ice = "rgba(203,235,248,.22)";
  poly(ctx, [[left, 462], [left + span * 0.16, 468], [left + span * 0.22, 488], [left + span * 0.13, 500], [left + span * 0.18, 524], [left, 540]], ice);
  poly(ctx, [[left, 540], [left + span * 0.3, 527], [left + span * 0.44, 545], [left + span * 0.62, 532], [right, 546], [right, 566], [left, 566]], ice);
  poly(ctx, [[right, 458], [right - span * 0.09, 470], [right - span * 0.05, 486], [right, 490]], ice);
  for (let i = 0; i < 34; i++) {
    const x = left + seed(i + 200) * span, y = 538 + seed(i + 240) * 22;
    line(ctx, [x, y, x + 9, y + 4, x + 17, y + 1, x + 28, y + 6], "rgba(231,247,255,.34)", 0.8);
    line(ctx, [x + 9, y + 4, x + 6, y + 11], "rgba(231,247,255,.28)", 0.8);
  }
  // Frozen reeds and lotus pads along the near edge
  for (let i = 0; i < 16; i++) {
    const x = left + seed(i + 600) * span;
    ell(ctx, x + 12, 522, 13, 3.5, "rgba(148,190,196,.5)");
    for (let j = 0; j < 3; j++) {
      const tx = x + (j - 1) * 8, ty = 496 + seed(i * 3 + j) * 18;
      line(ctx, [x, 527, tx, ty], "rgba(190,220,226,.6)", 1.2);
      ell(ctx, tx, ty, 1.8, 4, "rgba(232,244,250,.75)");
    }
  }
  shikara(ctx, left + span * 0.08, 508, 0.55, true);
  shikara(ctx, left + span * 0.36, 494, 0.45, false);

  // Cedar and walnut deck
  const deck = grad(ctx, 566, 780, "#5c3722", "#3b2316");
  ctx.fillStyle = deck; ctx.fillRect(left, 566, span, bottom - 566);
  for (let row = 0, y = 584; y < bottom; row++, y += 20) {
    line(ctx, [left, y, right, y], "rgba(20,10,8,.55)", 2);
    line(ctx, [left, y + 2, right, y + 2], "rgba(214,160,104,.2)", 1);
    for (let x = left + seed(row) * 110; x < right; x += 110) line(ctx, [x, y - 18, x, y], "rgba(20,10,8,.45)", 1.5);
  }
// Moonlit Kashmiri floor: edge-to-edge silk carpet, pinjrakari moonlight, artisan still-lifes.
{
  const floorTop = 574;
  const H = Math.max(0, bottom - floorTop);
  const L = (typeof left !== "undefined" ? left : -760) - 4;
  const R = (typeof right !== "undefined" ? right : 760) + 4;
  const W = R - L;
  const s = Math.min(1.35, Math.max(0.55, H / 240));
  const half = Math.min(-L, R);
  const TAU = Math.PI * 2;

  // Five families only: indigo, madder, ivory, antique gold, celadon
  const INK = "#151d3b", LAKE = "#2c4d66", MADDER = "#5a1832", ROSE = "#853047";
  const BLUSH = "#cf8f91", IVORY = "#f1e8d4", GOLD = "#cfae72", SAGE = "#7d9c8c";
  const WALNUT = "#3b2117", COPPER = "#b8683f", CLEAR = "rgba(0,0,0,0)";

  const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const Y = (f) => floorTop + H * f;

  const petals = (x, y, n, r, pw, col, squash, turn = 0) => {
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, squash);
      ctx.rotate(turn + (i * TAU) / n);
      ell(ctx, r, 0, r * 0.62, pw, col);
      ctx.restore();
    }
  };
  const lotus = (x, y, r, outer = BLUSH, inner = IVORY) => {
    petals(x, y, 8, r * 0.6, r * 0.22, outer, 0.62);
    petals(x, y, 8, r * 0.38, r * 0.14, inner, 0.62, TAU / 16);
    ell(ctx, x, y, r * 0.2, r * 0.13, GOLD);
  };
  // Chinar leaf, the signature of Kashmiri craft
  const chinar = (x, y, r, col, turn, edge = GOLD) => {
    const radii = [1, .5, .82, .36, .66, .24, .3, .24, .66, .36, .82, .5];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.66);
    ctx.rotate(turn);
    poly(ctx, radii.map((k, i) => {
      const a = -Math.PI / 2 + (i * TAU) / 12;
      return [Math.cos(a) * r * k, Math.sin(a) * r * k];
    }), col, edge, 0.8);
    [0, -0.95, 0.95].forEach((a) =>
      line(ctx, [0, r * 0.2, Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7], edge, 0.6));
    line(ctx, [0, r * 0.2, r * 0.1, r * 0.55], edge, 1);
    ctx.restore();
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(L, floorTop, W, H);
  ctx.clip();

  // ---------- CARPET: every pixel of the floor ----------
  rr(ctx, L, floorTop, W, H, 0, grad(ctx, floorTop, bottom, "#431430", "#250a1e"));
  const frame = (i, fill, stroke, lw) =>
    rr(ctx, L + i * s, floorTop + i * s, Math.max(0, W - 2 * i * s), Math.max(0, H - 2 * i * s), 2, fill, stroke, lw);
  frame(3, MADDER, GOLD, 1.5);
  frame(8, INK, IVORY, 0.8);
  frame(30, ROSE, GOLD, 1.2);
  frame(36, grad(ctx, floorTop, bottom, "#652441", "#3d102d"), IVORY, 0.8);

  // Pearl guard stripes
  [5.5, 33].forEach((i) => {
    for (let x = L + i * s; x <= R - i * s; x += 9) {
      ell(ctx, x, floorTop + i * s, 1.2, 1.2, IVORY);
      ell(ctx, x, bottom - i * s, 1.2, 1.2, IVORY);
    }
  });
  // Main border: one continuous vine on all four sides
  const vine = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(len / (26 * s)));
    const nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
    for (let i = 0; i < n; i++) {
      const at = (t, o) => [x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o];
      const d = (i % 2 ? 4 : -4) * s;
      line(ctx, [...at(i / n, 0), ...at((i + .5) / n, d), ...at((i + 1) / n, 0)], SAGE, 1.2);
      const [x, y] = at((i + .5) / n, d * .4);
      if (i % 2) lotus(x, y, 8 * s);
      else chinar(x, y, 8 * s, COPPER, i);
    }
  };
  const a = 19 * s;
  vine(L + a, floorTop + a, R - a, floorTop + a);
  vine(L + a, bottom - a, R - a, bottom - a);
  vine(L + a, floorTop + a, L + a, bottom - a);
  vine(R - a, floorTop + a, R - a, bottom - a);
  [[L + a, floorTop + a], [R - a, floorTop + a], [L + a, bottom - a], [R - a, bottom - a]]
    .forEach(([x, y]) => { ell(ctx, x, y, 12 * s, 10 * s, INK, GOLD, 1.2); lotus(x, y, 13 * s, IVORY, BLUSH); });

  // Field: hand-knotted grain, fine jaal, alternating chinar and blossom
  const fx = L + 38 * s, fy = floorTop + 38 * s;
  const fw = Math.max(0, W - 76 * s), fh = Math.max(0, H - 76 * s);
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();
  ctx.globalAlpha = 0.07;
  for (let y = fy, i = 0; y < fy + fh; y += 2.5, i++)
    line(ctx, [fx, y, fx + fw, y], rnd(i) > .5 ? IVORY : "#0b0314", .8 + rnd(i + 9));
  const cw = 72, ch = 26 * s;
  for (let row = 0; row * ch <= fh + ch; row++) {
    for (let x = fx + (row % 2) * cw / 2, col = 0; x < fx + fw + cw; x += cw, col++) {
      const y = fy + row * ch;
      ctx.globalAlpha = 0.2;
      line(ctx, [x - cw / 2, y, x, y - ch, x + cw / 2, y, x, y + ch, x - cw / 2, y], GOLD, 0.7);
      ctx.globalAlpha = 0.34;
      if ((row + col) % 3 === 0) chinar(x, y, 9 * s, LAKE, (rnd(row * 31 + col) - .5) * 1.4);
      else petals(x, y, 5, 3.4, 1.5, IVORY, 0.7, row);
    }
  }
  ctx.restore();

  // Corner spandrels
  [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]]
    .forEach(([cx, cy, dx, dy]) => {
      const pts = [[cx, cy]];
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI / 2, k = 1 - .1 * Math.abs(Math.sin(t * 7));
        pts.push([cx + dx * Math.cos(t) * 140 * s * k, cy + dy * Math.sin(t) * 68 * s * k]);
      }
      poly(ctx, pts, INK, GOLD, 1.4);
      chinar(cx + dx * 40 * s, cy + dy * 25 * s, 22 * s, ROSE, dx * dy * -.8);
      lotus(cx + dx * 92 * s, cy + dy * 14 * s, 11 * s);
      lotus(cx + dx * 20 * s, cy + dy * 49 * s, 9 * s);
    });

  // Central toranj with finials
  const my = Y(0.5), mr = Math.min(70 * s, H * 0.3);
  const star = (rx, ry, n, fill, stroke, lw) => {
    const pts = [];
    for (let i = 0; i < n * 8; i++) {
      const t = (i / (n * 8)) * TAU, k = .9 + .1 * Math.abs(Math.cos(t * n / 2));
      pts.push([Math.cos(t) * rx * k, my + Math.sin(t) * ry * k]);
    }
    poly(ctx, pts, fill, stroke, lw);
  };
  glow(ctx, 0, my, mr * 3.8, "rgba(255, 228, 184, 0.15)");
  [-1, 1].forEach((d) => {
    line(ctx, [d * mr * 1.8, my, d * mr * 3, my], GOLD, 1);
    chinar(d * mr * 2.35, my, 22 * s, ROSE, d * Math.PI / 2);
    lotus(d * mr * 3.05, my, 10 * s);
  });
  star(mr * 1.92, mr, 16, GOLD, IVORY, 1.4);
  star(mr * 1.8, mr * .93, 16, INK, GOLD, 1);
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * TAU;
    chinar(Math.cos(t) * mr * 1.42, my + Math.sin(t) * mr * .73, mr * .17, SAGE, t + Math.PI / 2);
  }
  star(mr * 1.12, mr * .58, 12, ROSE, IVORY, 1);
  star(mr * .84, mr * .43, 12, LAKE, GOLD, 1);
  lotus(0, my, mr * .82, IVORY, BLUSH);
  lotus(0, my, mr * .34, GOLD, IVORY);

  // Moonlight through a pinjrakari lattice window, falling across the silk
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-110, floorTop);
  ctx.lineTo(110, floorTop);
  ctx.lineTo(Math.min(half, 330), bottom);
  ctx.lineTo(-Math.min(half, 330), bottom);
  ctx.closePath();
  ctx.clip();
  rr(ctx, -340, floorTop, 680, H, 0,
    grad(ctx, floorTop, bottom, "rgba(190, 208, 255, 0.17)", "rgba(190, 208, 255, 0.02)"));
  ctx.globalAlpha = 0.09;
  for (let x = -700; x < 700; x += 46) {
    line(ctx, [x, floorTop, x + H * 1.4, bottom], "#dfe8ff", 2);
    line(ctx, [x, floorTop, x - H * 1.4, bottom], "#dfe8ff", 2);
  }
  ctx.restore();

  // ---------- CURATED STILL-LIFES ----------
  const shadow = (x, y, rx, ry) => {
    ell(ctx, x, y, rx * 1.3, ry * 1.45, "rgba(10, 4, 20, 0.16)");
    ell(ctx, x, y, rx, ry, "rgba(10, 4, 20, 0.36)");
  };
  const place = (x, f, fn) => {
    ctx.save();
    ctx.translate(x, Y(f));
    ctx.scale(s, s);
    fn();
    ctx.restore();
  };
  const flame = (x, y) => {
    glow(ctx, x, y, 17, "rgba(255, 204, 120, 0.65)");
    ell(ctx, x, y, 1.7, 4, "#fff0bd");
  };

  const lantern = () => {
    glow(ctx, 0, 0, 96, "rgba(255, 186, 96, 0.24)");
    shadow(0, 2, 19, 5);
    rr(ctx, -13, -6, 26, 7, 2, GOLD, WALNUT, 1);
    poly(ctx, [[-11,-6],[-16,-24],[-10,-42],[10,-42],[16,-24],[11,-6]], "rgba(255, 199, 112, 0.8)", GOLD, 2);
    [-7, 0, 7].forEach((x) => line(ctx, [x, -41, x * 1.7, -24, x, -7], "#8a5d22", 1.1));
    line(ctx, [-15, -24, 15, -24], "#8a5d22", 1);
    flame(0, -20);
    poly(ctx, [[-14,-42],[-6,-50],[0,-60],[6,-50],[14,-42]], GOLD, WALNUT, 1);
    ell(ctx, 0, -64, 4, 4, CLEAR, GOLD, 1.5);
  };

  const seat = (d) => () => {
    shadow(0, 18, 86, 13);
    rr(ctx, -78, -2, 156, 23, 10, grad(ctx, -2, 21, "#2d665c", "#13322d"), GOLD, 1.4);
    line(ctx, [-70, 3, 70, 3], GOLD, .8);
    for (let x = -60; x <= 60; x += 20) chinar(x, 13, 7, COPPER, 0);
    const bolster = (x, y, w, c1, c2) => {
      rr(ctx, x - w / 2, y - 11, w, 22, 11, grad(ctx, y - 11, y + 11, c1, c2), GOLD, 1.2);
      [-.27, .27].forEach((k) => line(ctx, [x + w * k, y - 10, x + w * k, y + 10], IVORY, 1.6));
      lotus(x, y, 8);
      [-1, 1].forEach((e) => {
        const tx = x + e * (w / 2 + 2);
        ell(ctx, tx, y, 3, 6, GOLD);
        [-2, 0, 2].forEach((j) => line(ctx, [tx, y + 4, tx + j + e * 2, y + 15], GOLD, .8));
      });
    };
    bolster(-d * 40, -12, 62, "#bd5669", "#631730");
    bolster(-d * 2, -5, 38, "#eadbba", "#a58862");
    // Folded pashmina draped over the front edge
    poly(ctx, [[d*22,-4],[d*54,-4],[d*60,26],[d*30,29]], "#d9c6a5", GOLD, 1);
    [4, 17].forEach((y) => line(ctx, [d * 26, y, d * 57, y - 2], ROSE, 2));
    for (let x = 31; x < 60; x += 4) line(ctx, [d * x, 28, d * x, 34], IVORY, .8);
  };

  // Carved walnut chowki with copper samovar and kahwa
  const teaTable = () => {
    shadow(0, 17, 56, 11);
    [-36, 36].forEach((x) => rr(ctx, x - 5, -2, 10, 19, 3, WALNUT, GOLD, .8));
    ell(ctx, 0, 0, 52, 13, WALNUT, GOLD, 1);
    ell(ctx, 0, -4, 52, 13, "#673823", GOLD, 1.2);
    ell(ctx, 0, -4, 42, 10, CLEAR, "#2a140c", 1);
    for (let i = 0; i < 16; i++) ell(ctx, Math.cos(i * TAU / 16) * 46, -4 + Math.sin(i * TAU / 16) * 11, 1.2, 1, GOLD);
    poly(ctx, [[-17,-4],[-3,-4],[-6,-10],[1,-20],[-4,-30],[-16,-30],[-21,-20],[-14,-10]], grad(ctx, -30, -4, "#e9a06c", "#7b3a20"), GOLD, 1);
    line(ctx, [-20, -18, -28, -22, -30, -30], COPPER, 2.5);
    line(ctx, [0, -27, 8, -21, 0, -11], COPPER, 2);
    rr(ctx, -15, -35, 10, 5, 2, GOLD);
    ell(ctx, -10, -38, 2.5, 3, GOLD);
    [[13, -6], [30, -3]].forEach(([x, y]) => {
      ell(ctx, x, y + 2, 8, 2.4, GOLD);
      rr(ctx, x - 4, y - 7, 8, 8, 3, IVORY, COPPER, 1);
      ell(ctx, x, y - 6, 3, 1.1, "#d9822f");
      line(ctx, [x, y - 11, x + 3, y - 17, x - 1, y - 23, x + 2, y - 29], "rgba(255,246,225,0.3)", 1.2);
    });
  };

  // Santoor resting on its walnut stand, strikers crossed
  const santoor = () => {
    shadow(0, 15, 62, 10);
    [-38, 38].forEach((x) => line(ctx, [x - 7, 16, x + 7, -2], WALNUT, 4));
    poly(ctx, [[-62,10],[62,10],[38,-20],[-38,-20]], grad(ctx, -20, 10, "#8a4d2c", "#4a2414"), GOLD, 1.4);
    for (let i = 0; i < 7; i++) line(ctx, [-54 + i * 3, 6 - i * 4, 54 - i * 3, 6 - i * 4], "rgba(241,232,212,0.65)", .6);
    [-20, 20].forEach((x) => {
      for (let i = 0; i < 6; i++) ell(ctx, x, 4 - i * 4.4, 1.8, 1.8, IVORY);
    });
    lotus(0, -6, 8, GOLD, WALNUT);
    line(ctx, [-12, 12, 26, -4], IVORY, 1.5);
    line(ctx, [12, 12, -26, -4], IVORY, 1.5);
  };

  // Copper urli of still water, floating lotus and diyas
  const urli = () => {
    glow(ctx, 0, -4, 72, "rgba(255, 201, 128, 0.2)");
    shadow(0, 9, 50, 11);
    ell(ctx, 0, 4, 48, 14, "#7a3b23", GOLD, 1.2);
    ell(ctx, 0, -2, 52, 15, COPPER, GOLD, 1.8);
    ell(ctx, 0, -2, 44, 11.5, grad(ctx, -13, 10, "#5b84a0", INK), IVORY, .8);
    ell(ctx, -14, -5, 7, 2.5, "rgba(255,250,235,0.7)"); // moon's reflection
    lotus(5, -1, 15);
    [[-28, 1], [29, -4]].forEach(([x, y]) => {
      ell(ctx, x, y, 6, 3, "#8f472a", GOLD, .8);
      flame(x, y - 5);
    });
  };

  // Kangri: the Kashmiri wicker fire-pot
  const kangri = () => {
    glow(ctx, 0, -26, 45, "rgba(255, 130, 60, 0.3)");
    shadow(0, 3, 22, 6);
    line(ctx, [-20, -20, -16, -48, 0, -57, 16, -48, 20, -20], "#a9793f", 3);
    poly(ctx, [[-22,-22],[22,-22],[17,-6],[9,2],[-9,2],[-17,-6]], "#8b5d30", "#d2a668", 1.2);
    for (let x = -18; x <= 18; x += 6) {
      line(ctx, [x, -21, x * .4 + 7, 0], "#d2a668", .8);
      line(ctx, [x, -21, x * .4 - 7, 0], "#5a3818", .8);
    }
    ell(ctx, 0, -22, 22, 6, "#6e3a24", "#d2a668", 2);
    [-10, -3, 5, 11].forEach((x, i) => ell(ctx, x, -22 + (i % 2), 3, 2, i % 2 ? "#ffb25a" : "#e2582c"));
  };

  // Papier-mâché vase with irises and a sprig of almond blossom
  const vase = () => {
    shadow(0, 2, 20, 5);
    line(ctx, [0, -30, -14, -58, -34, -76, -40, -90], "#6a4634", 2);
    [[-14,-58],[-27,-69],[-34,-80],[-40,-90],[-20,-72]].forEach(([x, y]) => {
      petals(x, y, 5, 3.6, 2.2, "#f6dfe0", 1, x);
      ell(ctx, x, y, 1.4, 1.4, ROSE);
    });
    [[2, -72], [19, -59]].forEach(([x, y]) => {
      line(ctx, [0, -30, x * .4, (y - 30) / 2, x, y], SAGE, 1.8);
      line(ctx, [0, -30, x + 9, -52], SAGE, 2.4);
      petals(x, y, 3, 6, 3, "#8c7fbb", 1, -Math.PI / 2);
      petals(x, y, 3, 4, 1.8, IVORY, 1, -.5);
      ell(ctx, x, y, 2, 2, GOLD);
    });
    poly(ctx, [[-7,-33],[7,-33],[5,-25],[16,-15],[14,-4],[8,1],[-8,1],[-14,-4],[-16,-15],[-5,-25]], INK, GOLD, 1.4);
    lotus(0, -11, 11);
    chinar(0, -25, 5, COPPER, 0);
  };

  // Brass thali holding a trio of diyas
  const diyaTray = () => {
    glow(ctx, 0, -6, 60, "rgba(255, 196, 112, 0.22)");
    shadow(0, 5, 40, 9);
    ell(ctx, 0, 0, 42, 12, GOLD, WALNUT, 1.2);
    ell(ctx, 0, -1, 34, 9, CLEAR, "#7d5a25", 1);
    [[-20, 0], [0, -4], [20, 1]].forEach(([x, y]) => {
      ell(ctx, x, y, 8, 3.6, COPPER, IVORY, .7);
      flame(x, y - 6);
    });
  };

  // Back to front; extras appear only when there is room
  const sx = Math.max(180, Math.min(360, half - 100));
  const lx = Math.min(600, half - 58);
  if (half > 480) {
    place(-lx, .3, lantern);
    place(lx, .3, lantern);
    place(-sx - 112, .52, vase);
    place(sx + 114, .55, kangri);
  }
  place(-sx, .56, seat(1));
  place(sx, .56, seat(-1));
  if (half > 390) {
    place(-sx + 134, .68, santoor);
    place(sx - 134, .68, teaTable);
  }
  place(-sx + 8, .82, urli);
  place(sx + 14, .82, diyaTray);
  if (half > 540) place(-lx + 60, .78, lantern);

  // A few fallen petals and chinar leaves, gathered around the seating
  for (let i = 0; i < 44; i++) {
    const x = (i % 2 ? 1 : -1) * (sx + (rnd(i) - .5) * 260);
    const y = Y(.62 + rnd(i + 80) * .3);
    if (i % 9 === 0) { chinar(x, y, 9 * s, COPPER, rnd(i + 3) * TAU); continue; }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd(i + 160) * TAU);
    ell(ctx, 0, 0, (2.4 + rnd(i + 40) * 2.4) * s, 1.6 * s, [BLUSH, ROSE, "#e3b366", IVORY][i % 4]);
    ctx.restore();
  }

  // ---------- ATMOSPHERE ----------
  rr(ctx, L, floorTop, W, H * .28, 0,
    grad(ctx, floorTop, Y(.28), "rgba(196, 204, 255, 0.24)", "rgba(196, 204, 255, 0)"));
  rr(ctx, L, Y(.72), W, H * .28, 0,
    grad(ctx, Y(.72), bottom, "rgba(10, 6, 24, 0)", "rgba(10, 6, 24, 0.3)"));
  for (let i = 0; i < 26; i++) {
    const x = L + rnd(i + 500) * W, y = Y(rnd(i + 600) * .85);
    glow(ctx, x, y, 3 + rnd(i + 700) * 7, "rgba(255, 232, 176, 0.4)");
    ell(ctx, x, y, .8, .8, "#fff6d6");
  }

  ctx.restore();
}
  // Khatamband balustrade: eight-point lattice between two rails
  rr(ctx, left, 562, span, 12, 3, "#5c3722", "#a8744a");
  for (let x = left + 17; x < right; x += 34) {
    poly(ctx, [[x, 528], [x + 5, 540], [x + 16, 545], [x + 5, 550], [x, 562], [x - 5, 550], [x - 16, 545], [x - 5, 540]], "#9a6a43");
    poly(ctx, [[x - 6, 539], [x + 6, 539], [x + 6, 551], [x - 6, 551]], "#3b2316");
    ell(ctx, x, 545, 2.5, 2.5, "#e2b270");
    line(ctx, [x + 17, 528, x + 17, 562], "#6f4530", 3);
  }
  rr(ctx, left, 522, span, 8, 3, "#8a5a39", "#c08a59");
  snowCap(ctx, left, right, 523, 6, "rgba(236,244,250,.85)");

  // Stalls: coordinates unchanged
  drawStallTrim(ctx, -285, "#b3273f");
  drawStallTrim(ctx, 335, "#9e2b4f");

  // Warm light pools on the cedar
  ctx.save(); ctx.translate(0, 650); ctx.scale(1, 0.3);
  [-250, -45, 315, 575, 770].forEach((x) => glow(ctx, x, 0, 170, "rgba(251,176,60,.24)"));
  ctx.restore();

  LANTERNS.forEach((x) => samovar(ctx, x));
  snowCap(ctx, left, right, 568, 9, "rgba(236,244,250,.82)");
  ctx.restore();
}

export function drawDalLakeDynamicLayer(ctx, width, height, time, state = {}) {
  const { s = 1, ox = 0, oy = 0 } = state;
  const left = -ox / s - 40, right = (width - ox) / s + 40;
  const span = right - left;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // 1. Silken Water Caustics & Dual-Tone Moonlit Shimmer
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 32; i++) {
    const depth = seed(i + 210); // 0 = far horizon, 1 = foreground
    const x = left + ((seed(i + 250) * span + Math.sin(time * (0.35 + depth * 0.25) + i * 1.4) * (6 + depth * 8) + span) % span);
    const y = 456 + depth * 64;
    const len = (10 + seed(i + 310) * 28) * (0.65 + depth * 0.55);
    const wave = 0.5 + 0.5 * Math.sin(time * 1.4 + i * 2.1);
    const isWarm = i % 5 === 0; // Occasional amber reflection from houseboats/lanterns

    const grad = ctx.createLinearGradient(x - len * 0.5, y, x + len * 0.5, y);
    const baseRgb = isWarm ? "255, 224, 165" : "205, 238, 255";
    const alpha = (0.06 + 0.16 * wave) * (0.5 + depth * 0.5);

    grad.addColorStop(0, `rgba(${baseRgb}, 0)`);
    grad.addColorStop(0.5, `rgba(${baseRgb}, ${alpha.toFixed(3)})`);
    grad.addColorStop(1, `rgba(${baseRgb}, 0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.8 + depth * 0.9;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.lineTo(x + len * 0.5, y);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Nested Concentric Ripples around Moored Boats
  const ring = (x, y, phase, scale = 1) => {
    for (let layer = 0; layer < 2; layer++) {
      const k = (time * 0.24 + phase + layer * 0.48) % 1;
      const easeOut = 1 - Math.pow(1 - k, 2);
      const rx = (18 + easeOut * 42) * scale;
      const ry = (2.4 + easeOut * 6.2) * scale;
      const alpha = 0.26 * Math.sin(k * Math.PI) * (layer === 0 ? 1 : 0.65);

      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
      ctx.strokeStyle = `rgba(197, 234, 248, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.9 - k * 0.35;
      ctx.stroke();
    }
  };
  ring(left + span * 0.08 - 33.6, 517, 0.0, 1.05);
  ring(left + span * 0.36 - 11.2, 502, 0.5, 0.95);

  // 3. Drifting Saffron Marigold & Lotus Petals on the Lake Surface
  for (let i = 0; i < 9; i++) {
    const px = left + ((seed(i + 510) * span + time * (2.2 + seed(i + 520) * 1.8) + Math.sin(time * 0.7 + i) * 12 + span) % span);
    const py = 466 + seed(i + 540) * 52 + Math.sin(time * 1.5 + i * 2) * 1.2;
    const isLotus = i % 3 === 0;
    const petalColor = isLotus ? "rgba(244, 162, 184, 0.55)" : "rgba(245, 166, 35, 0.6)";
    ell(ctx, px, py, 2.4, 1.1, petalColor);
    ell(ctx, px, py + 1.5, 2.6, 0.8, "rgba(180, 225, 245, 0.14)"); // Soft water shadow
  }

  // 4. Gliding Artisanal Shikaras with Oar Ripples & Warm Lantern Glow
  for (let i = 0; i < 2; i++) {
    const scale = 0.64 + i * 0.06;
    const swayX = Math.sin(time * 0.11 + i * 2.6) * 70;
    const bobY = Math.sin(time * 1.2 + i * 1.7) * 2.2;
    const x = left + span * (0.68 + i * 0.18) + swayX;
    const y = 497 + i * 9 + bobY;

    // Trailing wake ribbon behind the hull
    const wakeDir = Math.cos(time * 0.11 + i * 2.6) >= 0 ? -1 : 1;
    const wakeGrad = ctx.createLinearGradient(x, y + 11, x + wakeDir * 78, y + 12);
    wakeGrad.addColorStop(0, "rgba(215, 242, 255, 0.24)");
    wakeGrad.addColorStop(1, "rgba(215, 242, 255, 0)");
    ctx.strokeStyle = wakeGrad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y + 11);
    ctx.quadraticCurveTo(x + wakeDir * 38, y + 13 + Math.sin(time * 2 + i) * 1.5, x + wakeDir * 78, y + 11);
    ctx.stroke();

    // Hull & periodic khaut (heart-shaped paddle) dip ripples
    ring(x, y + 10, i * 0.37, scale * 1.2);
    ring(x - 16 * scale, y + 11, (i * 0.37 + 0.25) % 1, scale * 0.65);

    reflection(ctx, x + 36, y + 14, 14, 0.42);
    shikara(ctx, x, y, scale, true);

    // Subtle warm prow lantern halo reflecting off the canopy & water
    const lanternX = x + 34 * scale;
    const lanternY = y - 8 * scale;
    const pulse = 0.85 + 0.15 * Math.sin(time * 4.5 + i * 3);
    ell(ctx, lanternX, lanternY, 14 * scale, 14 * scale, `rgba(255, 200, 105, ${(0.18 * pulse).toFixed(3)})`);
    ell(ctx, lanternX, lanternY, 2.2 * scale, 2.8 * scale, `rgba(255, 242, 190, ${(0.85 * pulse).toFixed(3)})`);
  }

  // 5. Curated Artisanal Eave Decor: Swaying Brass Jhumar Bells & Tassels
  ctx.save();
  for (let idx = 0; idx < LANTERNS.length; idx++) {
    const lx = LANTERNS[idx];
    // Suspend delicate Kashmiri brass bells midway between lantern posts
    if (idx < LANTERNS.length - 1) {
      const bx = (lx + LANTERNS[idx + 1]) * 0.5;
      const by = 186;
      const chimeSway = Math.sin(time * 1.35 + idx * 1.9) * 3.2;

      // Fine brass chain
      line(ctx, [bx, by - 14, bx + chimeSway * 0.5, by], "rgba(218, 178, 102, 0.55)", 1);
      // Engraved bell dome
      ell(ctx, bx + chimeSway * 0.6, by + 2, 3.8, 4.5, "#d4a24c");
      ell(ctx, bx + chimeSway * 0.6 - 1, by + 1, 1.2, 2.2, "rgba(255, 245, 205, 0.7)");
      // Crimson silk tassel below bell
      line(ctx, [bx + chimeSway * 0.6, by + 6, bx + chimeSway * 1.15, by + 15], "rgba(185, 52, 68, 0.75)", 1.6);
      // Warm rim glint
      ell(ctx, bx + chimeSway * 0.6, by + 4, 8, 8, "rgba(255, 205, 110, 0.12)");
    }
  }
  ctx.restore();

  // 6. Sculpted Aromatic Steam & Rising Charcoal Embers from Samovars
  ctx.save();
  ctx.lineCap = "round";
  for (let idx = 0; idx < LANTERNS.length; idx++) {
    const x = LANTERNS[idx];
    for (let i = 0; i < 4; i++) {
      const k = (time * 0.18 + i / 4 + idx * 0.13) % 1;
      const y = 232 - k * 66;
      const sway = Math.sin(time * 0.85 + i * 2.1 + k * 5.2 + idx) * (3.5 + k * 9.5);
      const fade = Math.sin(k * Math.PI);

      // Outer diffused cardamom-milk vapor
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.bezierCurveTo(x + sway, y + 6, x - sway * 0.85, y - 5, x + sway * 0.55, y - 16);
      ctx.strokeStyle = `rgba(255, 246, 230, ${(0.22 * fade).toFixed(3)})`;
      ctx.lineWidth = 2.5 + k * 5.5;
      ctx.stroke();

      // Inner warm-lit filament
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.bezierCurveTo(x + sway * 0.9, y + 6, x - sway * 0.75, y - 5, x + sway * 0.5, y - 15);
      ctx.strokeStyle = `rgba(255, 232, 195, ${(0.18 * fade).toFixed(3)})`;
      ctx.lineWidth = 1 + k * 1.8;
      ctx.stroke();
    }

    // Occasional tiny saffron-red ember rising from the samovar's central chimney
    const ek = (time * 0.32 + idx * 0.41) % 1;
    const ex = x + Math.sin(time * 2.4 + idx * 3) * (3 + ek * 7);
    const ey = 230 - ek * 44;
    const eAlpha = Math.sin(ek * Math.PI) * 0.65;
    ell(ctx, ex, ey, 2.4, 2.4, `rgba(255, 130, 50, ${(eAlpha * 0.35).toFixed(3)})`);
    ell(ctx, ex, ey, 0.9, 0.9, `rgba(255, 225, 140, ${eAlpha.toFixed(3)})`);
  }
  ctx.restore();

  // 7. Warm Saffron-Gold Motes Dancing Beneath the Carved Eaves
  for (let i = 0; i < 20; i++) {
    const x = left + seed(i + 700) * span + Math.sin(time * 0.32 + i * 1.3) * 16;
    const y = 186 + seed(i + 730) * 94 + Math.sin(time * 0.55 + i * 1.9) * 9;
    const twinkle = 0.5 + 0.5 * Math.sin(time * 1.4 + i * 2.4);
    const a = 0.2 + 0.35 * twinkle;
    ell(ctx, x, y, 4.8, 4.8, `rgba(251, 191, 36, ${(a * 0.2).toFixed(3)})`);
    ell(ctx, x, y, 1.35, 1.35, `rgba(255, 238, 175, ${a.toFixed(3)})`);
  }

  // 8. Three-Plane Atmospheric Snowfall (Distant Mist, Mid Crystalline Flakes, Foreground Bokeh)
  const snow = (count, offset, r, vx, vy, alpha, soft) => {
    for (let i = 0; i < count; i++) {
      const drift = Math.sin(time * (0.45 + r * 0.1) + i * 1.7) * (5 + r * 3);
      const x = left + ((seed(i + offset) * span + time * vx + drift + span) % span);
      const y = 40 + ((seed(i + offset + 100) * 660 + time * vy) % 660);
      const size = r * (0.7 + seed(i + offset + 200) * 0.6);

      if (soft) {
        ell(ctx, x, y, size * 2.3, size * 2.3, `rgba(225, 238, 255, ${(alpha * 0.22).toFixed(3)})`);
        ell(ctx, x, y, size * 1.3, size * 1.3, `rgba(238, 246, 255, ${(alpha * 0.45).toFixed(3)})`);
      }
      ell(ctx, x, y, size, size, `rgba(246, 250, 255, ${alpha.toFixed(3)})`);
    }
  };

  snow(52, 400, 0.9, 3.5, 10, 0.42, false);  // Distant high-altitude ice mist
  snow(24, 650, 1.6, 6.0, 16, 0.36, false);  // Mid-ground drifting snowflakes
  snow(10, 900, 3.0, 9.5, 25, 0.24, true);   // Soft out-of-focus foreground bokeh

  ctx.restore();
}
