import { ell, rr, poly, line, glow, grad } from "./canvasPrimitives.js";

/* ───────── tokens & maths ───────── */
const TAU = Math.PI * 2;
const C = {
  night: "#0d0806", walnutD: "#1a0e09", walnut: "#3a2216", cedar: "#5e3d27",
  brass: "#8f7248", gold: "#c6a874", ivory: "#f3e6c8", crimson: "#55141f",
  wine: "#24070d", indigo: "#1b2640", indigoD: "#0c1222", felt: "#d8c9a8",
};

const gilt = (a) => `rgba(255,224,160,${a})`;
const amber = (a) => `rgba(255,164,66,${a.toFixed(3)})`;
const shade = (a) => `rgba(12,4,2,${a})`;
const seed = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* one source of truth for the window; static, dynamic and clips all read it */
const ARCH = { top: 68, sill: 392, rise: 104 };
const archWidth = (W) => clamp(W * 0.9, 390, 1100);
const stoveX = (W) => W * 0.33;

/* ───────── drawing helpers ───────── */
const scoped = (ctx, fn) => { ctx.save(); fn(); ctx.restore(); };
const dot = (ctx, x, y, r, fill = C.gold, rim) => ell(ctx, x, y, r, r, fill, rim);

function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

function trace(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

function stroke(ctx, pts, color, width) {
  trace(ctx, pts);
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.stroke();
}

function lit(ctx, fn) {
  scoped(ctx, () => { ctx.globalCompositeOperation = "lighter"; fn(); });
}

// elliptical pool of light
function pool(ctx, x, y, rx, ry, color) {
  lit(ctx, () => { ctx.translate(x, y); ctx.scale(1, ry / rx); glow(ctx, 0, 0, rx, color); });
}

function halo(ctx, x, y, r, a) {
  lit(ctx, () => { glow(ctx, x, y, r, amber(a * 0.5)); glow(ctx, x, y, r * 0.45, amber(a)); });
}

// walnut board: soft cast shadow, rounded bevel, no drawn outline
function board(ctx, x, y, w, h, r = 6, top = C.walnut, bottom = C.walnutD) {
  rr(ctx, x + 1, y + 4, w, h, r, shade(0.32));
  rr(ctx, x, y, w, h, r, grad(ctx, y, y + h, top, bottom), shade(0.7));
  const lip = Math.min(9, h * 0.3);
  ctx.fillStyle = grad(ctx, y, y + lip, "rgba(255,218,166,.26)", "rgba(255,218,166,0)");
  ctx.fillRect(x + r, y + 0.5, w - r * 2, lip);
  ctx.fillStyle = grad(ctx, y + h - lip, y + h, "rgba(8,3,1,0)", "rgba(8,3,1,.55)");
  ctx.fillRect(x + r, y + h - lip, w - r * 2, lip - 0.5);
}

// sunk panel: shadow well with a lit lower lip
function well(ctx, x, y, w, h, fill = C.walnutD) {
  rr(ctx, x, y, w, h, 3, fill, shade(0.8));
  line(ctx, [x + 2, y + 2, x + w - 2, y + 2], shade(0.75), 3);
  line(ctx, [x + 2, y + 2, x + 2, y + h - 2], shade(0.55), 2);
  line(ctx, [x + 3, y + h - 1.5, x + w - 2, y + h - 1.5], gilt(0.25), 1);
}

// eight-point khatam inlay: faceted, lit from upper left, no hard outline
function star(ctx, x, y, r, fill = C.walnut) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i * TAU) / 16, k = i % 2 ? r * 0.64 : r;
    return [x + Math.cos(a) * k, y + Math.sin(a) * k];
  });
  poly(ctx, pts, fill, "rgba(160,126,80,.55)");
  for (let i = 0; i < 16; i += 1)
    poly(ctx, [[x, y], pts[i], pts[(i + 1) % 16]], i > 6 && i < 14 ? gilt(i % 2 ? 0.13 : 0.06) : shade(i % 2 ? 0.34 : 0.16));
  dot(ctx, x, y, r * 0.24, C.cedar, C.brass);
  dot(ctx, x - r * 0.06, y - r * 0.06, r * 0.07, gilt(0.7));
}

// badam (almond paisley) of sozni embroidery
function paisley(ctx, x, y, s, dir = 1, color = C.gold) {
  scoped(ctx, () => {
    ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.strokeStyle = color; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(5, -11);
    ctx.bezierCurveTo(-2, -10, -10, -2, -7, 5);
    ctx.bezierCurveTo(-4, 12, 8, 10, 7, 2);
    ctx.bezierCurveTo(6, -4, 1, -5, 5, -11);
    ctx.stroke();
    dot(ctx, 0, 3, 2.2, color);
    for (let i = 0; i < 6; i++) dot(ctx, Math.cos(i) * 4.5, 3 + Math.sin(i) * 4.5, 0.7, C.ivory);
  });
}

function frieze(ctx, x0, x1, y, step = 30, s = 0.6) {
  line(ctx, [x0, y - 8, x1, y - 8], "rgba(176,142,92,.6)", 0.8);
  line(ctx, [x0, y + 8, x1, y + 8], "rgba(176,142,92,.6)", 0.8);
  for (let x = x0 + step / 2, i = 0; x < x1; x += step, i++) {
    paisley(ctx, x, y, s * 0.85, i % 2 ? -1 : 1, "rgba(190,160,108,.75)");
    dot(ctx, x + step / 2, y, 1, "rgba(190,160,108,.8)");
  }
}

/* Pointed cusped arch. Foils bulge into the stone, cusps point inward. */
function arch(ctx, cx, top, w, h, rise = w * 0.55, foils = 3, begin = true) {
  const half = w / 2, sy = top + rise, depth = w * 0.028;
  const side = (d) => Array.from({ length: foils + 1 }, (_, i) => {
    const a = ((i / foils) * Math.PI) / 2;
    return [cx + d * half * Math.pow(Math.cos(a), 0.85), sy - rise * Math.pow(Math.sin(a), 1.1)];
  });
  const scallop = ([ax, ay], [bx, by]) => {
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const len = Math.hypot(mx - cx, my - sy) || 1;
    ctx.quadraticCurveTo(mx + ((mx - cx) / len) * depth * 1.6, my + ((my - sy) / len) * depth * 1.6, bx, by);
  };
  const L = side(-1), R = side(1).reverse();
  if (begin) ctx.beginPath();
  ctx.moveTo(cx - half, top + h);
  ctx.lineTo(...L[0]);
  for (let i = 1; i < L.length; i++) scallop(L[i - 1], L[i]);
  for (let i = 1; i < R.length; i++) scallop(R[i - 1], R[i]);
  ctx.lineTo(cx + half, top + h);
  ctx.closePath();
}

const grandArch = (ctx, W, inset = 0) =>
  arch(ctx, W / 2, ARCH.top - inset, archWidth(W) + inset * 2, ARCH.sill - ARCH.top + inset, ARCH.rise + inset * 0.6, 7);

/* ───────── material & cache helpers ───────── */
// seeded walnut figure: long wavering fibres, alternating dark and lit
function grain(ctx, x, y, w, h, n, k = 0) {
  scoped(ctx, () => {
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let i = 0; i < n; i++) {
      const gx = x + seed(i + k) * w, gy = y + seed(i + k + 31) * h, len = h * (0.25 + seed(i + k + 7) * 0.7);
      ctx.beginPath(); ctx.moveTo(gx, gy);
      ctx.bezierCurveTo(gx + 6 * seed(i) - 3, gy + len * 0.3, gx - 5, gy + len * 0.7, gx + 2, gy + len);
      ctx.strokeStyle = i % 3 ? shade(0.22) : gilt(0.07);
      ctx.lineWidth = 0.5 + seed(i + k + 3) * 1.4; ctx.stroke();
    }
  });
}

// fine tooth on every surface, so fills stop reading as flat paper
let speck;
function tooth(ctx, x, y, w, h, a = 0.5) {
  if (speck === undefined) {
    const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(128, 128)
      : typeof document !== "undefined" ? Object.assign(document.createElement("canvas"), { width: 128, height: 128 }) : null;
    speck = cv;
    if (cv) {
      const c = cv.getContext("2d");
      for (let i = 0; i < 4200; i++) {
        c.fillStyle = i % 2 ? "rgba(255,214,164,.045)" : "rgba(0,0,0,.24)";
        c.fillRect(seed(i + 2) * 128, seed(i + 5000) * 128, 1, 1);
      }
    }
  }
  if (!speck) return;
  scoped(ctx, () => { ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(speck, "repeat"); ctx.fillRect(x, y, w, h); });
}

// soft elliptical contact shadow
function shadow(ctx, x, y, rx, ry, a = 0.55) {
  scoped(ctx, () => {
    ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(6,2,1,${a})`); g.addColorStop(0.65, `rgba(6,2,1,${a * 0.6})`); g.addColorStop(1, "rgba(6,2,1,0)");
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  });
}

// paint a prop on its own bitmap, shade only its pixels, then set it down with a soft shadow
function sculpt(ctx, rect, paint, shadeIt) {
  const { x, y, w, h } = rect, k = Math.min(3, ctx.getTransform?.().a || 1);
  const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(Math.ceil(w * k), Math.ceil(h * k))
    : typeof document !== "undefined" ? Object.assign(document.createElement("canvas"), { width: Math.ceil(w * k), height: Math.ceil(h * k) }) : null;
  if (!cv) return paint(ctx);
  const c = cv.getContext("2d");
  c.scale(k, k); c.translate(-x, -y);
  paint(c);
  c.globalCompositeOperation = "source-atop";
  shadeIt(c);
  tooth(c, x, y, w, h, 0.55);
  scoped(ctx, () => {
    ctx.shadowColor = "rgba(5,2,1,.7)"; ctx.shadowBlur = 16 * k; ctx.shadowOffsetX = 5 * k; ctx.shadowOffsetY = 7 * k;
    ctx.drawImage(cv, x, y, w, h);
  });
}

const layers = new Map();
// paints once into a bitmap at device resolution, then blits on every frame
function cached(ctx, name, W, paint, rect) {
  const w = rect?.w ?? archWidth(W) + 64, x = rect?.x ?? W / 2 - w / 2;
  const y = rect?.y ?? ARCH.top - 26, h = rect?.h ?? ARCH.sill - y;
  const k = Math.min(3, ctx.getTransform?.().a || 1), id = `${W.toFixed(1)}|${k.toFixed(2)}`;
  let hit = layers.get(name);
  if (hit?.id !== id) {
    const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1)
      : typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (!cv) return paint(ctx, W);
    cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const c = cv.getContext("2d");
    c.scale(k, k); c.translate(-x, -y); paint(c, W);
    layers.set(name, (hit = { id, cv }));
  }
  ctx.drawImage(hit.cv, x, y, w, h);
}

/* ───────── khatamband ceiling & walnut walls ───────── */
function ceiling(ctx, left, right) {
  ctx.fillStyle = C.walnutD; ctx.fillRect(left, -400, right - left, 458);
  const r = 13, dx = r * Math.sqrt(3), woods = ["#3f271a", "#52341f", "#321e13", "#5d3e26"];
  const ring = (x, y, n, rad, inner = rad, turn = 0) => Array.from({ length: n }, (_, i) => {
    const a = (i * TAU) / n + turn, q = i % 2 ? inner : rad;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
  for (let row = -8; row < 4; row++)
    for (let col = 0, x = left + (row % 2) * dx / 2; x < right; x += dx, col++) {
      const y = row * r * 1.5, k = Math.abs(col * 7 + row * 13);
      poly(ctx, ring(x, y, 6, r, r, Math.PI / 6), woods[k % 4], shade(0.7));
      const s = ring(x, y, 12, r * 0.84, r * 0.46, -Math.PI / 2);
      poly(ctx, s, woods[(k + 2) % 4]);
      for (let i = 0; i < 12; i++)
        poly(ctx, [[x, y], s[i], s[(i + 1) % 12]], i > 5 ? gilt(i % 2 ? 0.09 : 0.03) : shade(i % 2 ? 0.3 : 0.12));
      poly(ctx, ring(x, y, 6, r * 0.24), woods[(k + 1) % 4], "rgba(176,142,92,.4)");
    }
  ctx.fillStyle = grad(ctx, 0, 56, shade(0.72), shade(0.08)); ctx.fillRect(left, 0, right - left, 56);
  board(ctx, left, 38, right - left, 13, 0, "#4a2d1c", "#1f100a");
  frieze(ctx, left, right, 44.5, 20, 0.3);
}

function walls(ctx, left, right) {
  ctx.fillStyle = grad(ctx, 60, 520, "#150b07", "#3b2215");
  ctx.fillRect(left, 0, right - left, 520);
  for (let x = left, i = 0; x < right; x += 64, i++) {
    well(ctx, x + 6, 70, 52, 314, i % 2 ? "#28160d" : "#2e1a0f");
    grain(ctx, x + 7, 72, 50, 310, 90, i * 17);
    arch(ctx, x + 32, 86, 36, 284);
    ctx.strokeStyle = shade(0.6); ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(186,146,94,.26)"; ctx.lineWidth = 0.8; ctx.stroke();
    [150, 250, 340].forEach((y) => star(ctx, x + 32, y, 9, "#2b170d"));
    line(ctx, [x, 62, x, 392], gilt(0.1), 1);
  }
  board(ctx, left, 392, right - left, 120, 0);
  grain(ctx, left, 394, right - left, 116, Math.ceil((right - left) / 2), 5);
  frieze(ctx, left, right, 407, 28, 0.45);
  for (let x = left; x < right; x += 74) {
    well(ctx, x + 7, 422, 60, 78);
    arch(ctx, x + 37, 430, 40, 62);
    ctx.strokeStyle = gilt(0.18); ctx.lineWidth = 0.8; ctx.stroke();
    star(ctx, x + 37, 468, 11);
  }
}

function sconce(ctx, x, y) {
  halo(ctx, x, y - 8, 52, 0.18);
  poly(ctx, [[x - 4, y + 6], [x + 4, y + 6], [x + 2, y + 30], [x - 2, y + 30]], linear(ctx, x - 4, 0, x + 4, 0, ["#3b2812", "#b8945c", "#3b2812"]));
  poly(ctx, [[x - 9, y], [x + 9, y], [x + 4, y + 7], [x - 4, y + 7]], linear(ctx, x - 9, 0, x + 9, 0, ["#4a3216", "#d8b77a", "#4a3216"]));
  rr(ctx, x - 2, y - 9, 4, 9, 1, "#e9dcbc");
  ell(ctx, x, y - 15, 2.4, 6, "#ffb45a");
  ell(ctx, x, y - 13.5, 1.1, 3, "#fff6dc");
}

// bare carved walnut: one quiet lamp either side, only where there is room
function wallDecor(ctx, W) {
  const off = archWidth(W) / 2 + 82;
  if (off < W / 2 - 20) [-1, 1].forEach((d) => sconce(ctx, W / 2 + d * off, 220));
}

/* ───────── Dal Lake, late-autumn golden hour under first snow ───────── */
const SHORE = 292;
const sunAt = (W) => [W / 2 + archWidth(W) * 0.17, 128];

// fractal skyline by midpoint displacement
function crest(l, w, base, amp, k, levels = 7) {
  let pts = [[l, base - amp * 0.35], [l + w * 0.14, base - amp * 0.72], [l + w * 0.27, base - amp], [l + w * 0.43, base - amp * 0.42],
    [l + w * 0.6, base - amp * 0.6], [l + w * 0.74, base - amp * 0.93], [l + w * 0.87, base - amp * 0.55], [l + w, base - amp * 0.68]];
  for (let d = 0; d < levels; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      next.push([(ax + bx) / 2, (ay + by) / 2 + (seed(k + d * 101 + i) - 0.5) * amp * 0.34 * Math.pow(0.55, d)], pts[i]);
    }
    pts = next;
  }
  return pts;
}

// soft horizontal veil of air between depths
function haze(ctx, l, w, y, h, rgb, a) {
  const g = ctx.createLinearGradient(0, y - h, 0, y + h);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(l, y - h, w, h * 2);
}

// mountain: body, then ribbed light/shadow faces and snow that follow the fall line
function range(ctx, l, w, base, amp, k, stops, snow = 0) {
  const pts = crest(l, w, base, amp, k);
  scoped(ctx, () => {
    trace(ctx, [[l, SHORE + 4], ...pts, [l + w, SHORE + 4]]); ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, base - amp, 0, SHORE, stops); ctx.fill();
    ctx.clip();
    pts.forEach(([x, y], i) => {
      if (i % 5) return;
      const len = 14 + seed(i + k) * amp * 0.9, lean = (seed(i + k + 5) - 0.35) * 40;
      const sunward = seed(i + k + 2) > 0.5;
      poly(ctx, [[x, y], [x + lean, y + len], [x + lean * 0.4 + 8, y + len * 0.6], [x + 9, y + 3]],
        sunward ? "rgba(255,206,164,.11)" : "rgba(38,50,82,.15)");
    });
    if (!snow) return;
    for (let i = 0; i < 1100; i++) {
      const p = Math.floor(seed(i + k) * pts.length), [x, y] = pts[p];
      const depth = Math.pow(seed(i + k + 11), 2.1), fall = depth * amp * 0.75;
      const lean = (seed(p * 0.07 + k) - 0.4) * 0.9;
      const c = seed(i + k + 23) > 0.38 ? `rgba(232,240,255,${(snow * (1 - depth)).toFixed(3)})` : `rgba(196,204,228,${(snow * (1 - depth) * 0.8).toFixed(3)})`;
      line(ctx, [x + fall * lean, y + fall + 0.6, x + fall * lean + lean * 4, y + fall + 2 + seed(i) * 5], c, 0.6 + seed(i + 4) * 1.6);
    }
  });
}

// foliage built from many small leaf dabs, lit from the sun side
function crown(ctx, x, y, rx, ry, k, tones, n = 110) {
  for (let i = 0; i < n; i++) {
    const a = seed(k + i) * TAU, q = Math.sqrt(seed(k + i + 57));
    const px = x + Math.cos(a) * q * rx, py = y + Math.sin(a) * q * ry;
    const litSide = (px - x) / rx - (py - y) / ry;
    ell(ctx, px, py, 0.8 + seed(k + i + 9) * 1.7, 0.6 + seed(k + i + 13), tones[litSide > 0.55 ? 2 : litSide > -0.35 ? 1 : 0]);
  }
}

function treeline(ctx, l, w) {
  const chinar = [["#3b1f22", "#72382a", "#b06a38"], ["#3d2a20", "#7d5328", "#c08f46"], ["#1f2a28", "#36463a", "#6c7250"]];
  for (let i = 0, x = l; x < l + w; x += 9 + seed(i + 2) * 11, i++) {
    const h = 7 + seed(i + 9) * 11;
    if (i % 13 < 3) crown(ctx, x, SHORE - h * 1.35, 2.6, h * 1.45, i * 31, chinar[2], 70); // poplars
    else crown(ctx, x, SHORE - h * 0.55, 7 + seed(i) * 7, h * 0.7, i * 47, chinar[i % 3], 90);
  }
}

function farBoat(ctx, x, y, s) {
  scoped(ctx, () => {
    ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-40, -4], [40, -4], [31, 4], [-33, 4]], "#1d1413");
    rr(ctx, -31, -17, 62, 13, 1, grad(ctx, -17, -4, "#6a4530", "#2e1d17"));
    poly(ctx, [[-37, -16], [-27, -23], [27, -23], [37, -16]], "#2a2426");
    line(ctx, [-27, -23, 27, -23], "rgba(244,232,226,.85)", 1.3);
    line(ctx, [-35, -17, 35, -17], "rgba(214,170,112,.7)", 0.6);
    for (let d = -28; d < 28; d += 5.2) {
      rr(ctx, d, -13, 2.6, 7, 1.2, seed(d + x) > 0.45 ? "#f0b877" : "#24181a");
      line(ctx, [d - 0.8, -15, d - 0.8, -5], "rgba(196,150,100,.5)", 0.5);
    }
  });
}

// mirror the painted far shore into the lake in displaced slices
function reflect(ctx, l, w) {
  const m = ctx.getTransform(), depth = ARCH.sill - SHORE;
  for (let d = 0; d < depth; d += 1.5) {
    const srcY = SHORE - d * 1.5 - 2, wob = Math.sin(d * 0.9) * (0.4 + d * 0.035) + (seed(d + 8) - 0.5) * d * 0.06;
    ctx.globalAlpha = 0.72 - (d / depth) * 0.45;
    ctx.drawImage(ctx.canvas, m.e + l * m.a, m.f + srcY * m.d, w * m.a, 2 * m.d, l + wob, SHORE + d, w, 1.8);
  }
  ctx.globalAlpha = 1;
}

function scenery(ctx, W) {
  const w = archWidth(W) + 64, cx = W / 2, l = cx - w / 2, top = ARCH.top - 26;
  const [mx, my] = sunAt(W);
  ctx.fillStyle = linear(ctx, 0, top, 0, SHORE, ["#16264a", "#263c66", "#40598a", "#6a82ab", "#93a8c6", "#bccbdc"]);
  ctx.fillRect(l, top, w, SHORE - top);
  lit(ctx, () => { glow(ctx, mx, my, 150, "rgba(170,200,255,.24)"); glow(ctx, mx, my, 48, "rgba(220,234,255,.45)"); });
  dot(ctx, mx, my, 7, "#f1f6ff");
  for (let k = 0; k < 260; k++) { // wind-drawn cloud: many faint overlapping wisps
    const band = k % 3, y = 92 + band * 34 + (seed(k + 340) - 0.5) * 22, x = l + seed(k + 300) * w;
    scoped(ctx, () => {
      ctx.translate(x, y); ctx.scale(1, 0.1 + seed(k) * 0.08);
      glow(ctx, 0, 0, 14 + seed(k + 380) * 44, k % 4 ? "rgba(200,216,244,.11)" : "rgba(108,112,146,.16)");
    });
  }

  range(ctx, l, w, 238, 92, 11, ["#dce6f4", "#8fa0c2", "#6c80a8"], 0.95);
  haze(ctx, l, w, 232, 34, "156,178,214", 0.42);
  range(ctx, l, w, 262, 62, 57, ["#64779f", "#485c85", "#5b6e94"], 0.55);
  haze(ctx, l, w, 260, 24, "142,164,200", 0.4);
  range(ctx, l, w, 281, 38, 93, ["#566078", "#475268", "#66687a"]);
  const hx = cx - w * 0.27; // Shankaracharya hill and its stone temple
  poly(ctx, [[hx - 118, SHORE], [hx - 74, 273], [hx - 42, 257], [hx - 14, 244], [hx - 3, 241], [hx + 11, 243], [hx + 36, 258], [hx + 70, 270], [hx + 116, SHORE]],
    linear(ctx, 0, 240, 0, SHORE, ["#434656", "#2e3440"]));
  for (let i = 0; i < 420; i++) {
    const u = seed(i + 71) * 2 - 1, edge = 245 + Math.abs(u) * 45;
    ell(ctx, hx + u * 100, edge + seed(i + 72) * (SHORE - edge), 1.6, 2.2, i % 5 ? "rgba(24,34,36,.55)" : "rgba(160,112,74,.45)");
  }
  rr(ctx, hx - 5, 233, 10, 9, 1, "#3a3440");
  poly(ctx, [[hx - 6, 234], [hx, 224], [hx + 6, 234]], "#322d3a");
  line(ctx, [hx + 1, 225, hx + 5, 233], "rgba(255,210,160,.7)", 0.9);
  haze(ctx, l, w, 282, 14, "140,160,196", 0.38);
  treeline(ctx, l, w);
  [[-0.33, 0.8], [-0.2, 0.58], [0.1, 0.5], [0.27, 0.72], [0.4, 0.95]].forEach(([f, s]) => farBoat(ctx, cx + f * w, SHORE - 1, s));
  line(ctx, [l, SHORE, l + w, SHORE], "rgba(36,30,34,.8)", 2);

  ctx.fillStyle = linear(ctx, 0, SHORE, 0, ARCH.sill, ["#93a7c4", "#657ca3", "#3d5780", "#22395c", "#0f213a"]);
  ctx.fillRect(l, SHORE, w, ARCH.sill - SHORE);
  reflect(ctx, l, w);
  for (let k = 0; k < 900; k++) { // ripples: fine far away, broad near
    const near = Math.pow(seed(k + 500), 1.5), y = SHORE + 1.5 + near * 97, x = l + seed(k + 900) * w, len = 2 + near * 18;
    line(ctx, [x - len, y, x + len, y], k % 3 ? `rgba(14,30,48,${(0.1 + near * 0.18).toFixed(3)})` : `rgba(232,208,192,${(0.3 - near * 0.2).toFixed(3)})`, 0.4 + near * 0.8);
  }
  for (let k = 0; k < 160; k++) { // broken sun glitter
    const y = SHORE + 1 + k * 0.6, spread = 3 + k * 0.28, x = mx + (seed(k + 5) - 0.5) * spread * 2;
    line(ctx, [x - seed(k) * 5, y, x + seed(k + 1) * 5, y], `rgba(214,230,255,${(0.75 - k * 0.0042).toFixed(3)})`, 0.8);
  }
  haze(ctx, l, w, SHORE + 2, 9, "190,208,234", 0.45);
  for (let k = 0; k < 120; k++) { // fading lotus pads of the near water
    const side = k % 2 ? 1 : -1, x = cx + side * (w * 0.5 - seed(k + 40) * w * 0.26), y = 346 + seed(k + 80) * 44, r = 1.6 + (y - 342) * 0.12;
    ell(ctx, x, y + 0.8, r, r * 0.3, "rgba(8,18,26,.5)");
    ell(ctx, x, y, r, r * 0.28, ["#3c4a38", "#5d5232", "#6e4a30"][k % 3]);
    line(ctx, [x - r * 0.6, y - r * 0.12, x + r * 0.3, y - r * 0.18], "rgba(236,204,160,.35)", 0.6);
  }
  [-1, 1].forEach((d) => { // chinar boughs framing the view
    for (let i = 0; i < 9; i++) {
      const x = cx + d * (w / 2 - 20 - seed(i + d * 50 + 60) * w * 0.11), y = 112 + seed(i + d * 9 + 70) * 76;
      stroke(ctx, [[cx + d * w / 2, y - 26], [(x + cx + d * w / 2) / 2, y - 14], [x, y]], "#24150f", 1.4);
      crown(ctx, x, y, 17, 10, i * 83 + d * 7, ["#3a161a", "#7c2e22", "#c0672f"], 90);
    }
  });
  tooth(ctx, l, top, w, ARCH.sill - top, 0.3);
}

function vista(ctx, W) {
  scoped(ctx, () => { grandArch(ctx, W); ctx.clip(); cached(ctx, "view", W, scenery); });
}

/* ───────── the jharokha ───────── */
// carved surround; sits behind the view and is never animated
function surround(ctx, W) {
  const w = archWidth(W), cx = W / 2, l = cx - w / 2 - 20;
  board(ctx, l, ARCH.top - 8, w + 40, ARCH.sill - ARCH.top + 20, 6, "#4a2a18", "#1d0e08");
  grain(ctx, l + 2, ARCH.top - 6, w + 36, ARCH.sill - ARCH.top + 14, 260, 41);
  [-1, 1].forEach((d) => {
    const x = cx + d * (w / 2 - 30);
    [[0, 34, 11], [-34, 17, 7], [6, 66, 6]].forEach(([a, b, r]) => star(ctx, x + d * a * 0.6, ARCH.top + b, r, C.walnutD));
  });
}

// pinjrakari tympanum, slender carved colonettes and deep moulded arch
function joinery(ctx, W) {
  const w = archWidth(W), cx = W / 2, l = cx - w / 2, transom = 146;
  scoped(ctx, () => {
    grandArch(ctx, W); ctx.clip();
    const step = 12, rise = step * 1.732;
    for (let row = 0, y = ARCH.top; y < transom; y += rise / 2, row++)
      for (let x = l + (row % 2) * step * 1.5; x < l + w; x += step * 3) {
        const hex = Array.from({ length: 7 }, (_, i) => [x + Math.cos((i * TAU) / 6) * step, y + Math.sin((i * TAU) / 6) * step]);
        stroke(ctx, hex, "#24120a", 2);
        stroke(ctx, hex.slice(3), "rgba(214,164,104,.45)", 0.5);
        line(ctx, [x + step, y, x + step * 2, y], "#24120a", 2);
      }
    for (let x = l + 22, i = 0; x < l + w; x += 31, i++) {
      star(ctx, x, transom - 17, 11, i % 2 ? "#5a361f" : "#40251a");
      stroke(ctx, Array.from({ length: 7 }, (_, j) => [x + Math.cos((j * TAU) / 6) * 14, transom - 17 + Math.sin((j * TAU) / 6) * 14]), "rgba(226,184,112,.6)", 1);
    }
    board(ctx, l, transom - 4, w, 8, 1, "#5a361f", "#1f0f08");
    [-0.31, 0.31].forEach((f) => {
      const x = cx + f * w;
      rr(ctx, x - 3.5, transom, 7, ARCH.sill - transom, 2, linear(ctx, x - 4, 0, x + 4, 0, ["#140904", "#80552f", "#1d0e07"]));
      for (let y = transom + 14; y < ARCH.sill; y += 9) line(ctx, [x - 3, y, x + 3, y + 5], shade(0.4), 0.8);
      [transom + 6, 306, ARCH.sill - 9].forEach((y) => board(ctx, x - 6, y, 12, 5, 2, C.cedar));
      [-1, 1].forEach((d) => stroke(ctx, [[x + d * 3, transom + 30], [x + d * 8, transom + 17], [x + d * 22, transom + 11], [x + d * 34, transom + 3]], "#2e180d", 2.4));
    });
  });
  [[10, "#160a05", 20], [19, "#5c3a22", 3], [14, "rgba(176,140,90,.8)", 1], [8, "#3d2213", 6], [4, "#6a4428", 2], [1, gilt(0.4), 0.7], [-2, shade(0.6), 3]].forEach(([inset, color, width]) => {
    grandArch(ctx, W, inset);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  });
  board(ctx, l - 18, ARCH.sill - 6, w + 36, 15, 2, "#76502f", C.walnutD);
  grain(ctx, l - 14, ARCH.sill - 4, w + 28, 11, 140, 3);
}

/* ───────── drapery ───────── */
// distance from room centre for the leading and outer edges at height y
function drape(W, y) {
  const half = archWidth(W) / 2, ease = (t) => t * t * (3 - 2 * t);
  const tie = 330;
  const inner = y < tie
    ? lerp(half - 40, half + 10, Math.pow(clamp((y - 70) / (tie - 70), 0, 1), 1.5))
    : lerp(half + 10, half - 28, ease(clamp((y - tie) / 260, 0, 1)));
  const outer = Math.min(half + 46, W / 2 - 1);
  return [Math.min(inner, outer - 18), outer];
}

const YS = Array.from({ length: 25 }, (_, i) => 70 + i * 19); // ends at the floor, y = 526

function curtain(ctx, W, d) {
  const X = (u) => W / 2 + d * u;
  const at = (f) => YS.map((y) => {
    const [i, o] = drape(W, y);
    const ripple = Math.sin(y * 0.021 + f * 9) * 1.3;
    return [X(lerp(i, o, f) + ripple), y];
  });
  const body = () => { trace(ctx, [...at(0), ...at(1).reverse()]); ctx.closePath(); };
  const tieY = 330, [ti, to] = drape(W, tieY);

  scoped(ctx, () => {
    body();
    ctx.fillStyle = grad(ctx, 70, 660, C.crimson, C.wine);
    ctx.fill();
    ctx.clip();
    for (let k = 0; k <= 48; k++) { // rounded velvet folds: shadow trough to soft sheen
      const f = k / 48, wave = Math.sin(f * TAU * 4.5 + 0.6);
      stroke(ctx, at(f), wave > 0 ? `rgba(184,66,70,${(wave * wave * 0.34).toFixed(3)})` : `rgba(8,0,3,${(-wave * 0.62).toFixed(3)})`, 4);
    }
    for (let k = 0; k < 900; k++) { // pile
      const y = 74 + seed(k + d * 3) * 450, [i, o] = drape(W, y), x = X(lerp(i, o, seed(k + 77)));
      line(ctx, [x, y, x, y + 3], k % 2 ? "rgba(255,170,150,.09)" : "rgba(0,0,0,.2)", 0.6);
    }
    ctx.fillStyle = grad(ctx, 70, 150, shade(0.6), shade(0)); ctx.fillRect(Math.min(X(0), X(W)), 70, W, 80);
    lit(ctx, () => stroke(ctx, at(0.02), amber(0.12), 8));
  });

  // narrow woven zari border on the leading edge
  stroke(ctx, at(0.14), C.indigoD, 7);
  stroke(ctx, at(0.14), "rgba(176,142,92,.8)", 0.7);
  for (let y = 90; y < 524; y += 11) {
    const [i, o] = drape(W, y);
    paisley(ctx, X(lerp(i, o, 0.14)), y, 0.27, y % 2 ? d : -d, "rgba(196,164,108,.8)");
  }
  stroke(ctx, at(0), "rgba(202,170,112,.75)", 1);

  // twisted silk tie-back with a fine tassel
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, x = X(lerp(ti - 2, to + 2, t)), y = tieY - 5 + Math.sin(t * Math.PI) * 10;
    ell(ctx, x, y, 2.4, 2.8, i % 2 ? "#b8955c" : "#6e5230");
  }
  const tx = X(lerp(ti, to, 0.7)), ty = tieY + 10;
  dot(ctx, tx, ty, 3.6, "#9a7a48");
  for (let k = -6; k <= 6; k += 1.2) line(ctx, [tx + k * 0.25, ty + 3, tx + k * 0.8, ty + 30 + seed(k) * 4], Math.abs(k) < 3 ? "#f4cd78" : "#b4873a", 1.1);
  line(ctx, [tx - 3, ty + 7, tx + 3, ty + 7], C.ivory, 1.2);
}

function pelmet(ctx, W) {
  const half = drape(W, 70)[1] + 12, l = W / 2 - half, n = Math.round((half * 2) / 30), step = (half * 2) / n;
  for (let i = 0; i < n; i++) { // carved deodar eave-fringe, as on the boat's gables
    const x = l + i * step, mid = x + step / 2;
    poly(ctx, [[x + 1, 50], [x + step - 1, 50], [x + step - 3, 57], [mid, 64], [x + 3, 57]], grad(ctx, 50, 64, "#6b4329", "#26130b"), "rgba(170,132,84,.5)");
    dot(ctx, mid, 55.5, 1.8, C.walnutD, C.brass);
  }
  board(ctx, l - 4, 37, half * 2 + 8, 14, 2, "#5e3a22", "#211009");
  frieze(ctx, l, l + half * 2, 44, 20, 0.28);
}

/* ───────── lanterns & hearth ───────── */
function lantern(ctx, x, y) {
  for (let cy = 62; cy < y - 30; cy += 4.5) ell(ctx, x, cy, (cy / 4.5) % 2 < 1 ? 2.2 : 0.8, 3.2, null, "#b8955c");
  const brass = (hw) => linear(ctx, x - hw, 0, x + hw, 0, ["#2c1c0b", "#7a5a2e", "#d9b878", "#6f5028", "#22150a"]);
  poly(ctx, [[x - 14, y - 14], [x - 9, y - 23], [x - 3, y - 26], [x, y - 33], [x + 3, y - 26], [x + 9, y - 23], [x + 14, y - 14]], brass(14));
  rr(ctx, x - 11, y - 14, 22, 37, 5, linear(ctx, x - 11, 0, x + 11, 0, ["#5a3512", "#e0a552", "#ffe6ae", "#c98a36", "#3e240c"]));
  for (let row = 0; row < 8; row++) // pierced jali
    for (let col = -2; col <= 2; col++) dot(ctx, x + col * 4.2 + (row % 2) * 2, y - 10 + row * 4.3, 1, "rgba(38,20,8,.75)");
  [-11, -4, 4, 11].forEach((d) => line(ctx, [x + d, y - 14, x + d, y + 23], "#4a3318", 1.3));
  [y - 14, y + 23].forEach((v) => rr(ctx, x - 14, v - 2, 28, 4, 2, brass(14)));
  poly(ctx, [[x - 10, y + 25], [x + 10, y + 25], [x + 4, y + 31], [x, y + 40], [x - 4, y + 31]], brass(10));
}

const lanternXs = (W) => [W * 0.31, W * 0.81];

// drawn before the curtains: elbows away low and rises hidden behind the velvet
function flue(ctx, W) {
  const x = stoveX(W), wall = W / 2 - archWidth(W) / 2 - 12;
  const run = [[x - 10, 376], [x - 22, 386], [wall, 386], [wall, 62]];
  stroke(ctx, run, "#100c0b", 10);
  stroke(ctx, run, "#322825", 6);
  stroke(ctx, run.map(([a, b]) => [a - 1.5, b - 1.5]), "rgba(230,190,150,.25)", 1);
}

function bukhari(ctx, W) {
  const x = stoveX(W);
  // hand-beaten copper heat shield
  rr(ctx, x - 40, 354, 80, 92, 22, linear(ctx, x - 40, 354, x + 40, 446, ["#2e150b", "#8c5030", "#c2845a", "#5e2f1a", "#2a130a"]), C.walnutD);
  for (let i = 0; i < 220; i++) {
    const hx = x - 34 + seed(i + 40) * 68, hy = 360 + seed(i + 60) * 80;
    dot(ctx, hx, hy, 1.6, shade(0.14)); dot(ctx, hx - 0.6, hy - 0.6, 0.6, gilt(0.28));
  }
  rr(ctx, x - 30, 362, 60, 76, 12, linear(ctx, x - 30, 0, x + 30, 0, ["#0d0a0a", "#453a37", "#171212", "#070505"]));
  board(ctx, x - 35, 357, 70, 8, 3, "#4c403b", "#17110f");
  [-22, 22].forEach((d) => line(ctx, [x + d, 436, x + d * 1.25, 448], "#140e0c", 5));
  arch(ctx, x, 374, 38, 46);
  ctx.fillStyle = "#120603"; ctx.fill();
  ctx.strokeStyle = "#7d6640"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 26; i++) ell(ctx, x - 15 + seed(i) * 30, 409 + seed(i + 5) * 9, 2.6, 1.6, ["#9a2c10", "#e8661c", "#ffbe55", "#3a130a"][i % 4]);
  [[44, 436], [58, 436], [51, 424]].forEach(([dx, y], n) => { // split walnut logs
    dot(ctx, x + dx, y, 7.2, "#33241a", "#160e09");
    dot(ctx, x + dx, y, 5.4, "#a9835a");
    [4, 2.7, 1.4].forEach((r) => ell(ctx, x + dx, y, r, r, null, "rgba(92,58,32,.8)"));
    line(ctx, [x + dx, y, x + dx + 4, y - 3 + n], "#4a2f1c", 0.7);
  });
}

/* ───────── floor & seating ───────── */
function weave(ctx, x, y, w, h, n, k) {
  for (let i = 0; i < n; i++) {
    const px = x + seed(i + k) * w, py = y + seed(i + k + 19) * h;
    line(ctx, [px, py, px + 2, py], i % 2 ? "rgba(255,212,176,.10)" : "rgba(0,0,0,.24)", 0.7);
  }
}

function bolster(ctx, x, y, w, color) {
  ell(ctx, x + w / 2, y + 31, w * 0.5, 6, shade(0.45));
  rr(ctx, x, y, w, 30, 14, linear(ctx, 0, y, 0, y + 30, [color, color, "#14060a"]));
  weave(ctx, x + 10, y + 3, w - 20, 23, Math.round(w * 2.4), 9);
  [x + 16, x + w - 16].forEach((bx) => {
    rr(ctx, bx - 4, y, 8, 30, 3, "rgba(18,12,20,.55)");
    for (let v = 4; v < 28; v += 5) dot(ctx, bx, y + v, 1.3, "#b8955c");
  });
  [x + 4, x + w - 4].forEach((ex) => { ell(ctx, ex, y + 15, 5, 13, "#1c0a0d", "#8f7248"); dot(ctx, ex, y + 15, 2, "#b8955c"); });
  for (let px = x + 34; px < x + w - 28; px += 14) paisley(ctx, px, y + 15, 0.45, px % 2 ? 1 : -1, "rgba(206,176,122,.75)");
  line(ctx, [x + 16, y + 4, x + w - 16, y + 4], "rgba(255,206,170,.28)", 2);
}

function diwan(ctx, x, w) {
  board(ctx, x, 438, w, 76, 8, "#4a2416", "#190b06");
  for (let i = 0; i < 3; i++) {
    const bw = w / 3, bx = x + i * bw, c = i % 2 ? ["#2b3856", "#101728"] : ["#6a2029", "#27090f"];
    rr(ctx, bx + 2, 388, bw - 4, 58, 15, grad(ctx, 388, 446, ...c));
    weave(ctx, bx + 6, 391, bw - 12, 50, Math.round(bw * 5), i * 100);
    star(ctx, bx + bw / 2, 406, 9, c[1]);
    line(ctx, [bx + 14, 391, bx + bw - 14, 391], "rgba(255,214,180,.25)", 1.6);
  }
  bolster(ctx, x - 6, 418, w * 0.52, "#722630");
  bolster(ctx, x + w * 0.5, 420, w * 0.5, "#24385a");
}

function carpet(ctx, W, end = 684) {
  // u,v in carpet space → trapezoid on the floor
  const at = (u, v) => [lerp(lerp(W * 0.05, -W * 0.12, v), lerp(W * 0.95, W * 1.12, v), u), lerp(536, end, v)];
  const ring = (m, n) => [at(m, n), at(1 - m, n), at(1 - m, 1 - n), at(m, 1 - n)];
  for (let u = 0; u <= 1; u += 0.006) {
    const [x, y] = at(u, 1);
    line(ctx, [x, y, x + (seed(u * 999) - 0.5) * 3, y + 9], "#b8a886", 0.8);
  }
  poly(ctx, ring(-0.004, -0.02), shade(0.55));
  poly(ctx, ring(0, 0), grad(ctx, 536, 684, "#6b2028", "#3a0d14"), "#b39a6a");
  poly(ctx, ring(0.012, 0.028), "#c2ae86");
  poly(ctx, ring(0.022, 0.05), "#1d2943", "#a8905e");
  poly(ctx, ring(0.058, 0.165), "#c2ae86");
  poly(ctx, ring(0.066, 0.19), grad(ctx, 564, 656, "#651d27", "#4a121b"), "#1d2943");
  const motif = (u, v, fn) => scoped(ctx, () => {
    const [x, y] = at(u, v);
    ctx.translate(x, y);
    const k = lerp(0.7, 1.1, v);
    const g = u > 0.12 && u < 0.88 && v > 0.45 && v < 0.55 ? clamp((end - 536) / 148, 1, 1.9) : 1;
    ctx.scale(k * g, k * 0.5 * g); // foreshortening
    fn();
  });
  for (let v = 0.22, row = 0; v < 0.8; v += 0.056, row++) // trellis of small blossoms
    for (let u = 0.085 + (row % 2) * 0.014; u < 0.915; u += 0.028) motif(u, v, () => {
      for (let p = 0; p < 5; p++) dot(ctx, Math.cos((p * TAU) / 5) * 3.4, Math.sin((p * TAU) / 5) * 3.4, 1.7, row % 3 ? "#b79c70" : "#4f6660");
      dot(ctx, 0, 0, 1.5, "#d8c9a8");
      line(ctx, [4, 2, 9, 7], "rgba(96,116,92,.8)", 1);
    });
  for (let u = 0.045, i = 0; u < 0.965; u += 0.029, i++)
    [0.107, 0.893].forEach((v) => motif(u, v, () => paisley(ctx, 0, 0, 0.85, i % 2 ? 1 : -1, "#c2ae86")));
  const scallop = (r, n, fill) => poly(ctx, Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * TAU) / (n * 2), q = i % 2 ? r * 0.87 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  }), fill, "#c2ae86");
  motif(0.5, 0.5, () => { // central chand medallion
    scallop(98, 16, "#c2ae86"); scallop(88, 16, "#1d2943"); scallop(62, 12, "#6b2028"); scallop(38, 10, "#c2ae86"); scallop(28, 8, "#1d2943");
    for (let i = 0; i < 16; i++) paisley(ctx, Math.cos((i * TAU) / 16) * 75, Math.sin((i * TAU) / 16) * 75, 0.8, i % 2 ? 1 : -1, "#c2ae86");
    for (let i = 0; i < 8; i++) paisley(ctx, Math.cos((i * TAU) / 8) * 49, Math.sin((i * TAU) / 8) * 49, 0.8, i % 2 ? 1 : -1, "#d8c9a8");
    star(ctx, 0, 0, 17, "#6b2028");
  });
  [0.19, 0.81].forEach((u) => motif(u, 0.5, () => { scallop(40, 10, "#1d2943"); scallop(24, 8, "#c2ae86"); star(ctx, 0, 0, 14, "#6b2028"); }));
  for (let v = 0.004, j = 0; v < 1; v += 0.014, j++) // individual knots
    for (let u = 0.002 + (j % 2) * 0.003; u < 1; u += 0.006) {
      const [x, y] = at(u, v);
      ctx.fillStyle = seed(j * 131 + u * 997) > 0.5 ? "rgba(255,206,150,.035)" : "rgba(14,4,4,.22)";
      ctx.fillRect(x, y, 2, 1.4);
    }
}

// felt namda: matted wool with a chain-stitched flowering vine
function namda(ctx, x, y, rx) {
  const ry = rx * 0.2;
  ell(ctx, x, y + 3, rx * 1.02, ry * 1.04, shade(0.45));
  ell(ctx, x, y, rx, ry, grad(ctx, y - ry, y + ry, "#3f0e18", "#74212c"));
  for (let i = 0; i < 1400; i++) { // felted fibres
    const a = seed(i) * TAU, q = Math.sqrt(seed(i + 41));
    const px = x + Math.cos(a) * q * rx, py = y + Math.sin(a) * q * ry;
    line(ctx, [px, py, px + seed(i + 3) * 3 - 1.5, py + seed(i + 5) - 0.5], i % 2 ? "rgba(255,196,160,.16)" : "rgba(20,2,4,.3)", 0.6);
  }
  for (let i = 0; i < 120; i++) { // vine
    const a = (i * TAU) / 120, k = 0.68 + Math.sin(a * 12) * 0.08;
    const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
    ell(ctx, px, py, 1.5, 0.8, "#c9a45c");
    if (i % 10 === 2) {
      for (let p = 0; p < 6; p++) ell(ctx, px + Math.cos(p) * 4.5, py + Math.sin(p) * 2, 2, 1.1, i % 20 === 2 ? "#2f6a52" : "#3c5590");
      dot(ctx, px, py, 1.1, "#b8955c");
    }
  }
  for (let i = 0; i < 70; i++) {
    const a = (i * TAU) / 70;
    ell(ctx, x + Math.cos(a) * rx * 0.91, y + Math.sin(a) * ry * 0.91, 1.8, 0.8, "#e0bc74");
  }
  for (let p = 0; p < 8; p++) {
    const a = (p * TAU) / 8;
    ell(ctx, x + Math.cos(a) * rx * 0.17, y + Math.sin(a) * ry * 0.2, rx * 0.075, ry * 0.085, p % 2 ? "#d8b670" : "#2f6a52");
  }
  ell(ctx, x, y, rx * 0.06, ry * 0.08, "#35476a");
}

/* ───────── counter & tableware ───────── */
function counter(ctx, W, slab = true) {
  const x = W * 0.1, w = W * 0.82;
  shadow(ctx, x + w / 2, 566, w * 0.56, 34, 0.8);
  if (slab) { // skipped by the foreground redraw, so the tableware stays whole
    poly(ctx, [[x + 6, 434], [x + w - 6, 434], [x + w + 9, 446], [x - 9, 446]], grad(ctx, 434, 446, "#2c170c", "#8a5c38"));
    line(ctx, [x + 8, 440, x + w - 8, 440], "rgba(255,206,150,.16)", 3);
  }
  board(ctx, x, 450, w, 114, 8, "#4e2d1a", "#1b0c06");
  grain(ctx, x, 452, w, 110, Math.ceil(w), 71);
  board(ctx, x - 8, 444, w + 16, 14, 4, "#7a5032", C.walnut);
  grain(ctx, x - 6, 445, w + 12, 12, 180, 19);
  line(ctx, [x + 6, 447, x + w * 0.6, 447], gilt(0.22), 1.5);
  frieze(ctx, x + 12, x + w - 12, 472, 26, 0.55);
  for (let ax = x + 30; ax < x + w - 16; ax += 36) {
    well(ctx, ax - 16, 486, 32, 70, "#3a1b0e");
    arch(ctx, ax, 491, 24, 60);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 1; ctx.stroke();
    star(ctx, ax, 527, 7);
  }
  ctx.fillStyle = grad(ctx, 456, 484, "rgba(6,2,1,.7)", "rgba(6,2,1,0)"); ctx.fillRect(x, 456, w, 28);
  tooth(ctx, x, 448, w, 116, 0.6);
  ctx.fillStyle = linear(ctx, x, 0, x + w, 0, ["rgba(5,2,1,.6)", "rgba(5,2,1,0)", "rgba(255,190,120,.09)", "rgba(5,2,1,0)", "rgba(5,2,1,.6)"]);
  ctx.fillRect(x, 448, w, 116);
  const pw = Math.min(216, w * 0.62), px = x + (w - pw) / 2;
  const antique = linear(ctx, px, 492, px + pw, 536, ["#4a3618", "#b39256", "#5e451f", "#9a7b43"]);
  rr(ctx, px, 492, pw, 44, 4, antique, C.walnutD);
  rr(ctx, px + 4, 496, pw - 8, 36, 2, linear(ctx, 0, 496, 0, 532, ["#140a06", "#3a2014", "#24120a"]), C.brass);
  grain(ctx, px + 6, 498, pw - 12, 32, 40, 5);
  line(ctx, [px + 3, 494, px + pw - 3, 494], gilt(0.55), 1);
  [px + 12, px + pw - 12].forEach((sx) => dot(ctx, sx, 514, 2.5, C.gold));
  [[px, 1], [px + pw, -1]].forEach(([ex, d]) => [-1, 1].forEach((u) =>
    curve(ctx, "#f0d08a", 1.3, () => { ctx.moveTo(ex - d * 3, 514); ctx.bezierCurveTo(ex - d * 20, 514 + u * 4, ex - d * 18, 514 + u * 24, ex - d * 6, 514 + u * 16); })));
  ctx.fillStyle = C.ivory; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "15px Georgia, 'Times New Roman', serif";
  ctx.fillText("Royal Hearth Salon", px + pw / 2, 515, pw - 34);
  const rx = W * 0.165, rw = Math.min(46, W * 0.07);
  poly(ctx, [[rx, 444], [rx + rw, 444], [rx + rw, 520], [rx + rw / 2, 534], [rx, 520]], linear(ctx, rx, 0, rx + rw, 0, ["#2c0912", "#6e1f2e", "#4a111e", "#64192a", "#2c0912"]), C.brass);
  [450, 512].forEach((y) => line(ctx, [rx + 3, y, rx + rw - 3, y], C.gold, 1.2));
  paisley(ctx, rx + rw / 2, 485, 0.7, 1, C.gold);
  [[rx, 520], [rx + rw / 2, 534], [rx + rw, 520]].forEach(([x, y]) => [-3, 0, 3].forEach((d) => line(ctx, [x, y, x + d, y + 11], C.gold, 1)));
}

function cup(ctx, x, y) {
  poly(ctx, [[x - 6, y - 12], [x + 6, y - 12], [x + 4, y], [x - 4, y]], linear(ctx, x - 6, 0, x + 6, 0, ["#7a531d", "#f6d98e", "#8a5c20"]), C.walnutD);
  ell(ctx, x, y - 12, 6, 1.8, "#8a3d1e", C.gold);
}

// everything rests on y = 444, so the foreground counter never clips it
function tableware(ctx, W) {
  const copper = (x, w) => linear(ctx, x - w, 0, x + w, 0, ["#4d1d0c", "#d9773c", "#ffd0a0", "#b4562a", "#47180a"]);
  const x = W * 0.2;
  halo(ctx, x, 428, 48, 0.2);
  poly(ctx, [[x - 14, 444], [x - 8, 436], [x + 8, 436], [x + 14, 444]], copper(x, 14), C.walnut);
  rr(ctx, x - 19, 407, 38, 30, 13, copper(x, 19), C.walnut);
  [415, 429].forEach((y) => line(ctx, [x - 18, y, x + 18, y], C.gold, 1));
  for (let d = -12; d <= 12; d += 8) paisley(ctx, x + d, 422, 0.34, 1, C.walnutD);
  line(ctx, [x + 17, 428, x + 28, 420, x + 31, 411], C.brass, 3.5);
  line(ctx, [x - 18, 413, x - 27, 421, x - 18, 430], C.brass, 2.5);
  ell(ctx, x, 407, 14, 4, C.gold, C.walnut);
  rr(ctx, x - 4, 393, 8, 13, 2, copper(x, 4), C.walnut); // charcoal chimney
  ell(ctx, x, 393, 4, 1.8, "#ff8a2a", C.walnutD);
  rr(ctx, x - 7, 438, 14, 4, 2, "#ff6a1c");
  cup(ctx, x + 40, 444);
  cup(ctx, x + 56, 444);

  const dx = W * 0.39;
  shadow(ctx, dx, 444, 17, 4, 0.5);
  poly(ctx, [[dx - 7, 444], [dx - 4, 437], [dx + 4, 437], [dx + 7, 444]], copper(dx, 7), C.walnutD);
  ell(ctx, dx, 433, 11, 6, copper(dx, 11), C.brass);
  ell(ctx, dx, 429, 8, 2.5, "#ff8a2a", C.gold);
  const k = W * 0.51;
  ell(ctx, k, 433, 36, 11, copper(k, 36), C.brass);
  ell(ctx, k, 429, 31, 7, "#b8661c", C.gold);
  for (let i = 0; i < 4; i++) {
    const jx = k - 20 + i * 13;
    ell(ctx, jx, 429, 6, 3, null, "#ffc043");
    ell(ctx, jx, 429, 3, 1.4, null, "#ffdd7a");
  }
  [-36, 36].forEach((d) => ell(ctx, k + d, 432, 4, 3, null, C.gold));

  const v = W * 0.6, vw = Math.max(72, W * 0.17);
  shadow(ctx, v + vw / 2, 443, vw * 0.58, 5, 0.5);
  rr(ctx, v, 395, vw, 49, 7, grad(ctx, 395, 444, "rgba(214,232,240,.10)", "rgba(255,206,140,.16)"));
  lit(ctx, () => glow(ctx, v + vw / 2, 420, vw * 0.55, "rgba(255,180,80,.18)"));
  line(ctx, [v + 3, 420, v + vw - 3, 420], "rgba(232,240,244,.45)", 1);
  for (let i = 0; i < 3; i++) {
    const bx = v + vw * (0.12 + i * 0.16);
    poly(ctx, [[bx - 6, 415], [bx, 410], [bx + 6, 415], [bx, 419]], "#d89a3c", "#6a3a10"); // baklava
    dot(ctx, bx, 414, 1.3, "#6f8f3a");
    ell(ctx, bx, 435, 6.5, 4, "#e8b24e", "#7a4a14"); // saffron biscuit
    line(ctx, [bx - 2, 434, bx + 2, 436], "#b8321c", 1);
  }
  cup(ctx, v + vw * 0.6, 439); cup(ctx, v + vw * 0.6 + 13, 439);
  const sx = v + vw * 0.85, gold = linear(ctx, sx - 9, 0, sx + 9, 0, ["#6a3a12", "#ffe0a0", "#7a4616"]);
  halo(ctx, sx, 420, 26, 0.26);
  rr(ctx, sx - 8, 411, 16, 23, 7, gold, C.walnut);
  rr(ctx, sx - 3, 400, 6, 11, 2, gold, C.walnut);
  poly(ctx, [[sx - 9, 439], [sx - 5, 433], [sx + 5, 433], [sx + 9, 439]], gold);
  line(ctx, [sx - 7, 421, sx - 14, 415], "#d8ae60", 2);
  [0.5, 0.64].forEach((f) => {
    const x = v + vw * f;
    poly(ctx, [[x - 7, 412], [x + 7, 412], [x + 4, 419], [x - 4, 419]], "#8a4a2c", C.walnut);
    ell(ctx, x, 412, 7, 2.4, "#f0dfae", C.brass); dot(ctx, x, 412, 1.1, "#b8321c");
  });
  ell(ctx, v + vw * 0.35, 435, 5, 5, copper(v + vw * 0.35, 5), C.walnut);
  // two clean diagonal reflections, kept clear of the pastries
  [[0.07, 7], [0.13, 2]].forEach(([f, wide]) => poly(ctx, [[v + vw * f + 14, 398], [v + vw * f + 14 + wide, 398], [v + vw * f + wide, 438], [v + vw * f, 438]], "rgba(255,255,255,.11)"));
  // brass frame: top rail, plinth, corner posts
  const brass = linear(ctx, v, 0, v + vw, 0, ["#6c5028", "#f0d9a0", "#8f7248", "#d8ba80", "#5c4420"]);
  rr(ctx, v - 2, 393, vw + 4, 4, 2, brass);
  rr(ctx, v - 3, 439, vw + 6, 5, 1.5, brass);
  [v, v + vw - 2.5].forEach((px) => { rr(ctx, px, 396, 2.5, 44, 1, brass); dot(ctx, px + 1.25, 392, 2.2, C.gold, C.walnut); });
  line(ctx, [v + 6, 398.5, v + vw - 6, 398.5], "rgba(255,255,255,.35)", 0.8);
}

/* ───────── qawwali mehfil, front left ───────── */
const path = (ctx, fill, fn) => { ctx.beginPath(); fn(); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };

const INK = "#3b1e14";
const RIM = "rgba(255,190,96,.85)";

function curve(ctx, color, width, fn) {
  ctx.beginPath(); fn(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}
// filled shape with the same soft storybook outline everywhere
function inked(ctx, fill, fn) {
  path(ctx, fill, fn); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.stroke();
}

function head(ctx, o) {
  const { face, skin, hair, cap, turban, beard, mood, open } = o, f = face * 3;
  [-15.5, 15.5].forEach((d) => ell(ctx, d, 2, 3, 4, skin, INK));
  ell(ctx, 0, -2, 16.5, 16, hair, INK);
  inked(ctx, skin, () => { // round cheeks, small chin
    ctx.moveTo(-15, -4); ctx.bezierCurveTo(-17, 13, -8, 18, 0, 18);
    ctx.bezierCurveTo(8, 18, 17, 13, 15, -4); ctx.bezierCurveTo(9, -14, -9, -14, -15, -4);
  });
  [-8, 8].forEach((d) => glow(ctx, f + d, 8, 7, "rgba(178,62,48,.22)"));
  glow(ctx, -5, -3, 12, "rgba(255,226,190,.28)");
  curve(ctx, "rgba(255,230,200,.5)", 1.4, () => { ctx.moveTo(f - 0.8, -1); ctx.lineTo(f - 0.2, 5); });
  if (beard) inked(ctx, beard, () => {
    ctx.moveTo(-14, 4); ctx.bezierCurveTo(-13, 22, 13, 22, 14, 4);
    ctx.bezierCurveTo(8, 12, f + 6, 7, f, 8); ctx.bezierCurveTo(f - 6, 7, -8, 12, -14, 4);
  });
  [-6, 6].forEach((d) => {
    curve(ctx, INK, 1.2, () => ctx.arc(f + d, -1, 4, Math.PI * 1.25, Math.PI * 1.75));
    if (mood === "open") { ell(ctx, f + d, 2, 2.1, 2.8, "#2a120c"); dot(ctx, f + d + 0.8, 1, 0.8, "#fff6e8"); }
    else curve(ctx, INK, 1.6, () => ctx.arc(f + d, 4, 2.8, Math.PI * 1.15, Math.PI * 1.85)); // happy closed eyes
    ell(ctx, f + d * 1.55, 7, 3.2, 2, "rgba(226,84,84,.38)");
  });
  curve(ctx, "rgba(120,60,36,.7)", 1.1, () => { ctx.moveTo(f, 3); ctx.quadraticCurveTo(f + face * 2, 6.5, f, 6.5); });
  if (open > 0) ell(ctx, f, 11.5, 2.8, 1.2 + open * 2.6, "#7a2420", INK);
  else curve(ctx, "#7a2420", 1.4, () => ctx.arc(f, 8, 3.6, Math.PI * 0.2, Math.PI * 0.8));
  // headwear
  inked(ctx, linear(ctx, -17, 0, 17, 0, ["rgba(70,40,24,1)", cap, cap]), () => {
    ctx.moveTo(-16, -6); ctx.bezierCurveTo(-18, -27, 18, -27, 16, -6); ctx.quadraticCurveTo(0, -13, -16, -6);
  });
  if (turban) {
    [-15, -10, -5].forEach((y) => curve(ctx, "rgba(70,30,20,.5)", 1.2, () => { ctx.moveTo(-14, y); ctx.quadraticCurveTo(0, y - 8, 14, y + 2); }));
    dot(ctx, f, -13, 2.6, "#e8c272", INK);
  } else {
    curve(ctx, "#b8873c", 2, () => { ctx.moveTo(-14.5, -8); ctx.quadraticCurveTo(0, -14, 14.5, -8); });
    for (let d = -10; d <= 10; d += 5) dot(ctx, d, -15 + Math.abs(d) * 0.18, 0.9, "#8a5a28");
  }
  curve(ctx, RIM, 1.5, () => ctx.arc(0, -6, 15.5, Math.PI * 1.55, Math.PI * 1.92));
}

// seated cross-legged around the floor point (0, 0); about 100 units tall
function performer(ctx, x, y, o) {
  const { coat, dark, vest, pose, t = 0, phase = 0, face = 1 } = o;
  const beat = t * 1.25 * Math.PI + phase * 0.35; // slow, warm tempo (75 bpm)
  const sway = Math.sin(beat / 2) * 0.045, clap = Math.abs(Math.sin(beat / 2));
  const lift = Math.sin(beat);
  scoped(ctx, () => {
    ctx.translate(x, y);
    const cloth = linear(ctx, -34, 0, 34, 0, [dark, coat, coat, dark]);
    inked(ctx, cloth, () => { // folded legs
      ctx.moveTo(-37, -2); ctx.bezierCurveTo(-42, -22, -16, -28, 0, -23);
      ctx.bezierCurveTo(16, -28, 42, -22, 37, -2); ctx.bezierCurveTo(18, 6, -18, 6, -37, -2);
    });
    curve(ctx, shade(0.45), 1.5, () => { ctx.moveTo(-30, -6); ctx.quadraticCurveTo(-8, -16, 16, 0); ctx.moveTo(30, -6); ctx.quadraticCurveTo(12, -15, -4, -4); });
    [-20, 21].forEach((d) => ell(ctx, d, 0, 6.5, 3.6, o.skin, INK)); // tucked feet
    ctx.translate(0, -16); ctx.rotate(sway); ctx.translate(0, 16);
    inked(ctx, cloth, () => { // pheran
      ctx.moveTo(-25, -14); ctx.bezierCurveTo(-25, -42, -26, -58, -9, -61);
      ctx.lineTo(9, -61); ctx.bezierCurveTo(26, -58, 25, -42, 25, -14); ctx.quadraticCurveTo(0, -8, -25, -14);
    });
    [-12, -3, 11].forEach((d) => curve(ctx, shade(0.22), 2.2, () => { ctx.moveTo(d * 0.6, -36); ctx.quadraticCurveTo(d * 1.3, -24, d, -13); }));
    [-1, 1].forEach((d) => { // embroidered waistcoat
      inked(ctx, vest, () => {
        ctx.moveTo(d * 7, -60); ctx.quadraticCurveTo(d * 23, -57, d * 21, -19);
        ctx.lineTo(d * 7, -17); ctx.quadraticCurveTo(d * 10, -40, d * 3, -51);
      });
      curve(ctx, "#d9ac5c", 1.2, () => { ctx.moveTo(d * 5, -52); ctx.quadraticCurveTo(d * 12, -40, d * 9, -19); });
      for (let i = 0; i < 4; i++) dot(ctx, d * 15, -47 + i * 8, 1.1, "#e8c272");
      curve(ctx, shade(0.3), 1.4, () => { ctx.moveTo(d * 19, -30); ctx.quadraticCurveTo(d * 13, -24, d * 14, -17); });
      curve(ctx, RIM, 1.4, () => { ctx.moveTo(d * 10, -60); ctx.quadraticCurveTo(d * 22, -57, d * 23, -44); });
    });
    curve(ctx, "#d9ac5c", 1.6, () => { ctx.moveTo(-7, -60); ctx.quadraticCurveTo(0, -53, 7, -60); });
    for (let i = 0; i < 4; i++) dot(ctx, 0, -48 + i * 8, 1, "#d9ac5c");
    inked(ctx, vest, () => { // shawl over one shoulder
      ctx.moveTo(-face * 22, -54); ctx.quadraticCurveTo(-face * 8, -61, -face * 3, -56);
      ctx.lineTo(face * 17, -17); ctx.lineTo(face * 4, -14);
    });
    curve(ctx, "#e8c272", 1.3, () => { ctx.moveTo(-face * 4, -56); ctx.lineTo(face * 15, -18); });
    for (let i = 0; i < 4; i++) paisley(ctx, -face * 9 + face * i * 5.4, -49 + i * 9, 0.28, face, "#f0d08a");
    scoped(ctx, () => {
      ctx.translate(face * 1.5, -75 + Math.max(0, lift) * 0.8);
      ctx.rotate(face * 0.05 + Math.sin(beat / 2) * (pose === "sing" ? 0.14 : 0.07));
      head(ctx, { ...o, face, mood: pose === "tabla" ? "open" : "happy",
        open: pose === "sing" ? 0.7 + 0.3 * Math.sin(t * 2.4) : pose === "clap" ? Math.max(0, Math.sin(t * 2.4 + phase)) * 0.6 : 0 });
    });
  });
}

// sleeves and hands, drawn after the instruments so fingers rest on top of them
function arms(ctx, x, y, o) {
  const { coat, dark, skin, pose, t = 0, phase = 0 } = o;
  const beat = t * 1.25 * Math.PI + phase * 0.35;
  const gap = 3.5 + Math.abs(Math.sin(beat)) * 10;
  const L = Math.max(0, Math.sin(beat * 2)), R = Math.max(0, -Math.sin(beat * 2)), pump = Math.sin(beat);
  const sets = pose === "sing"
    ? [[[-18, -54], [-31, -34], [-13, -27]], [[18, -54], [35, -52], [37 + pump * 3, -76 - pump * 5]]]
    : pose === "clap"
      ? [[[-18, -54], [-28, -34], [-gap, -42]], [[18, -54], [28, -34], [gap, -43]]]
      : pose === "keys"
        ? [[[-18, -54], [-40, -42], [-35 - pump * 3, -22]], [[18, -54], [32, -40], [14 + Math.sin(beat * 2) * 4, -29 - L * 1.5]]]
        : [[[-18, -54], [-33, -36], [-17, -23 - L * 8]], [[18, -54], [33, -36], [17, -23 - R * 8]]];
  scoped(ctx, () => {
    ctx.translate(x, y);
    ctx.translate(0, -16); ctx.rotate(Math.sin(beat / 2) * 0.045); ctx.translate(0, 16);
    sets.forEach((a, i) => {
      const [sx, sy, ex, ey, hx, hy] = a.flat();
      const sleeve = (c, w) => curve(ctx, c, w, () => { ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy); });
      sleeve(INK, 12.5); sleeve(dark, 10.5); sleeve(coat, 7);
      ell(ctx, hx, hy, 4.8, 4.2, skin, INK);
      if (pose === "sing" && i === 1) [-3.5, 0, 3.5].forEach((d) => curve(ctx, skin, 2.4, () => { ctx.moveTo(hx + d * 0.5, hy - 2); ctx.lineTo(hx + d, hy - 8); }));
    });
  });
}

function harmonium(ctx, x, y, t) {
  const pump = (Math.sin(t * 1.25 * Math.PI) + 1) / 2, bw = 7 + pump * 6;
  shadow(ctx, x, y + 2, 46, 8, 0.65);
  poly(ctx, [[x - 30, y - 27], [x - 30 - bw, y - 30], [x - 30 - bw, y - 3], [x - 30, y - 1]], "#5c1c26", INK); // bellows
  for (let d = 3; d < bw; d += 3) line(ctx, [x - 30 - d, y - 28, x - 30 - d, y - 3], "#d9ac5c", 0.8);
  rr(ctx, x - 33 - bw, y - 31, 4, 29, 1.5, "#6a3f22", INK);
  rr(ctx, x - 31, y - 26, 62, 26, 3, grad(ctx, y - 26, y, "#9a6034", "#4a2612"), INK);
  poly(ctx, [[x - 31, y - 25], [x - 27, y - 34], [x + 27, y - 34], [x + 31, y - 25]], "#7a4a28", INK);
  rr(ctx, x - 26, y - 33, 52, 8, 1, "#f4ead0", INK);
  for (let d = -22; d < 26; d += 4) line(ctx, [x + d, y - 33, x + d, y - 25], "rgba(60,40,20,.7)", 0.6);
  for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) rr(ctx, x - 23.5 + i * 4, y - 33, 2.4, 5, 0.5, "#170c08");
  for (let d = -21; d <= 21; d += 8.4) { dot(ctx, x + d, y - 19, 2.4, "#e8c272", "#4a3216"); dot(ctx, x + d - 0.7, y - 19.7, 0.7, "#fff6d8"); }
  [-13, 0, 13].forEach((d) => { rr(ctx, x + d - 5, y - 13, 10, 9, 4, "#3a1c0e", C.brass); paisley(ctx, x + d, y - 8, 0.2, 1, C.gold); });
}

function drum(ctx, x, y, rx, h, metal) {
  shadow(ctx, x, y + 1, rx + 10, 7, 0.65);
  ell(ctx, x, y, rx * 0.95, 4.5, "#7c222e", "#d9ac5c"); // cushion ring
  inked(ctx, linear(ctx, x - rx - 4, 0, x + rx + 4, 0, metal ? ["#4a4440", "#f1e9dc", "#8a8078", "#3a3432"] : ["#3a1a0c", "#b8743c", "#6a3418", "#2a1208"]), () => {
    ctx.moveTo(x - rx, y - h); ctx.bezierCurveTo(x - rx - 7, y - h * 0.45, x - rx, y, x, y);
    ctx.bezierCurveTo(x + rx, y, x + rx + 7, y - h * 0.45, x + rx, y - h);
  });
  for (let d = -rx + 1; d < rx - 4; d += 6) line(ctx, [x + d, y - h + 3, x + d + 3, y - 5, x + d + 6, y - h + 3], "#e6cc94", 0.9);
  if (!metal) [-7, 3].forEach((d) => rr(ctx, x + d, y - h * 0.55, 4, 7, 1.5, "#d9a466", INK)); // tuning pegs
  [-0.7, 0, 0.7].forEach((f) => line(ctx, [x + rx * f, y - h + 3, x + rx * f * 0.8, y - 3], "#7a4420", 2.2)); // leather straps
  ell(ctx, x, y - h, rx, rx * 0.4, "#ead9b0", INK);
  ell(ctx, x, y - h, rx * 0.8, rx * 0.32, null, "rgba(122,84,48,.7)");
  ell(ctx, x + (metal ? 2 : 0), y - h, rx * 0.44, rx * 0.18, "#17100e");
}

const skinA = "#f0c29a", skinB = "#dca178";
// back row first; every head stays visible in the arc
const PARTY = [
  { x: 68, y: -40, pose: "clap", face: 1, phase: 0, coat: "#8a6428", dark: "#43300f", vest: "#5c1c26", cap: "#efe4c8", hair: "#2a1710", skin: skinB, beard: "#3a241a" },
  { x: 174, y: -40, pose: "sing", face: 0.6, phase: 0, coat: "#6e1f2e", dark: "#430f18", vest: "#24385a", cap: "#f1e3c0", turban: true, hair: "#2a1710", skin: skinA, beard: "#4a3024" },
  { x: 278, y: -40, pose: "clap", face: -0.4, phase: 0.6, coat: "#27314f", dark: "#10162a", vest: "#5c1c26", cap: "#5c1c26", hair: "#3a2014", skin: skinA },
  { x: 106, y: -2, pose: "keys", face: 0.8, phase: 1, coat: "#e6d8ba", dark: "#a8977a", vest: "#5a3a22", cap: "#24385a", hair: "#8a7c70", skin: skinA, beard: "#d8d0c4" },
  { x: 250, y: -2, pose: "tabla", face: -0.3, phase: 0.5, coat: "#7e2434", dark: "#3c0e18", vest: "#6a2a2c", cap: "#efe4c8", hair: "#2a1710", skin: skinB },
];

const diyas = [[30, 14], [178, 17], [326, 14]];
const scene = { H: 700, t: 0 }; // last frame size and beat, so the counter redraw matches
const mehfilSpot = () => clamp(scene.H - 120, 624, 860); // leaves air below the rug
const qawwaliScale = (W) => 0.75 * clamp(Math.min(W / 780, (mehfilSpot() - 420) / 125), 0.8, 2.2);

// still things on the floor: belongs to the static layer
function qawwaliGround(ctx, W) {
  const k = qawwaliScale(W);
  scoped(ctx, () => {
    ctx.translate(0, mehfilSpot()); ctx.scale(k, k);
    shadow(ctx, 176, -4, 210, 52, 0.7);
    const back = (x) => mehfilBack(W, k, x);
    mandapAlcove(ctx, W, k);
    const rug = (i) => [[back(10) + i, -68 + i * 0.6], [back(344) - i, -68 + i * 0.6], [344 - i, 22 - i * 0.6], [10 + i, 22 - i * 0.6]];
    poly(ctx, rug(0), "#3c0d16", "#c99c50");
    poly(ctx, rug(5), "#b8955c", INK);
    poly(ctx, rug(11), grad(ctx, -62, 16, "#4a101c", "#7c2230"), "#e8c272");
    for (let x = 36; x < 322; x += 13) { paisley(ctx, x, 12, 0.26, 1, C.gold); if (x > 52 && x < 294) star(ctx, x + 4, -63, 2.6, "#e8c272"); }
    for (let x = 14; x < 342; x += 5) line(ctx, [x, 22, x - 1, 27], "#d8c49a", 1); // fringe
    bolster(ctx, 88, -80, 66, "#24385a"); // gao-takiya
    bolster(ctx, 196, -80, 66, "#5c1c26");
    [14, 340].forEach((x) => { shadow(ctx, x + 3, 6, 30, 9, 0.8); shadow(ctx, x, 5, 17, 4, 0.9); });
    PARTY.forEach((p) => shadow(ctx, p.x + 3, p.y + 1, 46, 11, 0.7));
    diyas.forEach(([x, y]) => ell(ctx, x, y + 4, 8, 3, "#a8844a", "#3a2a12"));
  });
}

/* ───────── mandap over the mehfil (mehfil units: floor at y = 0) ───────── */
const BRASS = ["#6e4b1f", "#c99b42", "#f6dc93", "#c99b42", "#6e4b1f"];
const WOOD = ["#160a05", "#4a2a18", "#7a4a2b", "#3a2012", "#140904"];
const brassX = (c, a, b) => linear(c, a, 0, b, 0, BRASS);
const woodX = (c, a, b) => linear(c, a, 0, b, 0, WOOD);
// point under the front arch, u from -1 (left spring) to 1 (right spring)
const archAt = (u) => [177 + 151 * u, -118 - 56 * Math.sqrt(Math.max(0, 1 - u * u))];
const LANTERNS = [-0.36, 0.36];
// floor corner at the back of the rug, following the room's vanishing point
function mehfilBack(W, k, x) {
  const vx = W / 2 / k, vy = (536 - (clamp(scene.H - 36, 684, 920) - 536) * (0.45 / 0.17) - mehfilSpot()) / k;
  return vx + (x - vx) * ((-68 - vy) / (22 - vy));
}

// turned, fluted walnut column: base at (0, 0), top at y = -188
function pillar(c) {
  c.fillStyle = woodX(c, -7, 7); c.fillRect(-7, -116, 14, 100);
  [-4, 0, 4].forEach((x) => { // flutes: dark groove, lit edge
    line(c, [x, -112, x * 1.1, -22], shade(0.7), 1.6);
    line(c, [x + 1.2, -112, x * 1.1 + 1.2, -22], gilt(0.22), 0.6);
  });
  rr(c, -9, -188, 18, 62, 2, woodX(c, -9, 9), "#120804"); // upper post
  well(c, -5.5, -178, 11, 42); star(c, 0, -157, 4.6, "#c99b42");
  [[-126, 12], [-118, 9], [-68, 8], [-20, 9]].forEach(([y, w]) => rr(c, -w, y, w * 2, 4, 2, brassX(c, -w, w), "#3a2408"));
  [[-108, -1, 7], [-22, 1, 10]].forEach(([y, d, h]) => { // lotus capital and base
    [-7, 7, -3.5, 3.5, 0].forEach((x) => path(c, woodX(c, x - 4, x + 4), () => {
      c.moveTo(x - 4, y - d * h * 0.4); c.quadraticCurveTo(x - 4, y + d * h * 0.5, x * 1.35, y + d * h);
      c.quadraticCurveTo(x + 4, y + d * h * 0.5, x + 4, y - d * h * 0.4);
      c.strokeStyle = "rgba(201,155,66,.8)"; c.lineWidth = 0.7; c.stroke();
    }));
  });
  board(c, -13, -12, 26, 14, 2, "#5a3520", "#1c0e07");
  rr(c, -11, -7, 22, 3, 1, brassX(c, -11, 11));
  [-7, 0, 7].forEach((x) => dot(c, x, -5.5, 1, "#fff0bf"));
}

function column(c, x, y, sx = 1, sy = 1) {
  scoped(c, () => { c.translate(x, y); c.scale(sx, sy); pillar(c); });
}

// backlit brocade alcove and rear posts, painted once into the static layer
function mandapAlcove(ctx, W, k) {
  const l = mehfilBack(W, k, 16), r = mehfilBack(W, k, 338), m = (l + r) / 2, wall = [[l, -188], [r, -188], [r, -66], [l, -66]];
  scoped(ctx, () => {
    trace(ctx, wall); ctx.closePath(); ctx.clip();
    ctx.fillStyle = grad(ctx, -188, -66, "#1d0509", "#4c111c"); ctx.fillRect(l, -188, r - l, 122);
    for (let y = -172, j = 0; y < -66; y += 17, j++)
      for (let x = l + 8 + (j % 2) * 9; x < r; x += 18) paisley(ctx, x, y, 0.42, j % 2 ? -1 : 1, "rgba(201,155,66,.3)");
    for (let x = l; x < r; x += 22) line(ctx, [x, -188, x, -66], shade(0.3), 6);
    [-54, 54].forEach((d) => pool(ctx, m + d, -138, 80, 66, amber(0.2)));
    ctx.fillStyle = grad(ctx, -188, -140, shade(0.75), shade(0)); ctx.fillRect(l, -188, r - l, 48);
    ctx.fillStyle = grad(ctx, -90, -66, shade(0), shade(0.6)); ctx.fillRect(l, -90, r - l, 24);
  });
  [[l, 16], [r, 338]].forEach(([x, front]) => { // side returns and rear posts
    poly(ctx, [[front, -188], [x, -182], [x, -174], [front, -178]], "#2a160c", "#6e4b1f");
    shadow(ctx, x, -66, 16, 5, 0.8);
    column(ctx, x, -68, 0.6, 0.64);
  });
}

// pomegranate velvet, tied back with braided zari
function mandapCurtains(ctx, t) {
  [1, -1].forEach((d) => scoped(ctx, () => {
    ctx.translate(177, 0); ctx.scale(d, 1); ctx.translate(-177, 0);
    const sway = Math.sin(t * 0.9 + d) * 1.6;
    path(ctx, linear(ctx, 18, 0, 76, 0, ["#22040b", "#6d1427", "#33070f", "#7e1a30", "#2b050d", "#5c1021"]), () => {
      ctx.moveTo(18, -184); ctx.lineTo(82, -184);
      ctx.bezierCurveTo(62, -140, 42, -104, 29, -83);
      ctx.bezierCurveTo(40 + sway, -60, 45 + sway, -30, 43 + sway, -3);
      ctx.quadraticCurveTo(30, 3, 18, -4);
    });
    [[68, 36], [52, 28], [36, 23]].forEach(([top, mid]) => {
      curve(ctx, "rgba(10,0,3,.6)", 4, () => { ctx.moveTo(top, -183); ctx.quadraticCurveTo(top - 10, -118, 25, -82); ctx.quadraticCurveTo(mid + sway, -48, mid + sway, -5); });
      curve(ctx, "rgba(255,150,110,.28)", 1.3, () => { ctx.moveTo(top + 4, -183); ctx.quadraticCurveTo(top - 6, -118, 27, -82); ctx.quadraticCurveTo(mid + 4 + sway, -48, mid + 4 + sway, -6); });
    });
    curve(ctx, "#6e4b1f", 5, () => { ctx.moveTo(18, -88); ctx.quadraticCurveTo(27, -76, 33, -86); });
    for (let i = 0; i <= 6; i++) dot(ctx, 19 + i * 2.3, -86.5 + Math.sin((i / 6) * Math.PI) * 5, 1.5, i % 2 ? "#f6dc93" : "#c99b42");
    line(ctx, [28, -82, 29 + sway, -70], "#c99b42", 1.2);
    dot(ctx, 29 + sway, -69, 2.8, "#c99b42");
    for (let i = -3; i <= 3; i++) line(ctx, [29 + sway, -68, 29 + sway + i * 1.3, -57], i % 2 ? "#f6dc93" : "#9a7030", 0.9);
  }));
}

function kalash(c, x, y, s) {
  scoped(c, () => {
    c.translate(x, y); c.scale(s, s);
    [[0, 5, 2.5], [-6, 4, 4], [-12, 2.6, 2]].forEach(([py, rx, ry]) => ell(c, 0, py, rx, ry, brassX(c, -rx, rx), "#3a2408"));
    poly(c, [[-1.4, -13], [0, -23], [1.4, -13]], "#f6dc93", "#6e4b1f");
  });
}

function dome(c, x, rx, h) {
  const y = -213;
  const shape = () => {
    c.moveTo(x - rx * 0.78, y);
    c.bezierCurveTo(x - rx * 1.2, y - h * 0.62, x - rx * 0.12, y - h * 0.62, x, y - h);
    c.bezierCurveTo(x + rx * 0.12, y - h * 0.62, x + rx * 1.2, y - h * 0.62, x + rx * 0.78, y);
  };
  path(c, linear(c, x - rx, y - h, x + rx, y, ["#8a6128", "#f6dc93", "#c99b42", "#6e4b1f", "#2e1d0a"]), shape);
  [-0.72, -0.4, 0, 0.4, 0.72].forEach((f) => {
    curve(c, "rgba(62,36,8,.75)", 1, () => { c.moveTo(x + rx * f * 0.8, y); c.quadraticCurveTo(x + rx * f * 1.35, y - h * 0.5, x, y - h); });
    curve(c, gilt(0.35), 0.5, () => { c.moveTo(x + rx * f * 0.8 - 1.2, y); c.quadraticCurveTo(x + rx * f * 1.35 - 1.2, y - h * 0.5, x, y - h); });
  });
  board(c, x - rx * 0.9, y - 2, rx * 1.8, 6, 2);
  kalash(c, x, y - h - 2, rx > 40 ? 1 : 0.8);
}

// cusped arch edge, left to right or back again
function cusps(c, dir) {
  const n = 11;
  for (let i = 1; i <= n; i++) {
    const a = archAt(dir * (-Math.cos(((i - 1) / n) * Math.PI))), b = archAt(dir * (-Math.cos((i / n) * Math.PI)));
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    c.quadraticCurveTo(177 + (mx - 177) * 1.09, -118 + (my + 118) * 1.13, b[0], b[1]);
  }
}

function spandrel(c) {
  const shape = () => {
    c.beginPath(); c.moveTo(20, -188); c.lineTo(334, -188); c.lineTo(334, -102); c.lineTo(328, -118);
    cusps(c, -1); c.lineTo(20, -102); c.closePath();
  };
  scoped(c, () => {
    shape(); c.fillStyle = "#1c0d07"; c.fill(); c.clip();
    // pinjrakari: three crossing lath directions
    [0, 60, -60].forEach((deg) => scoped(c, () => {
      c.translate(177, -150); c.rotate((deg * Math.PI) / 180);
      for (let v = -180; v <= 180; v += 9) {
        line(c, [-190, v + 1.3, 190, v + 1.3], shade(0.8), 1.8);
        line(c, [-190, v, 190, v], "#8a5a32", 1.2);
      }
    }));
    for (const x of [38, 316]) { star(c, x, -169, 11, "#4a2a18"); dot(c, x, -169, 3, "#c99b42"); }
  });
  shape(); c.strokeStyle = "#120804"; c.lineWidth = 6; c.stroke();
  shape(); c.strokeStyle = brassX(c, 20, 334); c.lineWidth = 2; c.stroke();
}

function bloom(c, x, y, n) {
  if (n % 7 === 3) {
    for (let i = 0; i < 8; i++) dot(c, x + Math.cos(i * 0.785) * 2.3, y + Math.sin(i * 0.785) * 2.3, 1.5, i % 2 ? "#b86a18" : "#d18a24");
    dot(c, x, y, 1.7, "#e8a83c");
  } else {
    ell(c, x + (n % 2 ? 1.1 : -1.1), y, 1.3, 2, "#f4ecd2");
    dot(c, x, y - 1.6, 0.6, "#8a9a5a");
  }
}

function garlands(c, res) {
  scoped(c, () => {
    c.shadowColor = "rgba(8,3,1,.75)"; c.shadowBlur = 3 * res; c.shadowOffsetX = 2 * res; c.shadowOffsetY = 3 * res;
    const knots = [-0.96, -0.66, -0.34, 0, 0.34, 0.66, 0.96];
    let n = 0;
    for (let s = 0; s < knots.length - 1; s++) for (let i = 0; i < 12; i++) {
      const f = i / 12, [x, y] = archAt(lerp(knots[s], knots[s + 1], f));
      bloom(c, x, y + 1 + Math.sin(f * Math.PI) * 5, n++);
    }
    [[31, -82], [40, -104], [314, -104], [323, -82]].forEach(([x, end], j) => {
      const top = archAt((x - 177) / 151)[1];
      for (let y = top, i = j; y < end; y += 4.6, i++) bloom(c, x + Math.sin(y * 0.07 + j) * 1.6, y, i);
      dot(c, x, end + 3, 2.4, "#c97a1e");
    });
    knots.slice(1, -1).forEach((u) => { const [x, y] = archAt(u); bloom(c, x, y + 2, 3); });
  });
}

function hangings(c) {
  LANTERNS.forEach((u) => {
    const [x, y] = archAt(u);
    line(c, [x, y, x, y + 9], "#c99b42", 1);
    poly(c, [[x - 8, y + 15], [x, y + 7], [x + 8, y + 15]], brassX(c, x - 8, x + 8), "#3a2408");
    rr(c, x - 6, y + 15, 12, 15, 3, brassX(c, x - 6, x + 6), "#3a2408");
    for (let i = 0; i < 9; i++) dot(c, x - 3.4 + (i % 3) * 3.4, y + 18.5 + Math.floor(i / 3) * 4, 1.05, "#ffe2a0");
    poly(c, [[x - 6, y + 30], [x, y + 36], [x + 6, y + 30]], "#8a6128", "#3a2408");
  });
  [-0.62, 0, 0.62].forEach((u) => {
    const [x, y] = archAt(u);
    line(c, [x, y, x, y + 5], "#c99b42", 0.8);
    path(c, brassX(c, x - 4, x + 4), () => { c.moveTo(x - 4.2, y + 11); c.quadraticCurveTo(x - 3, y + 3, x, y + 4); c.quadraticCurveTo(x + 3, y + 3, x + 4.2, y + 11); });
    dot(c, x, y + 12.2, 1.2, "#f6dc93");
  });
}

function mandapFrame(c, res = 1) {
  spandrel(c);
  [[64, 32, 28], [290, 32, 28], [177, 54, 44]].forEach(([x, rx, h]) => dome(c, x, rx, h));
  board(c, -2, -210, 358, 24, 3, "#66391f", "#241108");
  grain(c, 0, -208, 354, 20, 70, 5);
  frieze(c, 6, 348, -198, 22, 0.55);
  [-210, -188].forEach((y) => rr(c, -4, y - 2, 362, 4, 2, brassX(c, -4, 358)));
  for (let x = 4; x < 352; x += 9) dot(c, x, -184, 2, "#3a2012", "#c99b42"); // carved drop beading
  column(c, 14, 4); column(c, 340, 4);
  garlands(c, res);
  hangings(c);
}

let mandapArt;
function mandap(ctx, k, base, t) {
  const res = k * Math.min(2, ctx.getTransform?.().a || 1);
  scoped(ctx, () => {
    ctx.translate(0, base); ctx.scale(k, k);
    mandapCurtains(ctx, t);
    if (mandapArt?.res !== res) {
      const el = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1)
        : typeof document !== "undefined" ? document.createElement("canvas") : null;
      if (el) {
        el.width = Math.ceil(384 * res); el.height = Math.ceil(304 * res);
        const c = el.getContext("2d");
        c.setTransform(res, 0, 0, res, 14 * res, 290 * res);
        mandapFrame(c, res);
        mandapArt = { el, res };
      }
    }
    if (mandapArt) ctx.drawImage(mandapArt.el, -14, -290, 384, 304);
    else mandapFrame(ctx);
    LANTERNS.forEach((u, i) => { // lantern light falling on the party
      const [x, y] = archAt(u), f = 1 + 0.08 * Math.sin(t * 7 + i * 2) + 0.05 * Math.sin(t * 13 + i);
      pool(ctx, x, -92, 64, 82, amber(0.085 * f));
    });
  });
}

// the moving ensemble, repainted each frame onto one reused bitmap
let stage;
function qawwali(ctx, W) {
  const k = qawwaliScale(W), base = mehfilSpot(), t = scene.t;
  const box = { x: 0, y: base - 160 * k, w: 370 * k, h: 190 * k };
  const res = Math.min(2, ctx.getTransform?.().a || 1), pw = Math.ceil(box.w * res), ph = Math.ceil(box.h * res);
  stage ??= typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1)
    : typeof document !== "undefined" ? document.createElement("canvas") : null;
  if (!stage) { ensemble(ctx, k, base, t); return mandap(ctx, k, base, t); }
  if (stage.width !== pw || stage.height !== ph) { stage.width = pw; stage.height = ph; }
  const c = stage.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pw, ph);
  c.setTransform(res, 0, 0, res, -box.x * res, -box.y * res);
  ensemble(c, k, base, t);
  scoped(c, () => { // warm lantern light from the room side, gentle falloff
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = linear(c, box.x + box.w, box.y, box.x, box.y + box.h, ["rgba(255,170,80,.16)", "rgba(255,170,80,0)", "rgba(20,6,2,.28)"]);
    c.fillRect(box.x, box.y, box.w, box.h);
  });
  ctx.drawImage(stage, box.x, box.y, box.w, box.h);
  mandap(ctx, k, base, t);
}

function ensemble(ctx, k, base, t) {
  scoped(ctx, () => {
    ctx.translate(0, base); ctx.scale(k, k);
    const back = PARTY.slice(0, 3), front = PARTY.slice(3);
    back.forEach((p) => { performer(ctx, p.x, p.y, { ...p, t }); arms(ctx, p.x, p.y, { ...p, t }); });
    front.forEach((p) => performer(ctx, p.x, p.y, { ...p, t }));
    harmonium(ctx, 114, 7, t);
    drum(ctx, 233, 9, 13, 30, false); // dayan
    drum(ctx, 269, 10, 16, 27, true); // bayan
    front.forEach((p) => arms(ctx, p.x, p.y, { ...p, t }));
    diyas.forEach(([x, y], n) => {
      const f = 1 + Math.sin(t * 9 + n * 2) * 0.14;
      ell(ctx, x, y + 1 - 2 * f, 2.2, 5 * f, "#ffb04a"); ell(ctx, x, y, 1, 2.6 * f, "#fff4d2");
    });
  });
}

/* ───────── library rack, front right ───────── */
const rackRect = (W) => {
  const w = clamp(W * 0.17, 90, 190);
  return { x: W - w - 2, y: 236, w, h: 404 };
};

function bookshelf(ctx, W) {
  const r = rackRect(W), { x, y, w, h } = r, d = w * 0.13;
  shadow(ctx, x + w * 0.35, y + h, w * 0.85, 22, 0.7);
  poly(ctx, [[x, y + 27], [x - d, y + 40], [x - d, y + h - 10], [x, y + h]], linear(ctx, x - d, 0, x, 0, ["#130804", "#3c2213"]));
  [0.27, 0.62].forEach((f) => poly(ctx, [[x - 3, y + h * f], [x - d + 4, y + h * f + 9], [x - d + 4, y + h * f + 100], [x - 3, y + h * f + 104]], "rgba(0,0,0,.35)", "rgba(190,146,92,.25)"));
  // rackFront scales around the bottom centre, so its crown extends above
  // the original prop box. sculpt() uses this box as a hard bitmap clip.
  const rackPadX = (KIT_SCALE - 1) * w / 2 + 16;
  const rackPadTop = (KIT_SCALE - 1) * h + 30;
  const rackPadBottom = 14;
  sculpt(ctx, {
    x: x - rackPadX,
    y: y - rackPadTop,
    w: w + rackPadX * 2,
    h: h + rackPadTop + rackPadBottom,
  }, (c) => rackFront(c, r), (c) => {
    c.fillStyle = linear(c, x, y, x + w * 0.7, y + h, ["rgba(255,186,112,.2)", "rgba(0,0,0,0)", "rgba(0,0,0,.45)"]);
    c.fillRect(x - 12, y - 4, w + 24, h + 10);
  });
}

// Kashmiri brass jaali floor lamp with a floating, shimmering net veil.
// Pass `t` (seconds) from the render loop to animate; it is optional.
function standingLamp(ctx, W, t = performance.now() / 1000) {
  const shelf = rackRect(W);
  const x = shelf.x - 48, top = 352, base = 668;
  const TAU = Math.PI * 2;
  const flicker = 1 + Math.sin(t * 2.3) * 0.035 + Math.sin(t * 5.7) * 0.02;

  const metal = (half) => {
    const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
    [[0, "#3b1e14"], [0.22, "#8a5a27"], [0.38, "#f6dc9a"], [0.5, "#c3903f"],
     [0.78, "#75481f"], [0.9, "#b88a45"], [1, "#3b1e14"]].forEach(s => g.addColorStop(s[0], s[1]));
    return g;
  };
  const oval = (y, rx, ry, fill) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  };
  const glow = (cx, cy, r, sy, rgb, a) => {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    ctx.translate(cx, cy); ctx.scale(1, sy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.restore();
  };
  // Lathe-turned profile: [y, halfWidth] pairs, mirrored around x.
  const turned = (pts) => {
    const half = Math.max(...pts.map(p => p[1]));
    ctx.beginPath();
    pts.forEach(([y, w], i) => i ? ctx.lineTo(x + w, y) : ctx.moveTo(x + w, y));
    [...pts].reverse().forEach(([y, w]) => ctx.lineTo(x - w, y));
    ctx.closePath();
    ctx.fillStyle = metal(half); ctx.fill();
    ctx.strokeStyle = "#3b1e14"; ctx.lineWidth = 0.7; ctx.stroke();
  };

  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";

  // Light on the floor and air
  shadow(ctx, x, base + 2, 45, 10, 0.6);
  glow(x, base, 80, 0.22, "255,176,82", 0.45 * flicker);
  glow(x, top + 14, 115, 1, "255,170,80", 0.38 * flicker);

  // Stepped, beaded foot
  oval(base, 36, 7, metal(36));
  turned([[base - 14, 14], [base - 9, 25], [base - 3, 30], [base, 34]]);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (i / 10);
    ctx.beginPath(); ctx.arc(x - Math.cos(a) * 31, base + Math.sin(a) * 4.6, 1.5, 0, TAU);
    ctx.fillStyle = "#f2d28a"; ctx.fill();
  }

  // Slender stem with turned knops
  turned([[top + 54, 3.5], [base - 14, 4.5]]);
  [[top + 66, 8, 9], [top + 140, 10, 18], [top + 222, 7, 9], [base - 30, 11, 17]].forEach(([y, w, h]) => {
    turned([[y - h, 3.5], [y - h * 0.7, 6], [y - h * 0.55, 4], [y, w],
            [y + h * 0.55, 4], [y + h * 0.7, 6], [y + h, 3.5]]);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 0.5) * w * 0.85, y, 0.9, 0, TAU);
      ctx.fillStyle = "#3b1e14"; ctx.fill();
    }
  });
  turned([[top + 46, 15], [top + 51, 8], [top + 58, 4]]);

  // Onion-dome shade: half-width at height v (0 = crown, 1 = rim)
  const sTop = top - 24, sH = 66;
  const keys = [[0, 4], [0.12, 11], [0.3, 23], [0.5, 30], [0.68, 31], [0.84, 27], [1, 21]];
  const radius = (v) => {
    let i = 1;
    while (i < keys.length - 1 && v > keys[i][0]) i++;
    const [a, ra] = keys[i - 1], [b, rb] = keys[i];
    return ra + (rb - ra) * (v - a) / (b - a);
  };
  const dome = () => {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) ctx.lineTo(x + radius(i / 30), sTop + i / 30 * sH);
    for (let i = 30; i >= 0; i--) ctx.lineTo(x - radius(i / 30), sTop + i / 30 * sH);
    ctx.closePath();
  };

  // Amber glass lit from within
  const glass = ctx.createRadialGradient(x, sTop + sH * 0.65, 2, x, sTop + sH * 0.6, 42);
  glass.addColorStop(0, "#fff6cf");
  glass.addColorStop(0.3, "#ffd77e");
  glass.addColorStop(0.65, "#d9822f");
  glass.addColorStop(1, "#6e2a1c");
  dome(); ctx.fillStyle = glass; ctx.fill();

  // Pinjrakari jaali wrapped around the dome in pseudo-3D
  const point = (a, v) => [x + Math.sin(a) * radius(v), sTop + v * sH + Math.cos(a) * 2.5 * v];
  const strand = (a0, twist) => {
    let prev = null;
    for (let i = 0; i <= 24; i++) {
      const v = 0.08 + i / 24 * 0.92, a = a0 + twist * v;
      const p = point(a, v);
      if (prev && Math.cos(a) > 0) {
        ctx.beginPath(); ctx.moveTo(...prev); ctx.lineTo(...p);
        ctx.lineWidth = 0.45 + Math.cos(a) * 0.95;
        ctx.strokeStyle = "#5a3418"; ctx.stroke();
        ctx.lineWidth = 0.35;
        ctx.strokeStyle = `rgba(255,224,150,${0.35 + 0.5 * Math.max(0, Math.cos(a + 0.7))})`;
        ctx.stroke();
      }
      prev = p;
    }
  };
  for (let k = 0; k < 14; k++) {
    strand(k / 14 * TAU, 2.6);
    strand(k / 14 * TAU, -2.6);
  }
  // Eight-point blossoms set into the lattice
  [[0.42, 0], [0.68, 0.55], [0.68, -0.55]].forEach(([v, a]) => {
    const [px, py] = point(a, v), sx = Math.cos(a);
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 2.4 : 5.2, q = i / 16 * TAU;
      ctx.lineTo(px + Math.cos(q) * r * sx, py + Math.sin(q) * r);
    }
    ctx.closePath();
    ctx.fillStyle = "#ffe7a6"; ctx.fill();
    ctx.strokeStyle = "#5a3418"; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, 1.3, 0, TAU);
    ctx.fillStyle = "#7a2635"; ctx.fill();
  });

  // Brass bands and crown finial
  [[0.1, 1.5], [1, 3.5]].forEach(([v, h]) => {
    const r = radius(v), y = sTop + v * sH;
    turned([[y - h, r + 1], [y + h, r]]);
  });
  turned([[sTop - 14, 0.3], [sTop - 9, 2], [sTop - 6, 1.2], [sTop - 2, 6], [sTop + 4, 5]]);

  // Floating net veil: gauze bell that hovers around the dome and sways
  const vTop = sTop + 2, vH = 88;
  const net = (a, v) => {
    const r = 6 + 39 * Math.sin(Math.min(v * 1.25, 1) * Math.PI / 2)
            + Math.sin(a * 5 + t * 1.4 + v * 3) * 2.4 * v;
    const sway = Math.sin(t * 0.9 + v * 2) * 2.5 * v;
    const hem = Math.pow(v, 4) * (Math.abs(Math.sin(a * 6)) * 6 + Math.cos(a) * 4);
    return [x + Math.sin(a) * r + sway, vTop + v * vH + hem];
  };
  const curve = (fn, color, width) => {
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) ctx.lineTo(...fn(i / 28));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  const spin = t * 0.08;
  // Soft gauze body
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) ctx.lineTo(...net(Math.PI / 2, i / 20));
  for (let i = 40; i >= 0; i--) ctx.lineTo(...net((i / 40 - 0.5) * Math.PI, 1));
  for (let i = 20; i >= 0; i--) ctx.lineTo(...net(-Math.PI / 2, i / 20));
  ctx.closePath();
  ctx.fillStyle = "rgba(255,226,170,.09)"; ctx.fill();
  // Diamond mesh
  for (let k = 0; k < 24; k++) {
    for (const dir of [1, -1]) {
      const a0 = k / 24 * TAU + spin;
      const front = Math.cos(a0 + dir * 0.6) > 0;
      curve(v => net(a0 + dir * v * 1.3, v),
            front ? "rgba(255,232,178,.30)" : "rgba(214,160,96,.13)", 0.55);
    }
  }
  // Zari hem and pearls
  curve(u => net(-Math.PI + u * TAU, 1), "rgba(255,214,130,.55)", 0.8);
  curve(u => net((u - 0.5) * Math.PI, 1), "#f4d68f", 1.3);
  for (let k = -5; k <= 5; k++) {
    const [px, py] = net(k / 12 * Math.PI, 1);
    ctx.beginPath(); ctx.arc(px, py + 2.5, 1.5, 0, TAU);
    ctx.fillStyle = "#fff0c9"; ctx.fill();
  }

  // Shimmer: tiny four-point glints caught on the mesh
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 22; i++) {
    const s = Math.pow(Math.max(0, Math.sin(t * (1.3 + (i % 5) * 0.27) + i * 2.4)), 6);
    if (s < 0.05) continue;
    const [px, py] = net(Math.sin(i * 12.9) * 1.45, 0.2 + ((i * 0.618) % 1) * 0.8);
    const r = 1 + s * 3.2;
    ctx.beginPath();
    ctx.moveTo(px - r, py); ctx.lineTo(px + r, py);
    ctx.moveTo(px, py - r); ctx.lineTo(px, py + r);
    ctx.strokeStyle = `rgba(255,244,205,${s})`; ctx.lineWidth = 0.7; ctx.stroke();
  }
  ctx.restore();

  glow(x, sTop + sH * 0.62, 46, 1, "255,215,135", 0.35 * flicker);
}

// Grand carved Kashmiri walnut library. Signatures and shelf spacing unchanged.
// Needs only seed() and rackRect() from the scene; kit_ helpers are local.
const KIT_SCALE = 1.35; // overall size, anchored at the bottom centre of rackRect

function kit_enlarge(ctx, { x, y, w, h }) {
  ctx.translate(x + w / 2, y + h);
  ctx.scale(KIT_SCALE, KIT_SCALE);
  ctx.translate(-(x + w / 2), -(y + h));
}
function kit_grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}
function kit_gold(ctx, x, half) {
  return kit_grad(ctx, x - half, 0, x + half, 0, ["#4a2c10", "#b98a3e", "#fbe8ae", "#a8782f", "#4a2c10"]);
}
function kit_shape(ctx, fill, edge, build, lw = 0.8) {
  ctx.beginPath(); build(); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); }
}
function kit_line(ctx, color, lw, build) {
  ctx.beginPath(); build(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
}
function kit_disc(ctx, x, y, rx, ry, fill, edge) {
  kit_shape(ctx, fill, edge, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}
function kit_box(ctx, x, y, w, h, fill, edge) {
  kit_shape(ctx, fill, edge, () => ctx.rect(x, y, w, h), 0.6);
}
function kit_wood(ctx, x, y, w, h, salt, light = "#84522f", dark = "#28130a") {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h);
  ctx.fillStyle = kit_grad(ctx, x, y, x, y + h, [light, "#56311c", dark]);
  ctx.fill(); ctx.clip();
  const wide = w >= h, short = Math.min(w, h);
  for (let i = 0; i < short / 1.4; i++) {
    const p = seed(salt + i) * short, bend = (seed(salt + i + 40) - 0.5) * 9;
    kit_line(ctx, i % 3 ? "rgba(28,11,4,.34)" : "rgba(230,170,104,.2)", 0.3 + seed(salt + i + 7) * 0.7, () => {
      if (wide) { ctx.moveTo(x, y + p); ctx.bezierCurveTo(x + w * 0.3, y + p + bend, x + w * 0.7, y + p - bend, x + w, y + p); }
      else { ctx.moveTo(x + p, y); ctx.bezierCurveTo(x + p + bend, y + h * 0.3, x + p - bend, y + h * 0.7, x + p, y + h); }
    });
  }
  ctx.restore();
  kit_line(ctx, "rgba(255,212,155,.45)", 0.7, () => { ctx.moveTo(x, y + h - 1); ctx.lineTo(x, y + 0.5); ctx.lineTo(x + w, y + 0.5); });
  kit_line(ctx, "#180a04", 0.8, () => ctx.rect(x, y, w, h));
}
function kit_rosette(ctx, x, y, r) {
  kit_disc(ctx, x + 0.6, y + 0.9, r, r, "rgba(10,3,0,.45)");
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    kit_shape(ctx, i > 3 ? "#a8703f" : "#83532e", "#24100a", () => ctx.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.24, a, 0, Math.PI * 2), 0.5);
  }
  kit_disc(ctx, x, y, r * 0.3, r * 0.3, kit_gold(ctx, x, r * 0.32), "#3a2008");
}
// Five-pointed chinar leaf, the signature Kashmiri carving motif
function kit_chinar(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  const pts = [[0, 1], [-0.25, 0.45], [-0.85, 0.55], [-0.6, 0.1], [-1, -0.3], [-0.4, -0.3], [-0.45, -0.75], [-0.15, -0.55], [0, -1.1],
    [0.15, -0.55], [0.45, -0.75], [0.4, -0.3], [1, -0.3], [0.6, 0.1], [0.85, 0.55], [0.25, 0.45]];
  kit_shape(ctx, kit_grad(ctx, -r, -r, r, r, ["#c08a52", "#8a5630", "#4a2814"]), "#1e0c05",
    () => pts.forEach(([px, py], i) => ctx[i ? "lineTo" : "moveTo"](px * r, py * r)), 0.6);
  kit_line(ctx, "rgba(40,16,4,.8)", 0.5, () => {
    [[0, -0.9], [-0.75, -0.25], [0.75, -0.25], [-0.6, 0.42], [0.6, 0.42]].forEach(([px, py]) => { ctx.moveTo(0, r * 0.4); ctx.lineTo(px * r, py * r); });
  });
  ctx.restore();
}

function kit_book(ctx, bx, floor, bw, bh, color, k) {
  const t = floor - bh;
  const spine = () => {
    ctx.moveTo(bx, floor); ctx.lineTo(bx, t + 1.5);
    ctx.quadraticCurveTo(bx + bw / 2, t - 2, bx + bw, t + 1.5); ctx.lineTo(bx + bw, floor);
  };
  kit_shape(ctx, color, "#140703", spine, 0.6);
  kit_shape(ctx, kit_grad(ctx, bx, 0, bx + bw, 0, ["rgba(0,0,0,.6)", "rgba(255,228,192,.3)", "rgba(255,228,192,.05)", "rgba(0,0,0,.55)"]), null, spine);
  [5, 8, bh * 0.66, bh - 6].forEach((v) => { // raised, gilded sewing bands
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(bx, t + v + 1, bw, 1.1);
    ctx.fillStyle = kit_gold(ctx, bx + bw / 2, bw / 2); ctx.fillRect(bx + 0.4, t + v, bw - 0.8, 0.9);
  });
  const cx = bx + bw / 2, cy = t + bh * 0.4;
  if (seed(k + 21) > 0.5) { // leather title label with tooled lettering
    kit_box(ctx, bx + 1, cy - 6, bw - 2, 12, "#1a0d08", "#c99c50");
    for (let n = -3; n <= 3; n += 3) { ctx.fillStyle = "#e8c87c"; ctx.fillRect(bx + 2.2, cy + n, (bw - 4.4) * (0.6 + seed(k + n) * 0.4), 0.8); }
  } else { // gilt medallion
    kit_shape(ctx, "#e8c87c", null, () => { ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + bw * 0.28, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx - bw * 0.28, cy); });
    kit_disc(ctx, cx, cy, 0.9, 0.9, color);
    [-8.5, 8.5].forEach((d) => kit_disc(ctx, cx, cy + d, 0.8, 0.8, "#e8c87c"));
  }
}

function kit_jar(ctx, cx, floor) { // Kashmiri blue pottery
  kit_disc(ctx, cx, floor, 11, 2.5, "rgba(0,0,0,.5)");
  kit_shape(ctx, kit_grad(ctx, cx - 11, 0, cx + 11, 0, ["#0e1a38", "#5a86c4", "#e4eefc", "#35609c", "#0a1228"]), "#08060c", () => {
    ctx.moveTo(cx - 6, floor); ctx.bezierCurveTo(cx - 16, floor - 12, cx - 10, floor - 26, cx - 4, floor - 28);
    ctx.lineTo(cx - 5, floor - 35); ctx.lineTo(cx + 5, floor - 35); ctx.lineTo(cx + 4, floor - 28);
    ctx.bezierCurveTo(cx + 10, floor - 26, cx + 16, floor - 12, cx + 6, floor);
  });
  [-6, 0, 6].forEach((d, n) => kit_rosette(ctx, cx + d, floor - 13 - (n % 2) * 6, 3.2));
  kit_disc(ctx, cx, floor - 35, 6, 1.8, kit_gold(ctx, cx, 6), "#2a1606");
}
function kit_casket(ctx, cx, floor) { // lacquered papier-mache box
  kit_box(ctx, cx - 12, floor - 17, 24, 17, kit_grad(ctx, cx - 12, 0, cx + 12, 0, ["#2c070e", "#8c2434", "#38090f"]), "#140405");
  kit_shape(ctx, "#8c2434", "#140405", () => { ctx.moveTo(cx - 13, floor - 17); ctx.quadraticCurveTo(cx, floor - 31, cx + 13, floor - 17); });
  kit_line(ctx, "#e8c87c", 0.7, () => {
    ctx.rect(cx - 10, floor - 14, 20, 11); ctx.moveTo(cx - 13, floor - 17); ctx.lineTo(cx + 13, floor - 17);
  });
  [-5, 5].forEach((d) => kit_chinar(ctx, cx + d, floor - 8.5, 4, d / 14));
  kit_disc(ctx, cx, floor - 25, 2.2, 2.2, kit_gold(ctx, cx, 2.2));
}

function rackFront(ctx, rect) {
  const { x, y, w, h } = rect;
  const hides = ["#6e1b26", "#1c2c4e", "#23492f", "#8c5a1e", "#4c1e3a", "#b49460", "#35201a", "#14484a"];
  const sx = x + 11, sw = w - 22, mid = x + w / 2;
  ctx.save();
  kit_enlarge(ctx, rect);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  kit_disc(ctx, mid, y + h, w * 0.6, 7, "rgba(0,0,0,.4)");
  kit_wood(ctx, x, y + 24, w, h - 24, 61);

  for (let row = 0; row < 5; row++) {
    const top = y + 36 + row * 68, floor = top + 60;
    ctx.fillStyle = kit_grad(ctx, 0, top, 0, floor, ["#080302", "#271108", "#4a2613"]);
    ctx.fillRect(sx, top, sw, 60);
    for (let px = sx + 12; px < sx + sw; px += 16) kit_line(ctx, "rgba(0,0,0,.45)", 1, () => { ctx.moveTo(px, top); ctx.lineTo(px, floor); });

    const curio = row % 2 === 1;
    const end = sx + sw - (curio ? 30 : 2);
    let bx = sx + 2, i = 0;
    while (bx < end - 5) {
      const k = row * 31 + i++, c = hides[Math.floor(seed(k + 3) * hides.length)];
      const bw = Math.min(7 + seed(k) * 5, end - bx), bh = 36 + seed(k + 9) * 14;
      if (i === [5, 2, 8, 6, 3][row] && bx + 28 < end) { // stacked manuscripts
        for (let n = 0; n < 4; n++) {
          const fy = floor - 7 - n * 7, fx = bx + seed(k + n) * 3, fw = 25 - n * 2;
          kit_box(ctx, fx, fy, fw, 6.5, hides[(k + n) % hides.length], "#160804");
          kit_box(ctx, fx + fw - 4, fy + 1, 3.4, 4.5, "#efe0b8");
          ctx.fillStyle = "#e2bd70"; ctx.fillRect(fx + 3, fy, 1.4, 6.5); ctx.fillRect(fx + 6, fy, 0.8, 6.5);
        }
        kit_line(ctx, "#a02c2c", 1.2, () => { ctx.moveTo(bx + 20, floor - 24); ctx.quadraticCurveTo(bx + 27, floor - 18, bx + 24, floor - 10); });
        bx += 28; continue;
      }
      if (!curio && bx + bw + 14 >= end) { // last volume leans on its neighbour
        ctx.save(); ctx.translate(Math.min(bx + 11, end - bw), floor); ctx.rotate(-0.2);
        kit_book(ctx, 0, 0, bw, 40, c, k); ctx.restore();
        break;
      }
      kit_book(ctx, bx, floor, bw, bh, c, k);
      bx += bw + 0.6;
    }
    if (curio) (row === 1 ? kit_jar : kit_casket)(ctx, sx + sw - 15, floor);

    // Arch shadow, cusped walnut arch, brass edge and chinar spandrels
    ctx.fillStyle = kit_grad(ctx, 0, top, 0, top + 22, ["rgba(0,0,0,.7)", "rgba(0,0,0,0)"]);
    ctx.fillRect(sx, top, sw, 22);
    const arch = () => {
      ctx.moveTo(sx, top + 19);
      ctx.quadraticCurveTo(sx + sw * 0.02, top + 9, sx + sw * 0.14, top + 10);
      ctx.quadraticCurveTo(sx + sw * 0.18, top + 3, sx + sw * 0.34, top + 5);
      ctx.quadraticCurveTo(sx + sw * 0.45, top + 5, mid, top + 1);
      ctx.quadraticCurveTo(sx + sw * 0.55, top + 5, sx + sw * 0.66, top + 5);
      ctx.quadraticCurveTo(sx + sw * 0.82, top + 3, sx + sw * 0.86, top + 10);
      ctx.quadraticCurveTo(sx + sw * 0.98, top + 9, sx + sw, top + 19);
    };
    kit_shape(ctx, kit_grad(ctx, 0, top, 0, top + 16, ["#6b3f22", "#3c1f10"]), null, () => { arch(); ctx.lineTo(sx + sw, top - 1); ctx.lineTo(sx, top - 1); });
    kit_line(ctx, "#180a04", 2.4, arch);
    kit_line(ctx, "#d6aa5c", 0.9, arch);
    kit_chinar(ctx, sx + 7, top + 5, 5.5, -0.6);
    kit_chinar(ctx, sx + sw - 7, top + 5, 5.5, 0.6);

    // Moulded shelf lip with beaded brass inlay
    kit_wood(ctx, x + 4, floor, w - 8, 8, 200 + row * 17, "#a56f40");
    kit_line(ctx, "#1c0d06", 1, () => { ctx.moveTo(x + 4, floor + 2); ctx.lineTo(x + w - 4, floor + 2); });
    for (let px = x + 15; px < x + w - 13; px += 6) kit_disc(ctx, px, floor + 5, 1.1, 1.1, "#e8c87c", "#4a2c10");
  }

  // Lattice (pinjrakari) base doors, drawn only if there is room below the shelves
  const by = y + 378, bh = h - 388;
  if (bh > 14) {
    [sx + 2, mid + 2].forEach((px, n) => {
      const pw = sw / 2 - 4;
      kit_wood(ctx, px, by, pw, bh, 400 + n * 9, "#8a5630");
      ctx.save();
      ctx.beginPath(); ctx.rect(px + 4, by + 4, pw - 8, bh - 8);
      ctx.fillStyle = "#1a0a04"; ctx.fill(); ctx.clip();
      for (let d = -bh; d < pw + bh; d += 8) {
        kit_line(ctx, "#a8743f", 1.1, () => { ctx.moveTo(px + d, by); ctx.lineTo(px + d + bh, by + bh); ctx.moveTo(px + d, by + bh); ctx.lineTo(px + d + bh, by); });
      }
      ctx.restore();
      kit_rosette(ctx, px + pw / 2, by + bh / 2, Math.min(9, bh / 3));
    });
  }

  // Fluted pilasters with capitals
  [x - 2, x + w - 11].forEach((px, n) => {
    kit_wood(ctx, px, y + 30, 13, h - 30, 300 + n * 25, "#945c32");
    [3.5, 6.5, 9.5].forEach((d) => {
      kit_line(ctx, "#1e0d06", 1.2, () => { ctx.moveTo(px + d, y + 48); ctx.lineTo(px + d, y + h - 20); });
      kit_line(ctx, "rgba(255,208,145,.45)", 0.6, () => { ctx.moveTo(px + d + 1, y + 48); ctx.lineTo(px + d + 1, y + h - 20); });
    });
    [y + 39, y + h / 2, y + h - 11].forEach((v) => kit_rosette(ctx, px + 6.5, v, 6.5));
  });
  kit_wood(ctx, x - 5, y + h - 7, w + 10, 7, 500, "#6e4326");

  // Cornice with dentils
  kit_wood(ctx, x - 7, y + 25, w + 14, 9, 520, "#a56f40");
  for (let px = x - 3; px < x + w; px += 7) kit_box(ctx, px, y + 34, 4, 3.5, "#6b3f22", "#180a04");

  // Tall carved crown with chinar vine
  const crown = () => {
    ctx.moveTo(x - 6, y + 25); ctx.lineTo(x - 6, y + 13);
    ctx.bezierCurveTo(x + w * 0.2, y + 17, x + w * 0.3, y + 8, x + w * 0.36, y - 1);
    ctx.quadraticCurveTo(x + w * 0.46, y - 1, mid, y - 19);
    ctx.quadraticCurveTo(x + w * 0.54, y - 1, x + w * 0.64, y - 1);
    ctx.bezierCurveTo(x + w * 0.7, y + 8, x + w * 0.8, y + 17, x + w + 6, y + 13);
    ctx.lineTo(x + w + 6, y + 25);
  };
  kit_shape(ctx, kit_grad(ctx, 0, y - 19, 0, y + 25, ["#9c673a", "#5c341c", "#2e170c"]), "#180a04", crown, 1.4);
  kit_line(ctx, "#d6aa5c", 0.8, () => { ctx.save(); ctx.translate(mid, y + 25); ctx.scale(0.95, 0.86); ctx.translate(-mid, -y - 25); crown(); ctx.restore(); });
  [-1, 1].forEach((s) => {
    kit_line(ctx, "#c99c50", 1, () => { ctx.moveTo(mid + s * 12, y + 13); ctx.bezierCurveTo(mid + s * w * 0.16, y - 1, mid + s * w * 0.22, y + 29, mid + s * w * 0.42, y + 19); });
    for (let j = 0; j < 4; j++) kit_chinar(ctx, mid + s * w * (0.11 + j * 0.095), y + 12 + j * 2.6, 7 - j, s * (0.5 + j * 0.3));
    kit_disc(ctx, x + w / 2 + s * w / 2, y + 8, 4, 6, kit_gold(ctx, mid + s * w / 2, 4), "#2a1606");
  });
  kit_rosette(ctx, mid, y + 8, 13);
  kit_disc(ctx, mid, y - 21, 3, 4.5, kit_gold(ctx, mid, 3), "#2a1606");

  // Warm lamplight from the left
  ctx.fillStyle = kit_grad(ctx, x, 0, x + w, 0, ["rgba(255,180,96,.18)", "rgba(0,0,0,0)", "rgba(0,0,0,.32)"]);
  ctx.fillRect(x - 2, y + 38, w + 4, h - 38);
  ctx.restore();
}

function shelfAccents(ctx, W) {
  const rect = rackRect(W), { x, y, w } = rect, a = x + w * 0.17, b = x + w * 0.83, base = y + 13;
  ctx.save();
  kit_enlarge(ctx, rect);
  ctx.lineCap = "round";

  // Papier-mache vase with irises
  [-13, -5, 4, 12].forEach((d, i) => {
    const tx = a + d, ty = y - 30 + Math.abs(d) * 0.7;
    kit_line(ctx, "#4f6638", 1.3, () => { ctx.moveTo(a, base - 20); ctx.quadraticCurveTo(a + d * 0.2, ty + 12, tx, ty); });
    kit_line(ctx, "#6c8048", 2, () => { ctx.moveTo(a, base - 20); ctx.quadraticCurveTo(a + d * 0.9, base - 30, a + d * 1.3, base - 27); });
    [[0, -4, 0], [-4, 1, 0.7], [4, 1, -0.7]].forEach(([px, py, r]) =>
      kit_shape(ctx, i % 2 ? "#8a6ab8" : "#6452a0", "#2c1c48", () => ctx.ellipse(tx + px, ty + py, 2.4, 4.6, r, 0, Math.PI * 2), 0.5));
    kit_disc(ctx, tx, ty, 1.5, 1.5, "#f2c14e");
  });
  kit_shape(ctx, kit_grad(ctx, a - 11, 0, a + 11, 0, ["#2a0a10", "#b03a48", "#3a0e16"]), "#1a0608", () => {
    ctx.moveTo(a - 6, base); ctx.bezierCurveTo(a - 15, base - 9, a - 10, base - 18, a - 4, base - 19);
    ctx.lineTo(a - 5, base - 23); ctx.lineTo(a + 5, base - 23); ctx.lineTo(a + 4, base - 19);
    ctx.bezierCurveTo(a + 10, base - 18, a + 15, base - 9, a + 6, base);
  });
  [-6, 0, 6].forEach((d) => kit_rosette(ctx, a + d, base - 9, 3));
  kit_disc(ctx, a, base - 23, 5.5, 1.5, kit_gold(ctx, a, 6));

  // Engraved brass surahi
  const gold = kit_gold(ctx, b, 11);
  kit_line(ctx, "#b98a3e", 2.2, () => { ctx.moveTo(b + 3, base - 29); ctx.bezierCurveTo(b + 17, base - 30, b + 16, base - 12, b + 8, base - 11); });
  kit_line(ctx, "#d8b060", 2, () => { ctx.moveTo(b - 7, base - 12); ctx.bezierCurveTo(b - 18, base - 14, b - 11, base - 27, b - 18, base - 31); });
  kit_shape(ctx, gold, "#2a1606", () => {
    ctx.moveTo(b - 6, base); ctx.lineTo(b - 4, base - 4); ctx.bezierCurveTo(b - 15, base - 9, b - 11, base - 22, b - 3, base - 23);
    ctx.lineTo(b - 2.5, base - 32); ctx.lineTo(b + 2.5, base - 32); ctx.lineTo(b + 3, base - 23);
    ctx.bezierCurveTo(b + 11, base - 22, b + 15, base - 9, b + 4, base - 4); ctx.lineTo(b + 6, base);
  });
  [base - 18, base - 8].forEach((v) => kit_line(ctx, "#5a3a14", 0.7, () => { ctx.moveTo(b - 9, v); ctx.quadraticCurveTo(b, v + 3, b + 9, v); }));
  for (let d = -6; d <= 6; d += 4) kit_disc(ctx, b + d, base - 12, 1, 1.6, "#5a3a14");
  kit_disc(ctx, b, base - 33, 4.5, 2, gold, "#2a1606");
  kit_disc(ctx, b, base - 36.5, 1.8, 1.8, gold, "#2a1606");
  ctx.restore();
}
/* ───────── low seating nook, front right ───────── */
const nookAt = (W) => {
  const k = Math.min(qawwaliScale(W), W / 700);
  return { k, x: W - 165 * k, y: mehfilSpot() };
};

function nook(ctx, W) {
  const { k, x, y } = nookAt(W);
  scoped(ctx, () => {
    ctx.translate(x, y); ctx.scale(k, k);
    shadow(ctx, 0, 6, 180, 34, 0.7);
    [[-112, "#6e1f2e"], [112, "#27314f"]].forEach(([cx, c]) => {
      shadow(ctx, cx, 10, 58, 13, 0.6);
      rr(ctx, cx - 48, -26, 96, 36, 17, linear(ctx, 0, -26, 0, 10, [c, c, "#1a080c"]), INK);
      line(ctx, [cx - 36, -20, cx + 36, -20], gilt(0.35), 1.5);
      for (let i = -2; i <= 2; i++) paisley(ctx, cx + i * 17, -7, 0.5, i % 2 ? 1 : -1, C.gold);
    });
    [-58, 50].forEach((d) => rr(ctx, d, -30, 8, 40, 3, C.walnutD, INK));
    poly(ctx, [[-60, -48], [60, -48], [72, -30], [-72, -30]], linear(ctx, 0, -48, 0, -30, ["#3a2014", "#7a5032"]), INK);
    board(ctx, -72, -30, 144, 14, 3, "#5e3d27", C.walnutD);
    frieze(ctx, -66, 66, -23, 18, 0.35);
    const g = linear(ctx, -46, 0, -14, 0, ["#4a3214", "#e2c27e", "#6a4a1e"]);
    ell(ctx, -30, -55, 16, 18, g, INK);
    rr(ctx, -37, -84, 14, 14, 3, g, INK); ell(ctx, -30, -85, 10, 3, g, INK);
    rr(ctx, -39, -40, 18, 6, 2, g, INK);
    stroke(ctx, [[-16, -58], [-4, -68], [-2, -76]], "#c6a874", 3);
    [-66, -52, -59].forEach((v) => star(ctx, -30, v, 3, "#8f7248"));
    [6, 24].forEach((d) => cup(ctx, d, -37));
    ell(ctx, 48, -38, 17, 6, g, INK);
    [-9, -1, 7].forEach((d, i) => ell(ctx, 48 + d, -41, 4.5, 3, i === 1 ? "#6a3418" : "#e8a53c", INK));
  });
}

// soft amber light shared by every foreground element
function wash(ctx, W) {
  scoped(ctx, () => {
    ctx.globalCompositeOperation = "soft-light";
    [[W * 0.31, 260], [W * 0.81, 260], [stoveX(W), 440], [nookAt(W).x, mehfilSpot() - 60]].forEach(([x, y]) =>
      glow(ctx, x, y, W * 0.36, "rgba(255,176,84,.32)"));
  });
}

/* ───────── composition ───────── */
/* Everything standing in front of the window. The dynamic layer repaints it
   inside the arch clip, so weather and boats always pass behind. */
function beforeWindow(ctx, W) {
  joinery(ctx, W);
  flue(ctx, W);
  [-1, 1].forEach((d) => curtain(ctx, W, d));
  pelmet(ctx, W);
  diwan(ctx, W * 0.1, W * 0.32);
  bukhari(ctx, W);
  lanternXs(W).forEach((x) => lantern(ctx, x, 222));
  [-1, 1].forEach((d) => [ARCH.top + 8, ARCH.sill - 10].forEach((y) => {
    const x = W / 2 + d * (archWidth(W) / 2 + 8);
    poly(ctx, [[x, y - 14], [x + 12, y], [x, y + 14], [x - 12, y]], C.walnutD, C.brass);
    star(ctx, x, y, 8, C.gold);
  }));
}

function lighting(ctx, W) {
  const half = archWidth(W) / 2;
  scoped(ctx, () => { // deepen the far corners before adding warm light
    ctx.globalCompositeOperation = "multiply";
    [-1, 1].forEach((d) => {
      const x = W / 2 + d * (half + 30);
      ctx.fillStyle = linear(ctx, x - d * 110, 0, x + d * 30, 0, ["rgba(255,255,255,1)", "rgba(112,88,82,1)"]);
      ctx.fillRect(d < 0 ? x - W * 2 : x - 110, -300, W * 2 + 110, 1400);
    });
  });
  pool(ctx, sunAt(W)[0], 410, half * 0.75, 110, "rgba(150,184,240,.09)"); // window spill
  pool(ctx, stoveX(W), 440, 130, 105, amber(0.13));
  lanternXs(W).forEach((x) => { halo(ctx, x, 228, 64, 0.13); pool(ctx, x, 290, 90, 140, amber(0.05)); });
  pool(ctx, W * 0.2, 450, 110, 55, amber(0.1));
}

// W, H are in scene units; caller's context is already camera-shifted
function vignette(ctx, W, H) {
  scoped(ctx, () => {
    const v = ctx.createRadialGradient(W / 2, H * 0.42, W * 0.28, W / 2, H / 2, Math.max(W, H) * 0.74);
    v.addColorStop(0, "rgba(34,8,6,0)");
    v.addColorStop(0.55, "rgba(34,9,7,.24)");
    v.addColorStop(1, "rgba(22,4,3,.8)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  });
}

export function drawHouseboatForegroundCounter(ctx, worldWidth) {
  scoped(ctx, () => {
    ctx.translate(200 - worldWidth / 2, 0);
    pool(ctx, worldWidth / 2, 438, 105, 70, amber(0.11));
    counter(ctx, worldWidth, false);
    qawwali(ctx, worldWidth);
    bookshelf(ctx, worldWidth);
    shelfAccents(ctx, worldWidth);
    nook(ctx, worldWidth);
    wash(ctx, worldWidth);
    // Draw last in the foreground pass so the counter cannot hide its stem.
    standingLamp(ctx, worldWidth);
  });
}

export function drawHouseboatStaticLayer(ctx, width, height, state = {}) {
  const { s = 1, ox = 0, oy = 0 } = state;
  const W = width / s, H = height / s;
  scoped(ctx, () => {
    ctx.clearRect(0, 0, width, height);
    ctx.translate(ox, oy);
    ctx.scale(s, s);
    ctx.fillStyle = C.night;
    ctx.fillRect(0, 0, W, H);
    ctx.translate(200 - W / 2, 0);

    walls(ctx, -W, W * 2);
    ceiling(ctx, -W, W * 2);
    wallDecor(ctx, W);
    ctx.fillStyle = grad(ctx, 510, 700, C.walnut, C.night);
    ctx.fillRect(-W, 510, W * 3, Math.max(250, H - 510));
    grain(ctx, -W, 512, W * 3, Math.max(250, H - 510), Math.ceil(W), 23);
    for (let y = 524; y < Math.max(700, H); y += 22) {
      line(ctx, [-W, y, W * 2, y], shade(0.5), 1.6);
      line(ctx, [-W, y + 1.4, W * 2, y + 1.4], gilt(0.07), 0.8);
    }
    board(ctx, -W, 506, W * 3, 9, 0);
    tooth(ctx, -W, -400, W * 3, 912, 0.45);
    const end = clamp(H - 36, 684, 920);
    carpet(ctx, W, end);
    shadow(ctx, W / 2, 545, W * 0.62, 44, 0.65);
    tooth(ctx, -W, 512, W * 3, end - 500, 0.6);

    surround(ctx, W);
    vista(ctx, W);
    beforeWindow(ctx, W);
    counter(ctx, W);
    tableware(ctx, W);
    lighting(ctx, W);
    vignette(ctx, W, H);
    scene.H = H;
    qawwaliGround(ctx, W);
    bookshelf(ctx, W);
    standingLamp(ctx, W);
  });
}

/* ───────── animation ───────── */
function water(ctx, W, time) {
  const w = archWidth(W), l = W / 2 - w / 2, [mx] = sunAt(W);
  for (let i = 0; i < 70; i++) {
    const y = 298 + seed(i + 30) * 92, near = (y - 298) / 92;
    const x = l + ((seed(i + 60) * w + time * (2 + near * 5)) % w);
    const a = 0.04 + 0.14 * Math.max(0, Math.sin(time * 1.1 + i * 2.1));
    line(ctx, [x - 3 - near * 8, y, x + 3 + near * 8, y], `rgba(236,224,214,${a.toFixed(3)})`, 0.5 + near * 0.6);
  }
  lit(ctx, () => {
    for (let k = 0; k < 40; k++) {
      const y = SHORE + 3 + k * 2.3, x = mx + Math.sin(time * 1.4 + k * 1.9) * (3 + k * 0.5);
      const a = 0.04 + 0.3 * Math.sin(time * 2.2 + k * 2.7) ** 4;
      line(ctx, [x - 2 - k * 0.15, y, x + 2 + k * 0.15, y], `rgba(210,228,255,${a.toFixed(3)})`, 1);
    }
  });
  for (let i = 0; i < 4; i++) {
    const span = w + 240;
    const x = l - 120 + ((seed(i + 5) * span + time * (3 + i)) % span);
    pool(ctx, x, SHORE + 2 + i * 4, 110, 5, "rgba(214,200,206,.08)");
  }
}

function shikara(ctx, x, y, time) {
  for (let r = 0; r < 5; r++) { // wake
    const p = (time * 0.22 + r / 5) % 1, bx = x - 44 - p * 70;
    const c = `rgba(228,218,214,${(0.3 * (1 - p)).toFixed(3)})`;
    line(ctx, [bx, y + 4 - p * 5, bx + 18, y + 3], c, 0.8);
    line(ctx, [bx, y + 6 + p * 8, bx + 18, y + 5], c, 0.8);
  }
  for (let k = 0; k < 11; k++) { // broken reflection
    const wob = Math.sin(time * 2 + k * 1.4) * (1 + k * 0.35), half = 44 - k * 2.6;
    line(ctx, [x - half + wob, y + 7 + k * 2.1, x + half * 0.9 + wob, y + 7 + k * 2.1], `rgba(16,18,26,${(0.46 - k * 0.038).toFixed(3)})`, 1.3);
  }
  // long low hull with upswept ends
  poly(ctx, [[x - 58, y - 7], [x - 46, y - 2], [x - 26, y + 1], [x + 26, y + 1], [x + 46, y - 3], [x + 62, y - 10], [x + 46, y + 4], [x + 28, y + 6], [x - 28, y + 6], [x - 46, y + 3]],
    grad(ctx, y - 6, y + 6, "#6a3a22", "#1e0f0a"));
  line(ctx, [x - 56, y - 6, x - 28, y + 1, x + 28, y + 1, x + 60, y - 9], "rgba(232,190,128,.7)", 0.7);
  [-18, -4, 12, 22].forEach((d) => line(ctx, [x + d, y - 19, x + d, y + 1], "#3a241a", 0.9));
  poly(ctx, [[x - 23, y - 18], [x - 17, y - 23], [x + 19, y - 24], [x + 27, y - 18]], grad(ctx, y - 24, y - 18, "#8a3a34", "#4a181c"));
  for (let d = -21; d <= 25; d += 3.8) line(ctx, [x + d, y - 18, x + d, y - 15], "#b8955c", 1.2);
  poly(ctx, [[x + 2, y - 2], [x + 4, y - 11], [x + 9, y - 10], [x + 12, y - 1]], "#2c2a38"); // passenger
  dot(ctx, x + 6.5, y - 13, 2.4, "#2a1d1c");
  // boatman and heart-shaped paddle
  const dip = Math.sin(time * 1.4) * 6;
  poly(ctx, [[x - 40, y - 2], [x - 37, y - 14], [x - 32, y - 13], [x - 29, y - 1]], "#2a2220");
  dot(ctx, x - 34.5, y - 16.5, 2.8, "#241a18");
  line(ctx, [x - 34, y - 10, x - 49 + dip, y + 11], "#2e1c12", 1.3);
  ell(ctx, x - 49 + dip, y + 11, 2.6, 4, "#2e1c12");
  const lx = x + 50 + Math.sin(time * 2.2) * 1.5, ly = y - 12;
  halo(ctx, lx, ly, 12, 0.35);
  rr(ctx, lx - 2, ly - 2, 4, 5, 1, "#ffdca0");
}

// A quieter, simpler silhouette lets several nearby boats cross the lake
// without competing with the detailed lead shikara.
function passingBoat(ctx, x, y, time, scale = 1, color = "#3b2016") {
  const s = scale * 1.45;
  const phase = time * 2.1 + x * 0.015;
  const bob = Math.sin(phase) * 2.2 * s;
  const pitch = Math.cos(phase) * 0.02;
  const stroke = Math.sin(time * 2.6 + x * 0.01); // Synchronized oar & sway cycle

  scoped(ctx, () => {
    ctx.translate(x, y + bob);
    ctx.scale(s, s);

    // 1. Deep waterline occlusion & mirrored lantern shimmer on dark water
    ell(ctx, 2, 8.6, 45, 3.4, "rgba(3, 6, 12, 0.65)");
    ell(ctx, 2, 11.4, 39, 5.2, "rgba(8, 15, 26, 0.42)");
    for (let r = 0; r < 3; r++) {
      const w = 5.5 - r * 1.3;
      const shimmer = Math.sin(time * 4.5 + r * 2.1) * 1.2;
      ell(ctx, 44.5 + shimmer, 10.2 + r * 2.3, w, 0.65, `rgba(255, 196, 95, ${(0.24 - r * 0.06).toFixed(2)})`);
    }

    // 2. Trailing nocturnal V-wake
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.45 + i / 4) % 1;
      const alpha = (0.18 * Math.sin(p * Math.PI)).toFixed(3);
      const spread = p * 26;
      line(
        ctx,
        [-41 - spread, 6.2 + i * 1.6, -22 - spread * 0.6, 7.2 + i * 1.4, 24, 7.5 + i * 0.9],
        `rgba(165, 195, 225, ${alpha})`,
        0.75
      );
    }

    ctx.rotate(pitch);

    // 3. Sculpted Kashmiri walnut hull with sweeping prow & stern
    const hullGrad = grad(ctx, -8, 8, color, "#0b0503");
    poly(
      ctx,
      [
        [-45, -7], [-36, -1.5], [-23, 2], [22, 2],
        [37, -2.5], [48.5, -9.5], [42, 0.5], [31, 7.5],
        [-27, 7.5], [-39, 3.2]
      ],
      hullGrad,
      "#070302"
    );

    // Carvel plank strakes, warm lantern rim-light on prow & bronze gunwale
    line(ctx, [-36, 2.2, -18, 4.4, 22, 4.4, 37, 1.2], "rgba(4, 2, 1, 0.68)", 1.0);
    line(ctx, [-30, 5.2, 26, 5.2], "rgba(4, 2, 1, 0.45)", 0.75);
    line(ctx, [36, -2.2, 47.5, -8.8], "rgba(255, 195, 105, 0.45)", 1.1);
    line(ctx, [-44, -6.4, -35, -1, -22, 2.1, 21, 2.1, 36, -1.8, 47.5, -8.6], "rgba(196, 152, 92, 0.72)", 0.95);
    dot(ctx, 48.5, -9.5, 1.4, "#d9aa5b", "#593b16"); // Carved brass lotus finial

    // 4. Velvet well & carved walnut coaming
    poly(ctx, [[-24, 1.5], [-21, -2.5], [20, -2.5], [24, 1.5]], "#240a11", "#8f6934");
    line(ctx, [-18, -1, 18, -1], "rgba(196, 152, 92, 0.32)", 0.7);

    // 5. Seated passenger in twilight woollens & embroidered shawl
    // Bolster cushion with subtle piping
    ell(ctx, -1.2, -7.5, 4.9, 6.3, "#45101d", "#8a632e");
    line(ctx, [-1.2, -13.2, -1.2, -2], "rgba(196, 152, 92, 0.25)", 0.7);

    // Draped pine-slate pheran & zari shawl border
    poly(ctx, [[-1.5, -14.6], [5.5, -14.6], [7.8, -3.5], [-3.8, -3.5]], "#1b2c28", "#0c1412");
    line(ctx, [0.5, -14.2, 3.2, -4.2], "rgba(196, 154, 88, 0.45)", 0.9);
    line(ctx, [2.2, -14.2, 4.8, -4.2], "rgba(140, 42, 58, 0.45)", 0.75);

    // Folded knees & relaxed arm
    poly(ctx, [[4, -6], [12.5, -5.5], [15.5, -1.5], [5, -1.5]], "#131e1b");
    line(ctx, [4.5, -12, 8.8, -8.3, 12, -6.2], "#1b2c28", 2.1);
    dot(ctx, 12.2, -6.0, 1.2, "#a37b5a");

    // Head & embroidered Kashmiri topi
    line(ctx, [2, -14.6, 2.5, -16.8], "#8c6649", 2.0);
    dot(ctx, 2.8, -19.2, 2.9, "#a37b5a", "#2b1710");
    ell(ctx, 2.4, -21.2, 3.2, 1.5, "#541321", "#b08948");

    // 6. Boatman at stern with animated rowing lean & dipping heart-blade paddle
    const lean = stroke * 1.1;
    poly(ctx, [[-31 + lean, -11.5], [-25.5 + lean, -11.5], [-24, -2.5], [-32, -2.5]], "#2e1810", "#120906");
    dot(ctx, -28 + lean * 1.2, -14.8, 2.5, "#997253", "#26150f");
    ell(ctx, -28.2 + lean * 1.2, -16.5, 2.8, 1.3, "#827768");

    // Arms & articulated paddle stroke
    const bladeX = -33 - stroke * 2.5;
    const bladeY = 9.2 - Math.max(0, -stroke) * 2.2;
    line(ctx, [-26.5 + lean, -9.5, -21.5 + lean * 0.6, -6.5], "#2e1810", 1.8);
    line(ctx, [-19.5 + lean * 0.5, -11, bladeX, bladeY], "#855e36", 1.1);
    poly(
      ctx,
      [[bladeX, bladeY], [bladeX + 1.8, bladeY - 2.3], [bladeX - 2.5, bladeY + 1.7], [bladeX - 1.5, bladeY - 1.3]],
      "#4f2f17"
    );
    if (bladeY > 8.2) {
      ell(ctx, bladeX - 0.5, 9.4, 4.8, 1.4, "rgba(180, 210, 240, 0.25)");
    }

    // 7. Carved Deodar Chhatri (Canopy) with pleated silk roof & brass finials
    [[-15, -3], [-12, -15], [14, -15], [18, -3]].forEach(([px, py], idx) => {
      if (idx % 2 === 0) {
        const topX = idx === 0 ? -12 : 14;
        line(ctx, [px, py, topX, -15], "#1c0c07", 1.6);
        line(ctx, [px + 0.4, py - 1, topX + 0.4, -14.5], "rgba(184, 142, 84, 0.35)", 0.6);
        dot(ctx, px, py - 1.5, 1.2, "#b08948");
        dot(ctx, topX, -14.5, 1.2, "#b08948");
      }
    });

    // Canopy roof with subtle silk pleat lines
    const canopyGrad = grad(ctx, -21, -14, "#63201a", "#240908");
    poly(
      ctx,
      [[-16.5, -15], [-9, -19.8], [2, -21.2], [11.5, -19.8], [18.5, -15]],
      canopyGrad,
      "#967040"
    );
    [-6, 1.5, 8.5].forEach((px) => {
      line(ctx, [px, -19.8, px * 1.15, -15.2], "rgba(28, 8, 6, 0.45)", 0.7);
    });
    line(ctx, [-8, -19.6, 10.5, -19.6], "#c49a52", 0.85);
    dot(ctx, 2, -22.0, 1.4, "#cfa457");

    // Scalloped crimson & gold valance with gentle breeze sway
    line(ctx, [-17, -15, 19, -15], "#a88244", 1.1);
    for (let vx = -14.8; vx <= 16.8; vx += 3.5) {
      const sway = Math.sin(time * 3.2 + vx * 0.4) * 0.35;
      ell(ctx, vx + sway * 0.5, -13.7, 1.75, 1.35, "#4d111b");
      dot(ctx, vx + sway, -12.4, 0.55, "#c49a52");
    }

    // 8. Hanging brass prow lantern with layered warm halo
    line(ctx, [46, -8, 46, -2.8], "#a87e3e", 0.75);
    ell(ctx, 46, -1.3, 8.5, 8.5, "rgba(255, 165, 55, 0.14)");
    ell(ctx, 46, -1.3, 4.5, 4.5, "rgba(255, 195, 90, 0.32)");
    ell(ctx, 46, -1.3, 1.7, 2.3, "#ffe8a3", "#6e4618");
    dot(ctx, 46, -1.3, 0.8, "#fffdf5");
  });
}


function cabinMotion(ctx, W, time) {
  const roll = Math.sin(time * 1.45) * 0.0035;
  const bob = Math.sin(time * 1.9 + 0.7) * 1.6;
  // A faint moving reflection across the sill and nearby joinery sells the
  // boat's movement while keeping the room and characters comfortably steady.
  scoped(ctx, () => {
    ctx.translate(W / 2, 300 + bob);
    ctx.rotate(roll);
    ctx.translate(-W / 2, -300);
    pool(ctx, W / 2, 397, archWidth(W) * 0.42, 12, `rgba(153,202,255,${(0.035 + 0.018 * Math.sin(time * 2.2)).toFixed(3)})`);
    line(ctx, [W * 0.1, 506 + bob, W * 0.9, 506 + bob], `rgba(208,225,255,${(0.055 + 0.025 * Math.sin(time * 2.5)).toFixed(3)})`, 2);
  });
}

function snowfall(ctx, W, time) {
  const w = archWidth(W), l = W / 2 - w / 2;
  for (let i = 0; i < 110; i++) {
    const near = i % 11 === 0;
    const x = l + ((seed(i + 21) * w + time * (near ? 8 : 4) + Math.sin(time * 0.7 + i) * 4 + w) % w);
    const y = 70 + ((seed(i + 181) * 322 + time * (near ? 15 : 8)) % 322);
    dot(ctx, x, y, near ? 1.3 : 0.6, `rgba(250,246,242,${near ? 0.6 : 0.4})`);
  }
}

function hearthFire(ctx, W, time) {
  const x = stoveX(W), f = 0.9 + Math.sin(time * 7.5) * 0.08 + Math.sin(time * 13.2) * 0.04;
  halo(ctx, x, 402, 40 * f, 0.13);
  [[10, 15, "rgba(176,52,18,.85)"], [6, 11, "rgba(236,120,34,.9)"], [2.6, 6, "#ffd98a"]].forEach(([rx, ry, c], i) =>
    ell(ctx, x + Math.sin(time * 6 + i) * 1.2, 415 - ry * f, rx, ry * f, c));
  for (let d = -12; d <= 12; d += 8) line(ctx, [x + d, 386, x + d, 419], "#2b1d18", 1.6);
}

function steam(ctx, x, y0, time, phase) {
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.17 + i / 4 + phase) % 1;
    const px = x + Math.sin(time + i * 1.9 + k * 3.5) * (2 + k * 9), y = y0 - k * 48;
    ctx.beginPath();
    ctx.moveTo(px, y + 8);
    ctx.bezierCurveTo(px - 9, y + 2, px + 9, y - 6, px, y - 14);
    ctx.strokeStyle = `rgba(255,246,226,${(0.22 * Math.sin(k * Math.PI)).toFixed(3)})`;
    ctx.lineWidth = 1.2 + k * 2.4;
    ctx.lineCap = "round";
    ctx.stroke();
  }
}

export function drawHouseboatDynamicLayer(ctx, width, height, time, state = {}) {
  const { s = 1, ox = 0, oy = 0 } = state;
  const W = width / s, H = height / s;
  scoped(ctx, () => {
    ctx.translate(ox, oy);
    ctx.scale(s, s);
    ctx.translate(200 - W / 2, 0);

    scoped(ctx, () => {
      grandArch(ctx, W);
      ctx.clip();
      vista(ctx, W); // repaint first so this also works on an uncleared canvas
      water(ctx, W, time);
      const span = archWidth(W) + 160;
      // Three fast crossing boats at staggered depths, plus the detailed
      // shikara already in the scene.
      const boatSpecs = [
        { offset: 0.08, speed: 42, y: 328, scale: 0.5 },
        { offset: 0.42, speed: 68, y: 345, scale: 0.68 },
        { offset: 0.76, speed: 94, y: 366, scale: 0.86 },
      ];
      boatSpecs.forEach((boat, i) => {
        const boatSpan = archWidth(W) + 220;
        const x = W / 2 - boatSpan / 2 + ((time * boat.speed + boatSpan * boat.offset) % boatSpan);
        passingBoat(ctx, x, boat.y, time + i * 1.7, boat.scale, i === 1 ? "#916044" : "#70412c");
      });
      shikara(ctx, W / 2 - span / 2 + ((time * 72 + span * 0.64) % span), 356 + Math.sin(time * 0.9) * 1.5, time);
      snowfall(ctx, W, time);
      cached(ctx, "front", W, beforeWindow);
      lighting(ctx, W);
      vignette(ctx, W, H);
    });

    const r = rackRect(W); // the rack overlaps the window, so it goes back on top
    cabinMotion(ctx, W, time);
    // rackFront scales 1.35x from the bottom centre, so its crown and
    // pilasters extend beyond the unscaled rack rectangle on every side.
    const rackScalePad = (KIT_SCALE - 1) * Math.max(r.w, r.h);
    cached(ctx, "rack", W, bookshelf, {
      x: r.x - 56 - rackScalePad,
      y: r.y - 8 - rackScalePad,
      w: r.w + 72 + rackScalePad * 2,
      h: r.h + 48 + rackScalePad,
    });
    shelfAccents(ctx, W);
    const lampX = r.x - 48;
    pool(ctx, lampX, 374, 76, 94, "rgba(255,184,96,.10)");
    pool(ctx, lampX, 500, 54, 145, "rgba(255,174,84,.035)");
    Object.assign(scene, { H, t: time });
    qawwali(ctx, W);
    nook(ctx, W);
    const n = nookAt(W);
    steam(ctx, n.x - 30 * n.k, n.y - 92 * n.k, time, 0.2);
    steam(ctx, n.x + 15 * n.k, n.y - 52 * n.k, time, 0.6);
    steam(ctx, W * 0.39, 420, time, 0.8); // incense
    const k = qawwaliScale(W);
    hearthFire(ctx, W, time);
    steam(ctx, W * 0.2, 386, time, 0); // samovar kahwa
    steam(ctx, W * 0.51, 420, time, 0.4); // kadhai
    lanternXs(W).forEach((x, i) => halo(ctx, x, 230, 58, 0.07 + 0.04 * Math.sin(time * 2.4 + i)));
    const flick = 0.9 + Math.sin(time * 7.5) * 0.06 + Math.sin(time * 13.2) * 0.04;
    pool(ctx, stoveX(W), 448, 150, 70, amber(0.09 * flick));
    pool(ctx, W * 0.2, 448, 100, 50, amber(0.08 * flick));
    scoped(ctx, () => { // notes rising from the mehfil
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `${(17 * k).toFixed(1)}px Georgia, serif`;
      for (let i = 0; i < 6; i++) {
        const p = (time * 0.13 + i / 6) % 1;
        ctx.fillStyle = `rgba(255,214,128,${(0.85 * Math.sin(p * Math.PI)).toFixed(3)})`;
        ctx.fillText(i % 2 ? "♫" : "♪", (75 + i * 44 + Math.sin(time + i * 2) * 9) * k, mehfilSpot() - (105 + p * 75) * k);
      }
    });
    lanternXs(W).forEach((x, n) => {
      for (let i = 0; i < 7; i++) {
        const j = n * 7 + i;
        const mx = x + (seed(j + 700) - 0.5) * 100 + Math.sin(time * 0.25 + j) * 9;
        const my = 190 + seed(j + 900) * 110 + Math.cos(time * 0.3 + j) * 7;
        dot(ctx, mx, my, 0.9, gilt((0.18 + 0.14 * Math.sin(time * 0.8 + j)).toFixed(3)));
      }
    });
  });
}
