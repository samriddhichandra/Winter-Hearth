import { ell as flatEll, rr, poly as flatPoly, line as flatLine, glow, grad, snowCap, bow, drawFood } from "./canvasPrimitives.js";
import { OUTFITS, KX, PERCH } from "./constants.js";
import { drawStars, catPos, eyes } from "./renderWorld.js";
import { wearBody, wearTop, pal } from "./cosmetics.js";

// ---- Character styling: soft shading and warm outlines ----
const INK = "rgba(55,24,30,.55)";
const isHex = (v) => typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
// amt > 0 mixes toward white, amt < 0 toward deep plum
function tone(hex, amt) {
  const h = hex.length === 4 ? [...hex.slice(1)].map((d) => d + d).join("") : hex.slice(1);
  const to = amt > 0 ? [255, 250, 235] : [60, 20, 55], k = Math.abs(amt);
  return "rgb(" + to.map((v, i) => Math.round(parseInt(h.slice(i * 2, i * 2 + 2), 16) * (1 - k) + v * k)).join(",") + ")";
}

function ell(c, x, y, rx, ry, fill, rot) {
  if (!isHex(fill) || Math.min(rx, ry) < 7) return flatEll(c, x, y, rx, ry, fill, rot);
  const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 1, x, y, Math.max(rx, ry) * 1.15);
  g.addColorStop(0, tone(fill, 0.3)); g.addColorStop(0.55, fill); g.addColorStop(1, tone(fill, -0.22));
  flatEll(c, x, y, rx, ry, g, rot);
  if (Math.min(rx, ry) >= 9) { c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.restore(); }
}

function poly(c, pts, fill) {
  if (!isHex(fill)) return flatPoly(c, pts, fill);
  const ys = pts.map((p) => p[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  g.addColorStop(0, tone(fill, 0.18)); g.addColorStop(1, tone(fill, -0.22));
  flatPoly(c, pts, g);
  c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.strokeStyle = INK; c.lineWidth = 1.4; c.lineJoin = "round"; c.stroke(); c.restore();
}

// Thick strokes are limbs and hair, so they get an outline underneath.
function line(c, pts, color, w) {
  if (w >= 13) flatLine(c, pts, INK, w + 3);
  flatLine(c, pts, color, w);
}

const shadow = (c, x, y, rx) => flatEll(c, x, y, rx, rx * 0.18, "rgba(20,25,60,.28)");
const glint = (c, y, dx) => [-dx, dx].forEach((x) => { flatEll(c, x - 2, y - 2.5, 2.2, 2.2, "#fff"); flatEll(c, x + 1.8, y + 2, 1, 1, "#fff"); });

export function drawCritter(c, v, bob) {
  const fox = v.id % 2, fur = fox ? "#e07a32" : "#e9e2dc";
  c.save(); c.translate(v.x, 680 - bob);
  [-14, 14].forEach((x) => ell(c, x, -4, 13, 8, "#4a2a1d"));
  if (fox) { line(c, [20, -30, 70, -20, 52, -68], fur, 20); ell(c, 52, -68, 10, 10, "#ffffff"); }
  ell(c, 0, -34, 29, 32, "#3b64a8");
  [-1, 1].forEach((k) => { if (fox) { poly(c, [[k * 34, -90], [k * 30, -132], [k * 6, -108]], fur); poly(c, [[k * 28, -100], [k * 27, -121], [k * 14, -108]], "#f3a9b4"); } else { ell(c, k * 15, -125, 9, 30, fur, k * 0.2); ell(c, k * 15, -125, 4, 21, "#f3a9b4", k * 0.2); } });
  ell(c, 0, -85, 35, 30, fur); ell(c, 0, -74, 19, 15, "#fff6ec");
  [-14, 14].forEach((x) => { ell(c, x, -90, 5, 7, "#25120a"); ell(c, x * 1.6, -78, 7, 4, "rgba(255,100,110,.45)"); });
  glint(c, -90, 14);
  ell(c, 0, -78, 4, 3, "#7a2e36"); line(c, [-6, -72, 0, -69, 6, -72], "#7a2e36", 2);
  rr(c, -30, -62, 60, 15, 7, "#c3193a"); rr(c, 8, -54, 14, 30, 5, "#c3193a");
  [-18, -4, 10].forEach((x) => line(c, [x, -60, x + 6, -49], "#fff3df", 3));
  c.restore();
}

// Each cloud is painted once into a sprite, then only moved, so drifting stays cheap.
let cloudSprite;
export function drawChaiWallah(c, t, G) {
  const pour = G.pull > 0,
    happy = pour || G.combo >= 3,
    lean = G.lean > 0,
    meter = G.meter > 0,
    blink = t % 3.8 < 0.14,
    skin = "#d69467",
    skinShade = "#b57045",
    skinLight = "#ebba94";

  // Organic breathing & subtle weight shift
  const breath = Math.sin(t * 2.1);
  const swayX = Math.sin(t * 1.35) * 1.8;
  const headTilt = lean ? 0.08 : pour ? -0.05 + Math.sin(t * 4) * 0.02 : Math.sin(t * 1.1) * 0.025;

  c.save();
  if (G.gold > 0) {
    c.shadowColor = "#ffd257";
    c.shadowBlur = 18;
  }
  c.translate(-25 + swayX, 455 + breath * 1.4 + (lean ? 7 : 0));
  if (lean) c.scale(1.06, 1.04);

  // 1. Torso & Kurta with natural shoulder slope and fabric shading
  const kurtaGrad = grad(c, -74, 10, "#f5e3ba", "#dcc391");
  c.save();
  c.beginPath();
  c.moveTo(-44, -68);
  c.quadraticCurveTo(0, -76, 44, -68);
  c.quadraticCurveTo(56, -28, 58, 10);
  c.lineTo(-58, 10);
  c.quadraticCurveTo(-56, -28, -44, -68);
  c.closePath();
  c.fillStyle = kurtaGrad;
  c.fill();
  c.strokeStyle = "#bda06e";
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();

  // Soft fold lines across the kurta
  for (let y = -52; y < 0; y += 16) {
    line(c, [-36, y, 0, y + 6, 36, y + 11], "rgba(130, 92, 48, 0.14)", 1.8);
  }

  // Nehru Jacket (Bandhgala) with tailored lapels & brass buttons
  [-1, 1].forEach((k) => {
    c.save();
    c.beginPath();
    c.moveTo(k * 7, -69);
    c.lineTo(k * 45, -65);
    c.quadraticCurveTo(k * 53, -25, k * 52, 10);
    c.lineTo(k * 5, 10);
    c.closePath();
    c.fillStyle = grad(c, -68, 10, "#356d5c", "#1f473b");
    c.fill();
    c.strokeStyle = "#17362c";
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();

    // Inner pocket welt & subtle stitch highlight
    line(c, [k * 18, -42, k * 36, -40], "#1a3b31", 2.5);
    line(c, [k * 10, -64, k * 9, 6], "rgba(255,255,255,0.12)", 1.2);
  });

  // Collar & Antique Brass Buttons
  rr(c, -15, -75, 30, 9, 4, "#275447", "#17362c");
  [-50, -34, -18].forEach((y) => {
    ell(c, 0, y + 1, 3.4, 3.4, "rgba(0,0,0,0.25)");
    ell(c, 0, y, 3.2, 3.2, "#e8b954");
    ell(c, -0.8, y - 0.8, 1.1, 1.1, "#fff2bd");
  });

  // Hand-woven Kullu/Pahadi Shawl draped over shoulders with fringed ends
  [-1, 1].forEach((k) => {
    line(c, [k * 16, -77, k * 49, -56, k * 34, -8], "#8c2d19", 21);
    line(c, [k * 18, -75, k * 46, -55, k * 32, -10], "#a83820", 12);
    // Traditional geometric border stripe
    line(c, [k * 25, -70, k * 40, -30], "#e8a86a", 3);
    line(c, [k * 28, -68, k * 43, -32], "#f6d89c", 1.2);
    // Delicate shawl tassels
    for (let i = -2; i <= 2; i++) {
      line(c, [k * 34 + i * 3.8, 1, k * 34 + i * 4.5, 13], "#e8a86a", 1.8);
    }
  });

  wearBody(c, G.outfits?.papa);

  // 2. Neck & Expressive Head (tilts naturally with action)
  const hy = -108 + (happy ? Math.abs(Math.sin(t * 8)) * -2 : breath * -0.8);

  // Neck with chin shadow
  rr(c, -12, hy + 28, 24, 18, 8, skin);
  ell(c, 0, hy + 33, 13, 6, skinShade);

  c.save();
  c.translate(0, hy + 20);
  c.rotate(headTilt);
  c.translate(0, -(hy + 20));

  // Ears with inner cartilage detail
  [-36, 36].forEach((x) => {
    ell(c, x, hy + 4, 7.5, 10.5, skinShade);
    ell(c, x + (x < 0 ? 1 : -1), hy + 4, 5.5, 8.5, skin);
  });

  // Sculpted Face Shape (warmer jawline & forehead highlight)
  c.save();
  c.beginPath();
  c.moveTo(-34, hy - 14);
  c.quadraticCurveTo(-36, hy + 18, -20, hy + 33);
  c.quadraticCurveTo(0, hy + 40, 20, hy + 33);
  c.quadraticCurveTo(36, hy + 18, 34, hy - 14);
  c.quadraticCurveTo(34, hy - 38, 0, hy - 38);
  c.quadraticCurveTo(-34, hy - 38, -34, hy - 14);
  c.closePath();
  c.fillStyle = grad(c, hy - 36, hy + 38, skinLight, skin);
  c.fill();
  c.strokeStyle = skinShade;
  c.lineWidth = 1.4;
  c.stroke();
  c.restore();

  // Gentle laugh lines (crow's feet) & warm cheek flush
  [-1, 1].forEach((k) => {
    const x = k * 14;
    ell(c, k * 23, hy + 10, 9.5, 5.5, "rgba(224, 112, 98, 0.45)");

    if (happy || blink) {
      // Warm crinkly happy eyes
      line(c, [x - 7, hy - 1, x, hy - (happy ? 10 : -2), x + 7, hy - 1], "#2b160c", 3.2);
      if (happy) {
        line(c, [k * 22, hy - 2, k * 26, hy - 5], skinShade, 1.5);
        line(c, [k * 22, hy + 1, k * 26, hy + 2], skinShade, 1.5);
      }
    } else {
      // Soft almond eyes with iris, pupil & catchlight
      ell(c, x, hy - 4, 6.2, 6.5, "#fffaf5");
      ell(c, x + (pour ? -1 : 0.5), hy - 3.5, 3.8, 4.8, "#381e10");
      ell(c, x + (pour ? -1 : 0.5), hy - 3.5, 1.8, 2.2, "#140a05");
      ell(c, x - 1.5, hy - 5.5, 1.8, 1.8, "#ffffff");
      // Upper eyelid crease
      line(c, [x - 6, hy - 9, x, hy - 11, x + 6, hy - 9], skinShade, 1.4);
    }

    // Expressive Salt-and-Pepper Eyebrows
    const browLift = lean ? 6 : happy ? 3 : 0;
    line(
      c,
      [x - 9, hy - 14 - browLift * 0.5, x, hy - 18 - browLift, x + 9, hy - 14 - browLift * 0.5],
      "#6e6660",
      3.8
    );
    line(c, [x - 7, hy - 15 - browLift * 0.5, x + 4, hy - 17 - browLift], "#b5aea8", 1.4);
  });

  // Rounded Nose with soft bridge highlight & nostril shadow
  ell(c, 0, hy + 9, 7.5, 5.5, skinShade);
  ell(c, 0, hy + 6.5, 6.5, 8, skin);
  ell(c, -1.8, hy + 4, 2.2, 4.5, skinLight);

  // Warm Smile & Classic Handlebar Salt-and-Pepper Mustache
  const b = happy ? Math.sin(t * 16) * 1.8 : 0;
  if (happy) {
    ell(c, 0, hy + 24, 9.5, 6.5, "#6b2024");
    ell(c, 0, hy + 21, 7.5, 2.5, "#fff5e6"); // warm teeth hint
    ell(c, 0, hy + 27, 6, 3, "#c95b63"); // tongue hint
  } else {
    line(c, [-7, hy + 23, 0, hy + 25.5, 7, hy + 23], "#6b2024", 2.6);
  }

  [-1, 1].forEach((k) => {
    line(c, [k * 2, hy + 16 + b, k * 16, hy + 27 + b, k * 29, hy + 13 + b], "#b5aea8", 9.5);
    line(c, [k * 4, hy + 17 + b, k * 16, hy + 24 + b, k * 26, hy + 15 + b], "#635c57", 2.5);
  });

  // Silver Hair Temples & Himachali Topi (Cap)
  [-1, 1].forEach((k) => ell(c, k * 33, hy - 12, 4.5, 9, "#8e867e"));
  c.beginPath();
  c.arc(0, hy - 20, 37, Math.PI, 0);
  c.fillStyle = grad(c, hy - 57, hy - 20, "#91877a", "#665e53");
  c.fill();

  // Traditional patterned band on the topi
  rr(c, -39, hy - 28, 78, 14, 6, "#2c5a43", "#193628");
  for (let i = 0; i < 8; i++) {
    const x = -34 + i * 9.8;
    poly(
      c,
      [
        [x, hy - 21],
        [x + 4, hy - 25.5],
        [x + 8, hy - 21],
        [x + 4, hy - 16.5],
      ],
      ["#c3193a", "#ffc524", "#fff1d0"][i % 3]
    );
  }
  c.restore(); // End head rotation

  // 3. Arms, Hands with Fingers, Saucepan & Kullhad
  const pan = meter
      ? [-70, -188]
      : pour
      ? [-58, -150 + Math.sin(t * 5) * 7]
      : [-55, -18],
    cup = meter ? [56, -8] : [48, -16];

  wearTop(c, G.outfits?.papa, t);

  [
    [-1, pan],
    [1, cup],
  ].forEach(([k, h]) => {
    // Sleeves with elbow bend & cuff
    line(c, [k * 36, -60, k * 72, -36, h[0], h[1]], "#ebd4a7", 17);
    line(c, [k * 36, -61, k * 72, -37, h[0], h[1] - 1], "#f7e8c8", 7);
    // Cuff fold
    ell(c, h[0] - k * 4, h[1] - 2, 9.5, 6, "#d4b886");
    // Palm & curled fingers gripping handle/cup
    ell(c, h[0], h[1], 9.5, 9, skin);
    [-3, 0, 3].forEach((dy) => {
      ell(c, h[0] + k * 4, h[1] + dy, 4.2, 2.6, skinLight);
    });
  });

  // Chai Saucepan (Tapeli) with brass rim & wooden handle
  c.save();
  c.translate(pan[0], pan[1]);
  c.rotate(pour ? 0.62 : 0.04);
  rr(c, -16, -20, 34, 22, 5, meter ? "#e8b84a" : "#cfd9e2", "#677482");
  line(c, [-14, -17, 16, -17], "#ffffff", 2); // metallic rim shine
  // Wooden handle grip
  line(c, [-16, -12, -24, -14], "#5d6875", 5);
  line(c, [-22, -13.5, -36, -16.5], "#7a4424", 7);
  c.restore();

  // Clay Kullhad with creamy froth & saffron/cardamom flecks
  poly(
    c,
    [
      [cup[0] - 11, -32],
      [cup[0] + 11, -32],
      [cup[0] + 7, -12],
      [cup[0] - 7, -12],
    ],
    grad(c, -32, -12, "#c9663e", "#8f3f21")
  );
  line(c, [cup[0] - 9, -24, cup[0] + 9, -24], "#e0875e", 1.5);
  ell(c, cup[0], -32, 11, 3.2, "#b55530");
  ell(c, cup[0], -32, 9.2, 2.4, "#d49555");

  // Long, frothy high-arc chai pour stream
  if (pour) {
    [
      ["#d98d2b", 8.5],
      ["#f5be62", 4.5],
      ["#fff3cf", 2],
    ].forEach(([col, w]) =>
      line(c, [pan[0] + 18, pan[1] - 4, 36, pan[1] - 45, cup[0], -33], col, w)
    );
    // Frothy splash bubbles at the kullhad rim
    ell(c, cup[0] + Math.sin(t * 25) * 2, -33, 5, 2.5, "#fff4d4");
  }

  // Meter-level Golden Chai Stream & Brass Glass
  if (meter) {
    line(c, [pan[0] + 18, pan[1] - 4, 70, pan[1] - 40, cup[0], -33], "#ffc43d", 12);
    line(c, [pan[0] + 18, pan[1] - 4, 70, pan[1] - 40, cup[0], -33], "#fff0bd", 4);
    rr(c, cup[0] - 13, -36, 26, 28, 5, grad(c, -36, -8, "#ffe48a", "#b87a1e"), "#8a5a18");
  }

  c.restore();
}

export function drawMom(c, t, G) {
  const happy = G.clap > 0 || !!G.love;
  const piping = !!G.jal;
  const skin = "#e5a67e";
  const skinShade = "#c9835b";
  const sway = Math.sin(t * 1.7) * 2;
  const breath = Math.sin(t * 2.4) * 1.1;

  // Keep Mom grounded in the alcove opening: her feet meet the bakery sill.
  c.save();
  if (G.gold > 0) {
    c.shadowColor = "#ffd257";
    c.shadowBlur = 16;
  }
  c.translate(95 + sway, 478);
  c.scale(0.9, 0.9);
  if (piping) {
    c.translate(-9, 6);
    c.rotate(-0.09);
  }

  // Base outfit layer
  wearBody(c, G.outfits?.maa);

  // Tailored blouse & draped saree torso with natural waist curve
  const sareeMain = pal(G.outfits?.maa)?.[2] || "#1f6a55";
  c.save();
  c.beginPath();
  c.moveTo(-36, -68 + breath * 0.4);
  c.quadraticCurveTo(0, -73 + breath * 0.4, 36, -68 + breath * 0.4);
  c.quadraticCurveTo(42, -32, 48, 20);
  c.lineTo(-48, 20);
  c.quadraticCurveTo(-42, -32, -36, -68 + breath * 0.4);
  c.closePath();
  c.fillStyle = sareeMain;
  c.fill();
  c.restore();

  // Soft saree pleats & warm shadow folds
  [-18, -6, 6, 18].forEach((px, idx) => {
    line(
      c,
      [px * 0.7, -28, px + sway * 0.4, 19],
      idx % 2 ? "rgba(0,0,0,0.14)" : "rgba(255,235,190,0.12)",
      2.2
    );
  });

  // Crimson & gold Banarasi pallu/dupatta drape with gentle fabric wave
  [-1, 1].forEach((k) => {
    const hemX = k * (52 + sway * 1.1);
    c.save();
    c.beginPath();
    c.moveTo(k * 6, -66 + breath * 0.3);
    c.quadraticCurveTo(k * 24, -71, k * 37, -69);
    c.quadraticCurveTo(k * 46, -26, hemX, 15);
    c.quadraticCurveTo(k * 34, 18, k * 19, 16);
    c.quadraticCurveTo(k * 14, -24, k * 6, -66 + breath * 0.3);
    c.closePath();
    c.fillStyle = "#a81f3d";
    c.fill();
    c.restore();

    // Zari gold border & delicate motif dots
    line(c, [k * 37, -69, hemX, 15], "#f2c14e", 4.5);
    line(c, [k * 33, -68, hemX - k * 4, 15], "#ffe699", 1.2);
    line(c, [k * 7, -63, k * 20, 15], "#f2c14e", 2.2);
  });

  // Delicate gold necklace resting on collarbone
  c.save();
  c.beginPath();
  c.arc(0, -67 + breath * 0.3, 17, 0.2, Math.PI - 0.2);
  c.strokeStyle = "#f5c85c";
  c.lineWidth = 2.5;
  c.stroke();
  ell(c, 0, -49 + breath * 0.3, 3.2, 3.8, "#ffd970");
  ell(c, 0, -49 + breath * 0.3, 1.5, 1.5, "#b81d3a");
  c.restore();

  glow(c, -30, -55, 40, "rgba(255,200,110,.45)");

  // Head & neck (humanized jaw taper, neck shadow, and subtle head tilt)
  const hy = -100 + breath * 0.5;
  const headTilt = Math.sin(t * 1.3) * 0.03 + (happy ? -0.03 : 0);

  // Neck & collarbone shadow
  poly(c, [[-11, -74], [11, -74], [13, -62], [-13, -62]], skinShade);
  ell(c, 0, -72, 11, 5, "rgba(110, 50, 30, 0.25)");

  wearTop(c, G.outfits?.maa, t);

  c.save();
  c.translate(0, hy);
  c.rotate(headTilt);

  // Back hair bun & soft volume
  ell(c, 23, -23, 16, 15, "#24120e");
  ell(c, 0, -6, 35, 35, "#2a1712");

  // Ears
  [-28, 28].forEach((ex) => {
    ell(c, ex, 4, 4.5, 7, skinShade);
    ell(c, ex, 4, 3, 5.5, skin);
  });

  // Tapered, natural human face silhouette (softer cheeks & gentle chin)
  c.beginPath();
  c.moveTo(-28, -8);
  c.bezierCurveTo(-30, 14, -16, 33, 0, 34);
  c.bezierCurveTo(16, 33, 30, 14, 28, -8);
  c.bezierCurveTo(26, -25, -26, -25, -28, -8);
  c.closePath();
  c.fillStyle = skin;
  c.fill();

  // Warm forehead & jawline shading
  ell(c, 0, 27, 13, 5, "rgba(195, 115, 78, 0.22)");

  // Parted hair framing the temples + traditional sindoor touch
  poly(c, [[-30, -2], [-25, -25], [-1, -30], [-7, -17], [-22, -9]], "#2a1712");
  poly(c, [[30, -2], [25, -25], [1, -30], [7, -17], [22, -9]], "#2a1712");
  line(c, [0, -30, 0, -23], "#c91c38", 2.4); // Sindoor in hair parting
  line(c, [-21, -27, -9, -34, 6, -35], "rgba(255,225,200,.32)", 2.5);

  // Fresh marigold & jasmine gajra around the bun
  for (let i = 0; i < 8; i++) {
    const ang = i * 0.785 + Math.sin(t * 1.5) * 0.05;
    ell(
      c,
      32 + Math.cos(ang) * 6.5,
      -26 + Math.sin(ang) * 6.5,
      4.5,
      4.5,
      i % 2 ? "#ff9f1c" : "#fff4d6"
    );
  }

  // Expressive eyebrows
  const browLift = happy ? -2 : piping ? -1 : 0;
  [-1, 1].forEach((k) => {
    line(
      c,
      [k * 7, -8 + browLift, k * 13, -10.5 + browLift, k * 19, -8.5 + browLift],
      "#361c14",
      2.2
    );
  });

  // Eyes & catchlights
  const momBlink = t % 3.6 < 0.14;
  eyes(c, 1, 12, 6, momBlink, happy);
  if (!momBlink && !happy) glint(c, 1, 12);

  // Delicate nose bridge & tip shadow
  line(c, [-1, 2, -2.5, 10, 1.5, 11.5], skinShade, 2);
  ell(c, 0, 11, 3.2, 2, "rgba(255, 220, 195, 0.35)");

  // Soft rosy cheeks & maroon bindi
  [-19, 19].forEach((x) => ell(c, x, 11, 6.5, 4, "rgba(235,90,100,.34)"));
  ell(c, 0, -13.5, 2.8, 3.2, "#8e1b33");
  ell(c, 0, -14.5, 1, 1, "#ffccd5");

  // Natural warm smile with upper lip curve
  if (piping || happy) {
    c.beginPath();
    c.moveTo(-8.5, 18.5);
    c.quadraticCurveTo(0, 29, 8.5, 18.5);
    c.quadraticCurveTo(0, 21.5, -8.5, 18.5);
    c.fillStyle = "#9e2a38";
    c.fill();
    line(c, [-8.5, 18.5, 0, 20.5, 8.5, 18.5], "#c44554", 1.8);
  } else {
    line(c, [-8, 19, 0, 23.5, 8, 19], "#a8323f", 2.8);
    line(c, [-4, 24.5, 4, 24.5], "rgba(180, 95, 70, 0.3)", 1.5);
  }

  // Dangling jhumka earrings with gentle pendulum swing
  const earSway = Math.sin(t * 2.2) * 1.8;
  [-29, 29].forEach((x) => {
    ell(c, x, 10, 2.6, 2.6, "#ffd257");
    poly(
      c,
      [
        [x - 5 + earSway, 20],
        [x, 12.5],
        [x + 5 + earSway, 20],
      ],
      "#f2c14e"
    );
    line(c, [x - 5 + earSway, 20, x + 5 + earSway, 20], "#fff0b3", 1.4);
    if (Math.sin(t * 2.3 + x) > 0.9) ell(c, x + 1.5 + earSway, 16, 1.8, 1.8, "#fff");
  });

  c.restore(); // End head transform

  // Articulated arms, gold bangles & wooden spoon
  const clap = G.clap > 0 ? Math.abs(Math.sin(t * 13)) * 16 : 0;
  const a = t * 3.5;
  const L =
    G.clap > 0
      ? [-6 - clap, -48]
      : [-62 + Math.cos(a) * 8, -50 + Math.sin(a) * 4];
  const Rt =
    G.clap > 0
      ? [6 + clap, -48]
      : [37, -10 + breath * 0.8];

  [
    [-1, L],
    [1, Rt],
  ].forEach(([k, h]) => {
    const elbowX = k * 52;
    const elbowY = -24 + breath * 0.4;
    // Fitted blouse sleeve (ends mid-forearm for natural forearm skin)
    const sleeveX = k * 34 + (elbowX - k * 34) * 0.85;
    const sleeveY = -55 + (elbowY + 55) * 0.85;
    line(c, [k * 34, -55, sleeveX, sleeveY], sareeMain, 14.5);
    line(c, [sleeveX - k * 2, sleeveY - 1, sleeveX + k * 1, sleeveY + 1], "#f2c14e", 2.5);

    // Forearm & soft hand
    line(c, [sleeveX, sleeveY, elbowX, elbowY, h[0], h[1]], skin, 11);
    ell(c, h[0], h[1], 7.5, 6.5, skin);

    // Gold & glass bangles at wrist
    const wx = h[0] - (h[0] - elbowX) * 0.18;
    const wy = h[1] - (h[1] - elbowY) * 0.18;
    ell(c, wx, wy, 6.2, 3.2, "#ffd257");
    ell(c, wx + k * 1.2, wy + 1.5, 6, 3, "#c91c38");
  });

  // Wooden stirring spoon held naturally in left hand
  if (!(G.clap > 0)) {
    line(c, [L[0] + 3, L[1] + 4, L[0] - 11, -34], "#b8893a", 4.5);
    ell(c, L[0] - 12, -32, 9.5, 4, "#d9b25a");
    ell(c, L[0] - 12, -32, 6, 2.2, "#c29642");
  }

  c.restore();
}

export function drawLittleBoy(c, t, G) {
  const cheer = G.combo >= 3 || (G.phase === "play" && G.time <= 20);
  const skin = "#efb48c", skinShadow = "#d69268";
  const guest = G.queue.find((q) => !q.leaving && Math.abs(q.x - q.tx) > 2);
  const flip = G.flip > 0 ? 1 - G.flip / 1.5 : 0;

  const coatMain = pal(G.outfits?.chotu)?.[0] || "#e8a838";
  const coatAccent = pal(G.outfits?.chotu)?.[3] || "#2c7a7b";
  const bounce = Math.abs(Math.sin(t * 3.5));

  // Ground shadow scales slightly as he hops or flips
  shadow(c, -395, 664, Math.max(22, 40 - bounce * 4 - Math.sin(flip * Math.PI) * 14));

  c.save();
  if (G.gold > 0) {
    c.shadowColor = "#ffd257";
    c.shadowBlur = 16;
  }
  c.translate(-395, 662 - bounce * 8 - Math.sin(flip * Math.PI) * 80);
  if (flip) {
    c.translate(0, -48);
    c.rotate(-flip * 6.283);
    c.translate(0, 48);
  }

  // 1. Articulated Legs & Winter Boots
  [-11, 11].forEach((x, idx) => {
    const kneeShift = bounce * (idx === 0 ? -1.5 : 1.5);
    // Trousers
    line(c, [x, -26, x + kneeShift, -15, x, -6], "#2b3048", 12);
    // Turned-up trouser cuffs
    rr(c, x - 7, -10, 14, 5, 2, "#464d6e");
    // Leather winter boots + soles + laces
    rr(c, x - 9, -6, 19, 8, 4, "#543020", "#361d12");
    rr(c, x - 10, 0, 21, 3, 1.5, "#231510");
    line(c, [x - 2, -5, x + 4, -5], "#d9a066", 1.5);
  });

  // 2. Quilted Winter Coat & Toggle Fasteners
  rr(c, -26, -66, 52, 44, 15, coatMain, "#b97d1e");
  // Chest stripe & soft shading
  rr(c, -25, -45, 50, 11, 2, coatAccent);
  // Subtle quilted horizontal stitch lines
  [-55, -31].forEach((y) => line(c, [-22, y, 22, y], "rgba(130, 75, 15, 0.28)", 1.5));
  // Center placket & wooden toggle buttons
  line(c, [0, -64, 0, -23], "#9e6614", 2);
  [-54, -39, -28].forEach((y) => {
    line(c, [-6, y, 6, y], "#5a3218", 1.5);
    rr(c, -4.5, y - 2, 9, 4, 2, "#734222");
  });

  // 3. Natural Neck & Chin Shadow
  rr(c, -7, -71, 14, 9, 4, skinShadow);

  // 4. Articulated Arms & Cuffed Mittens
  const hands = cheer
    ? [[-40, -106 + Math.sin(t * 11) * 9], [40, -106 - Math.sin(t * 11) * 9]]
    : G.pat > 0
      ? [[-31, -30], [45, -34 + Math.abs(Math.sin(t * 14)) * 12]]
      : guest || G.toss > 0
        ? [[-31, -30], [48, G.toss > 0 ? -112 : -62]]
        : [[-33, -30], [33, -30]];

  hands.forEach(([hx, hy], i) => {
    const k = i ? 1 : -1;
    // Natural elbow bend midpoint
    const ex = k * 27 + (hx - k * 22) * 0.45;
    const ey = -45 + (hy + 56) * 0.42;
    line(c, [k * 21, -57, ex, ey, hx, hy], coatMain, 12);
    // Fuzzy mitten cuff
    ell(c, hx - (hx - ex) * 0.22, hy - (hy - ey) * 0.22, 7.5, 5.5, "#fff3df");
    // Mitten body & thumb
    ell(c, hx, hy, 9.5, 9, "#d3243c", "#8f1426");
    ell(c, hx - k * 6.5, hy - 4, 4, 4, "#d3243c");
  });

  // 5. Human Head Shape, Ears & Hair Tufts
  // Ears with inner cartilage detail
  [-28, 28].forEach((x) => {
    ell(c, x, -88, 5.5, 8, skin, skinShadow);
    ell(c, x + (x < 0 ? 1 : -1), -88, 2.5, 4.5, skinShadow);
  });
  // Cranium + softer tapered lower face/jaw
  ell(c, 0, -92, 28, 26, skin);
  ell(c, 0, -81, 22, 18, skin);
  // Warm hair locks peeking beneath beanie
  [[-24, -99], [-15, -102], [16, -102], [24, -98]].forEach(([x, y]) =>
    ell(c, x, y, 6.5, 6, "#3a2016")
  );

  // 6. Expressive Eyes, Eyebrows & Warm Face Details
  const boyBlink = t % 4.1 < 0.12;
  eyes(c, -90, 11, 6.5, boyBlink, flip > 0 || cheer);
  if (!boyBlink && !(flip > 0) && !cheer) glint(c, -90, 11);

  // Expressive eyebrows
  const browLift = cheer || guest ? -3 : 0;
  [-1, 1].forEach((k) => {
    const bx = k * 11;
    line(c, [bx - 5, -99 + browLift, bx, -101 + browLift, bx + 5, -99 + browLift], "#3a2016", 2.2);
  });

  // Rosy cold-weather cheeks & nose
  [-18, 18].forEach((x) => ell(c, x, -80, 6.5, 4, "rgba(235, 95, 105, 0.42)"));
  ell(c, 0, -82, 4, 3, "#e38c7b");
  ell(c, -1, -83, 1.5, 1, "rgba(255, 240, 230, 0.6)");

  // Happy open smile
  c.beginPath();
  c.arc(0, -75, 9, 0.1, Math.PI - 0.1);
  c.fillStyle = "#7a1f2c";
  c.fill();
  // Tongue & tiny teeth
  ell(c, 0, -70, 5, 2.5, "#d95b66");
  rr(c, -5.5, -75, 4.5, 3, 1, "#fff");
  rr(c, 1, -75, 4.5, 3, 1, "#fff");

  // 7. Knit Earflap Beanie & Pom-Pom
  c.beginPath();
  c.arc(0, -101, 29, Math.PI, 0);
  c.fillStyle = coatAccent;
  c.fill();
  // Ribbed golden brim
  rr(c, -30, -105, 60, 9, 4, "#e8a838", "#b97d1e");
  for (let rx = -24; rx <= 24; rx += 6) {
    line(c, [rx, -104, rx, -97], "rgba(140, 85, 15, 0.35)", 1.5);
  }
  // Earflaps & dangling braided ties
  [-27, 27].forEach((x) => {
    rr(c, x - 6, -100, 12, 22, 6, coatAccent);
    const sway = Math.sin(t * 4 + x) * 2.5;
    line(c, [x, -79, x + sway, -65], "#e8a838", 2.5);
    ell(c, x + sway, -64, 3, 3, "#fff3df");
  });
  // Fluffy pom-pom on top
  const pomX = Math.sin(t * 5) * 2;
  ell(c, pomX, -133, 9.5, 9, "#fff3df", "#dfd0b8");

  // 8. Outfit Layer & Cozy Wrapped Scarf
  wearTop(c, G.outfits?.chotu, t);
  const f = Math.sin(t * 3) * 6;
  // Trailing scarf tail with fringed ends
  line(c, [14, -62, 30, -53, 36 + f, -33 + f * 0.4], "#c3193a", 9);
  [0.45, 0.8].forEach((k) =>
    ell(c, 14 + k * (22 + f), -62 + k * 29, 3.5, 2.5, "#fff3df")
  );
  // Scarf neck wrap
  rr(c, -24, -68, 48, 11, 5.5, "#c3193a", "#8f1129");
  line(c, [-18, -63, 18, -63], "rgba(255, 243, 223, 0.45)", 1.5);

  c.restore();
}

export function drawPanda(c, t, x, y) {
  const blink = t % 3.4 < 0.14, bob = Math.sin(t * 2.2) * 1.5, wag = Math.sin(t * 2.6) * 4;
  const rust = "#d0602a", dark = "#5a2a20", cream = "#fff1e0";
  shadow(c, x, y + 30, 32);
  c.save(); c.translate(0, bob);
  // Ringed tail, drawn first so it sits behind the body.
  [[18, 17, 11], [27, 13, 11], [35, 6, 10], [40, -3 + wag * 0.5, 9], [42, -12 + wag, 7]]
    .forEach(([dx, dy, r], i) => flatEll(c, x + dx, y + dy, r, r, i % 2 ? "#f0b27a" : i === 4 ? dark : rust));
  ell(c, x, y + 11, 27, 24, rust); ell(c, x, y + 16, 16, 15, dark);
  [-1, 1].forEach((k) => { ell(c, x + k * 14, y + 29, 10, 6, dark); flatEll(c, x + k * 14, y + 30, 4, 2.5, "#c98a80"); });
  [-1, 1].forEach((k) => {
    poly(c, [[x + k * 27, y - 8], [x + k * 27, y - 34], [x + k * 8, y - 22]], rust);
    flatPoly(c, [[x + k * 23, y - 15], [x + k * 23, y - 28], [x + k * 13, y - 21]], cream);
  });
  ell(c, x, y - 4, 29, 23, rust);
  [-1, 1].forEach((k) => {
    flatEll(c, x + k * 17, y + 4, 10, 8, cream);
    flatEll(c, x + k * 10, y - 14, 5, 3, cream, k * 0.3);
    flatEll(c, x + k * 13, y - 1, 5, 9, "#8c3a1e", k * 0.6);
    if (blink) line(c, [x + k * 14, y - 4, x + k * 10, y - 2, x + k * 6, y - 4], "#25120a", 2);
    else { flatEll(c, x + k * 10, y - 4, 4, 4.8, "#25120a"); flatEll(c, x + k * 10 - 1.4, y - 6, 1.6, 1.6, "#fff"); }
    flatEll(c, x + k * 20, y + 6, 4.5, 2.5, "rgba(255,105,120,.4)");
  });
  flatEll(c, x, y + 6, 11, 8, cream); flatEll(c, x, y + 3, 4, 3, "#25120a");
  line(c, [x - 5, y + 9, x - 2, y + 11, x, y + 8, x + 2, y + 11, x + 5, y + 9], "#8a3a28", 1.4);
  // Scarf with a hanging end.
  rr(c, x - 22, y + 15, 44, 10, 5, "#2c7a7b"); rr(c, x + 7, y + 21, 10, 15, 3, "#2c7a7b");
  line(c, [x + 8, y + 30, x + 16, y + 30], "#f2c14e", 2.5); flatEll(c, x + 12, y + 20, 4, 4, "#f2c14e");
  c.restore();
}

const PET_COLORS = {
  pet_red_panda: ["#c8592a", "#fff0dc", "#5a2a20"],
  pet_himalayan_pup: ["#d9a86c", "#fff4df", "#7a5134"],
  pet_snow_owl: ["#e8e4ee", "#fffdf6", "#8d86a3"],
  pet_arctic_fox: ["#dce9f4", "#ffffff", "#8fb0cc"],
};

export function drawCompanion(c, t, id, x, y, pet = false) {
  if (!PET_COLORS[id]) id = "pet_red_panda";
  const [fur, pale, mark] = PET_COLORS[id];
  const red = id === "pet_red_panda", owl = id === "pet_snow_owl", pup = id === "pet_himalayan_pup";
  const asleep = red && Math.sin(t * 0.7) > 0.25, blink = Math.sin(t * 1.3 + x) > 0.97;
  const breath = asleep ? Math.sin(t * 2.1) : 0, ear = Math.sin(t * 3.4 + x) * 1.5, wag = Math.sin(t * 6 + x) * (pet ? 8 : 4);
  shadow(c, x, y + 26, 30);
  c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 2);

  const eye = (ex, ey, r) => {
    if (asleep || pet) line(c, [ex - r, ey, ex, ey + (asleep ? 2 : -3), ex + r, ey], "#322018", 1.8);
    else if (blink) line(c, [ex - r, ey, ex + r, ey], "#322018", 1.8);
    else { flatEll(c, ex, ey, r, r * 1.2, "#322018"); flatEll(c, ex - r * 0.35, ey - r * 0.45, r * 0.4, r * 0.4, "#fff"); }
  };

  if (owl) {
    ell(c, 2, 2, 22, 25, fur);
    ell(c, 3, 10, 14, 15, pale);
    for (let i = 0; i < 7; i++) {
      const fx = -5 + (i % 3) * 8 + (i > 5 ? 8 : 0), fy = 6 + Math.floor(i / 3) * 6;
      line(c, [fx - 2.5, fy, fx, fy + 2.5, fx + 2.5, fy], mark, 1.2);
    }
    const flap = pet ? Math.sin(t * 14) * 0.5 : 0;
    [-1, 1].forEach((k) => ell(c, 2 + k * 20, 7, 7, 17, "#c9c3d8", -k * (0.25 + flap)));
    [-1, 1].forEach((k) => poly(c, [[2 + k * 20, -12], [2 + k * 19, -30 + ear], [2 + k * 6, -21]], fur));
    [-1, 1].forEach((k) => { ell(c, 3 + k * 8, -9, 10, 10, pale); if (!pet && !blink) flatEll(c, 3 + k * 8, -9, 5.5, 5.5, "#f2b632"); eye(3 + k * 8, -9, 3.2); });
    poly(c, [[0, -4], [6, -4], [3, 3]], "#e39a2d");
    [-6, 10].forEach((fx) => [-3, 0, 3].forEach((d) => flatEll(c, fx + d, 27, 1.8, 3, "#e39a2d")));
  } else {
    // Tail
    if (pup) { line(c, [-18, 6, -30, -4, -28 + wag * 0.5, -16], fur, 8); flatEll(c, -28 + wag * 0.5, -17, 5, 5, pale); }
    else [[-18, 12, 8], [-25, 9, 9], [-31, 4, 9], [-35, -3, 8], [-36 + wag * 0.3, -11, 6]].forEach(([tx, ty, r], i) =>
      flatEll(c, tx, ty, r, r, red ? (i % 2 ? "#f0b27a" : fur) : i > 2 ? pale : fur));
    ell(c, -4, 9, 22, 16 + breath, fur);
    ell(c, -13, 20, 8, 5, red ? mark : pale);
    [6, 18].forEach((px) => { rr(c, px - 4, 9, 8, 14, 4, red ? mark : fur); flatEll(c, px + 1, 23, 6, 3.5, red ? mark : pale); });
    if (!red) flatEll(c, 9, 10, 9, 10, pale);
    // Ears
    if (pup) [-1, 1].forEach((k) => ell(c, 11 + k * 16, -8 + ear, 7, 13, mark, -k * 0.35));
    else [-1, 1].forEach((k) => {
      poly(c, [[11 + k * 17, -12], [11 + k * 16, -33 + ear], [11 + k * 3, -22]], fur);
      flatPoly(c, [[11 + k * 14, -17], [11 + k * 14, -27 + ear], [11 + k * 7, -21]], red ? pale : "#f3b4c0");
    });
    ell(c, 11, -9, 19, 16, fur);
    [-1, 1].forEach((k) => {
      flatEll(c, 11 + k * 11, -3, 7, 6, pale);
      if (red) { flatEll(c, 11 + k * 7, -18, 4, 2.5, pale, k * 0.3); flatEll(c, 11 + k * 8, -7, 3.5, 6, "#8c3a1e", k * 0.6); }
      eye(11 + k * 7, -10, 2.8);
      flatEll(c, 11 + k * 13, -3, 3.5, 2, pet ? "rgba(255,95,120,.75)" : "rgba(255,110,120,.35)");
    });
    flatEll(c, 11, -1, 8, 6, pale); flatEll(c, 11, -4, 3.2, 2.4, "#322018");
    if (pup && pet) flatEll(c, 11, 5, 3, 4, "#f27c8a");
    line(c, [7, 0, 9, 2, 11, -1, 13, 2, 15, 0], "#6b3a2a", 1.2);
    // Collar and bell
    line(c, [-1, 5, 11, 9, 23, 5], pup ? "#c3193a" : red ? "#2c7a7b" : "#4a67b0", 4);
    flatEll(c, 11, 11, 3.5, 3.5, "#f2c14e"); line(c, [9, 11.5, 13, 11.5], "#8b5a1c", 1);
  }
  if (asleep) { c.fillStyle = "#fff8d8"; c.font = "bold 12px Georgia"; const k = (t * 0.5) % 1; c.fillText("z", 30, -22 - k * 8); c.fillText("z", 38, -32 - k * 8); }
  if (pet && !asleep) { const hy = -38 - Math.abs(Math.sin(t * 5)) * 4; flatEll(c, 27, hy, 3.5, 3.5, "#ff6f91"); flatEll(c, 33, hy, 3.5, 3.5, "#ff6f91"); flatPoly(c, [[23.8, hy + 1.5], [36.2, hy + 1.5], [30, hy + 8]], "#ff6f91"); }
  c.restore();
}

export function drawGirl(c, t, G) {
  const [top, low, sleeve, trim] = OUTFITS[G.outfit] || OUTFITS.santa;
  const wave = G.wave > 0;
  const happy = G.happy > 0 || wave;
  const sway = Math.sin(t * 1.8) * 3.5;
  const breath = Math.sin(t * 2.6) * 1.2;

  c.save();
  if (G.gold > 0) {
    c.shadowColor = "#ffd257";
    c.shadowBlur = 18;
  }
  const houseboat = G.activeWorld === "houseboat";
  c.translate((houseboat ? 250 : 380) + sway, (houseboat ? 390 : 378) - (happy ? Math.abs(Math.sin(t * (houseboat ? 11 : 9))) * 10 : 0));
  if (houseboat) c.scale(1.2, 1.2);

  const skin = "#f8d3bc";
  const skinMid = "#ecc0a5";
  const skinShade = "#d8997b";
  const skinHighlight = "rgba(255, 248, 240, 0.62)";
  const hairDark = "#3d1b0c";
  const hairBase = "#632e16";
  const hairWarm = "#9e562e";
  const hairShine = "rgba(255, 222, 185, 0.48)";
  const goldBright = "#ffe082";
  const goldMid = "#d49e35";
  const goldDark = "#8c6114";

  // 1. Back flowing hair with glossy layered S-waves
  c.save();
  c.beginPath();
  c.moveTo(-54, -48);
  c.bezierCurveTo(-86, -8, -92, 58, -68, 124);
  c.quadraticCurveTo(-36, 136, 0, 130);
  c.quadraticCurveTo(36, 136, 68, 124);
  c.bezierCurveTo(92, 58, 86, -8, 54, -48);
  c.closePath();
  c.fillStyle = grad(c, -60, 132, hairBase, hairDark);
  c.fill();
  c.restore();

  [-1, 1].forEach((k) => {
    [0, 1, 2].forEach((i) => {
      const waveOff = Math.sin(t * 2.1 + i * 1.3 + k) * 3.5;
      line(
        c,
        [
          k * (48 + i * 7),
          -24,
          k * (78 + i * 6) + sway * 0.6 + waveOff,
          36 + i * 18,
          k * (56 + i * 8) - waveOff * 0.5,
          115 - i * 6,
        ],
        i === 1 ? hairWarm : hairDark,
        15 - i * 2
      );
    });
  });

  // 2. Slender neck, collarbone contour & dainty gold pendant choker
  poly(c, [[-15, 26], [15, 26], [21, 56], [-21, 56]], skinShade);
  poly(c, [[-12, 26], [12, 26], [16, 52], [-16, 52]], skin);
  ell(c, 0, 32, 17, 6.5, "rgba(170, 102, 76, 0.34)");
  // Dainty gold chain & ruby/pearl pendant
  c.beginPath();
  c.moveTo(-13, 41);
  c.quadraticCurveTo(0, 48, 13, 41);
  c.strokeStyle = goldBright;
  c.lineWidth = 1.6;
  c.stroke();
  ell(c, 0, 47.5, 2.6, 3.2, "#fff9eb");
  ell(c, 0, 47.5, 1.4, 1.8, "#e63956");

  // 3. Tailored winter coat / dress with gold filigree trim
  const coatTop = pal(G.outfits?.didi)?.[0] || top;
  const coatLow = pal(G.outfits?.didi)?.[1] || low;
  const coatTrim = pal(G.outfits?.didi)?.[3] || trim;

  c.save();
  c.beginPath();
  c.moveTo(-36, 46);
  c.quadraticCurveTo(0, 42, 36, 46);
  c.bezierCurveTo(46, 70, 34, 84, 38, 94);
  c.lineTo(66, 132);
  c.quadraticCurveTo(0, 138, -66, 132);
  c.lineTo(-38, 94);
  c.bezierCurveTo(-34, 84, -46, 70, -36, 46);
  c.closePath();
  c.fillStyle = grad(c, 45, 135, coatTop, coatLow);
  c.fill();
  c.restore();

  // Subtle fabric drapery & central plush placket with gold buttons
  line(c, [-22, 92, -32, 130], "rgba(0, 0, 0, 0.14)", 2.5);
  line(c, [22, 92, 32, 130], "rgba(0, 0, 0, 0.14)", 2.5);
  rr(c, -8, 52, 16, 80, 7, coatTrim);
  [-62, -44, -26].forEach((by) => {
    ell(c, 0, -by + 128, 3, 3, goldMid);
    ell(c, -0.8, -by + 127.2, 1.2, 1.2, goldBright);
  });
  wearTop(c, G.outfits?.didi, t);

  // 4. Gracefully tapered arms, delicate hands & luxury artisanal utensils
  const up = G.hold > 0;
  const reach = !up && (G.reach > 0 || G.cook > 0);
  if (!reach) {
    [-1, 1].forEach((k) => {
      const w = wave && k === 1 && !up;
      // Slight poised bend when holding luxury utensils in idle/serving pose
      const holdingUtensils = !up && !w;
      const hx = w
        ? 92 + Math.sin(t * 14) * 14
        : k * (up ? 56 : holdingUtensils ? 64 : 60);
      const hy = w
        ? 4
        : up
          ? 28
          : holdingUtensils
            ? 94 + breath + (k === -1 ? Math.sin(t * 2.4) * 2 : -Math.sin(t * 2.4) * 2)
            : 104 + breath;
      const ex = k * 66;
      const ey = 78 + breath * 0.5;

      // Upper arm & tapered forearm
      line(c, [k * 33, 55, ex, ey], sleeve, 21);
      line(c, [ex, ey, hx, hy], sleeve, 16.5);
      // Plush cuff with thin gold embroidery band
      ell(c, hx, hy, 12, 9, coatTrim);
      line(c, [hx - 9, hy - 3, hx + 9, hy - 3], goldMid, 1.5);

      // Delicate hand, fingers & thumb
      const handY = hy + (up ? -9 : 8);
      ell(c, hx, handY, 8.2, 9.5, skin);
      ell(c, hx - k * 5.8, hy + (up ? -5 : 5), 3.4, 4.8, skinShade);
      // Gold bangle on wrist
      ell(c, hx, hy + (up ? -3 : 3), 8.5, 2.2, goldBright);

      // EXPENSIVE UTENSILS (when not waving or carrying an order overhead)
      if (holdingUtensils && k === -1) {
        // Left hand: Artisanal Engraved Copper & Brass Gooseneck Kettle
        c.save();
        c.translate(hx - 6, handY + 4);
        c.rotate(-0.18 + Math.sin(t * 2.2) * 0.04);

        // Ornate curved handle (rosewood & brass)
        c.beginPath();
        c.moveTo(8, -10);
        c.bezierCurveTo(22, -16, 24, 6, 9, 8);
        c.strokeStyle = "#4a2012";
        c.lineWidth = 3.5;
        c.stroke();
        c.strokeStyle = goldBright;
        c.lineWidth = 1;
        c.stroke();

        // Slender S-curve gooseneck spout
        c.beginPath();
        c.moveTo(-10, 5);
        c.bezierCurveTo(-24, 4, -22, -14, -31, -13);
        c.strokeStyle = goldMid;
        c.lineWidth = 3.2;
        c.stroke();
        c.strokeStyle = goldBright;
        c.lineWidth = 1.1;
        c.stroke();

        // Hammered copper-gold kettle body
        c.beginPath();
        c.moveTo(-9, -9);
        c.lineTo(9, -9);
        c.lineTo(13, 10);
        c.quadraticCurveTo(0, 14, -13, 10);
        c.closePath();
        c.fillStyle = grad(c, -12, 12, "#f2b872", "#9e5227");
        c.fill();
        c.strokeStyle = goldDark;
        c.lineWidth = 1.2;
        c.stroke();

        // Engraved gold filigree band & specular highlight
        line(c, [-11, 1, 11, 1], goldBright, 1.8);
        line(c, [-6, -6, -8, 7], "rgba(255, 250, 235, 0.65)", 2);

        // Domed lid & jewel-like brass finial
        ell(c, 0, -9.5, 9.5, 3, goldMid);
        ell(c, 0, -13.5, 2.8, 2.8, goldBright);
        c.restore();
      } else if (holdingUtensils && k === 1) {
        // Right hand: Gold-Rimmed Bone China Saucer, Porcelain Cup & Filigree Spoon
        c.save();
        c.translate(hx + 7, handY + 2);
        c.rotate(0.12 - Math.sin(t * 2.2) * 0.03);

        // Gilded filigree dessert spoon resting on saucer
        line(c, [6, 5, 22, -4], goldBright, 2.2);
        ell(c, 23, -4.5, 4.2, 2.4, goldMid);

        // Delicate gold-rimmed porcelain saucer
        ell(c, 0, 6, 19, 4.8, "#e6dfd5");
        ell(c, 0, 5, 18.5, 4.2, "#fffdf9");
        c.beginPath();
        c.ellipse(0, 5, 18.5, 4.2, 0, 0, Math.PI * 2);
        c.strokeStyle = goldMid;
        c.lineWidth = 1.4;
        c.stroke();

        // Royal bone-china teacup with gold leaf motif & handle
        c.beginPath();
        c.arc(9, -3, 4.5, -Math.PI * 0.45, Math.PI * 0.45);
        c.strokeStyle = goldBright;
        c.lineWidth = 2;
        c.stroke();

        c.beginPath();
        c.moveTo(-10, -9);
        c.lineTo(10, -9);
        c.bezierCurveTo(9, 2, 5, 5, 0, 5);
        c.bezierCurveTo(-5, 5, -9, 2, -10, -9);
        c.closePath();
        c.fillStyle = grad(c, -10, 5, "#ffffff", "#ede4d8");
        c.fill();
        c.strokeStyle = goldMid;
        c.lineWidth = 1.2;
        c.stroke();

        // Gold rim & botanical gold-leaf accent
        ell(c, 0, -9, 10, 2.5, "#c98b49"); // Warm saffron chai inside
        c.beginPath();
        c.ellipse(0, -9, 10, 2.5, 0, 0, Math.PI * 2);
        c.strokeStyle = goldBright;
        c.lineWidth = 1.5;
        c.stroke();
        ell(c, -2, -2, 2.2, 2.2, goldMid);
        c.restore();
      }
    });
  }

  // Soft plush collar around shoulders
  snowCap(c, -34, 34, 46, 11, coatTrim);

  // 5. Sculpted human face (soft oval forehead, high cheekbones, delicate tapered chin)
  c.save();
  c.beginPath();
  c.moveTo(0, -64);
  c.bezierCurveTo(42, -64, 51, -34, 47, -6);
  c.bezierCurveTo(44, 16, 23, 36, 0, 39);
  c.bezierCurveTo(-23, 36, -44, 16, -47, -6);
  c.bezierCurveTo(-51, -34, -42, -64, 0, -64);
  c.closePath();
  c.fillStyle = skin;
  c.fill();

  // Luminous beauty highlights & gentle jawline contouring
  ell(c, 0, 33, 18, 5, "rgba(214, 146, 116, 0.34)");
  ell(c, 0, -35, 24, 11, skinHighlight);
  c.restore();

  // 6. Luminous almond eyes, winged lashes, arched brows & pearl drop earrings
  const blink = t % 3.5 < 0.13;
  [-1, 1].forEach((k) => {
    const ex = k * 21;
    const ey = -12;

    // Dainty gold & pearl drop earrings peeking beneath hair
    const earSwing = Math.sin(t * 2.5 + k) * 1.2;
    ell(c, k * 46, 6, 2.4, 2.4, goldBright);
    line(c, [k * 46, 8, k * 46 + earSwing, 15], goldMid, 1.3);
    ell(c, k * 46 + earSwing, 18, 3.6, 4.4, "#fffcf5");
    ell(c, k * 46 + earSwing - 1, 16.8, 1.3, 1.3, "#ffffff");

    // Soft feathered eyebrows
    line(
      c,
      [k * 34, -23, k * 22, happy ? -30 : -27, k * 10, -24],
      hairDark,
      2.5
    );

    if (blink || (happy && k === 1)) {
      line(
        c,
        [ex - k * 11, ey + 1, ex, happy ? ey - 7 : ey + 4, ex + k * 10, ey + 1],
        "#291006",
        3
      );
      line(c, [ex + k * 9, ey + 1, ex + k * 14, ey - 2], "#291006", 2.2);
    } else {
      // Almond sclera
      c.save();
      c.beginPath();
      c.moveTo(ex - 11, ey + 1);
      c.quadraticCurveTo(ex, ey - 10.5, ex + 11, ey + 1);
      c.quadraticCurveTo(ex, ey + 8, ex - 11, ey + 1);
      c.closePath();
      c.fillStyle = "#fffefd";
      c.fill();
      c.clip();

      // Deep espresso-amber iris with rich depth & dual catchlights
      ell(c, ex - k * 0.7, ey, 7.3, 8.3, "#4d230e");
      ell(c, ex - k * 0.7, ey + 1.6, 5.3, 5.9, "#965024");
      ell(c, ex - k * 0.7, ey, 3.3, 3.7, "#140702");
      ell(c, ex - 2.6, ey - 3.3, 2.6, 2.6, "#ffffff");
      ell(c, ex + 2.4, ey + 2.4, 1.3, 1.3, "rgba(255,255,255,0.9)");
      c.restore();

      // Upper lash line & delicate winged flick
      c.beginPath();
      c.moveTo(ex - k * 11, ey + 1);
c.quadraticCurveTo(ex, ey - 10.5, ex + k * 11, ey + 1);
c.strokeStyle = "#220c04";
c.lineWidth = 2.8;
c.stroke();
line(c, [ex + k * 10, ey, ex + k * 15.5, ey - 4.2], "#220c04", 2.2);
}
// Soft rose-peach blush & dewy cheekbone highlight
ell(c, k * 31, 4, 11, 5.5, "rgba(244, 114, 128, 0.36)");
ell(c, k * 33, -1, 6.5, 2.3, skinHighlight);
});
// 7. Delicate nose bridge & tip glow
line(c, [-1.8, -9, -3.2, 2, 0, 5], skinShade, 1.9);
ell(c, 0, 3.5, 2.6, 1.8, skinHighlight);
// 8. Soft rose Cupid's-bow lips
if (happy) {
c.beginPath();
c.moveTo(-11, 15);
c.quadraticCurveTo(-4, 12, 0, 14);
c.quadraticCurveTo(4, 12, 11, 15);
c.bezierCurveTo(9, 26, -9, 26, -11, 15);
c.closePath();
c.fillStyle = "#942438";
c.fill();
line(c, [-9, 15.5, 0, 16.5, 9, 15.5], "#fff9f7", 2.2);
ell(c, 0, 21.5, 5.5, 2.8, "#ed7988");
} else {
c.beginPath();
c.moveTo(-11, 17);
c.quadraticCurveTo(-4, 13.5, 0, 15.5);
c.quadraticCurveTo(4, 13.5, 11, 17);
c.quadraticCurveTo(0, 19, -11, 17);
c.fillStyle = "#c75464";
c.fill();
c.beginPath();
c.moveTo(-9.5, 17.5);
c.quadraticCurveTo(0, 24.5, 9.5, 17.5);
c.quadraticCurveTo(0, 19.5, -9.5, 17.5);
c.fillStyle = "#e06e7c";
c.fill();
ell(c, 0, 19.8, 4.6, 1.3, "rgba(255, 238, 242, 0.7)");
}
// 9. Face-framing tendrils & silk hair shine
c.save();
c.beginPath();
c.moveTo(-50, -14);
c.bezierCurveTo(-54, -52, -24, -68, -4, -64);
c.bezierCurveTo(-18, -44, -34, -24, -46, 9);
c.quadraticCurveTo(-52, -2, -50, -14);
c.closePath();
c.fillStyle = hairBase;
c.fill();
c.beginPath();
c.moveTo(50, -14);
c.bezierCurveTo(54, -52, 24, -68, -4, -64);
c.bezierCurveTo(14, -44, 32, -24, 46, 9);
c.quadraticCurveTo(52, -2, 50, -14);
c.closePath();
c.fillStyle = hairBase;
c.fill();
c.restore();
line(c, [-40, -44, -25, -56, -10, -58], hairShine, 3.2);
line(c, [14, -56, 29, -50, 40, -38], hairShine, 2.8);
// 10. Beret or Santa cap
if ((G.outfits?.didi || G.outfit) === "berry") {
ell(c, 6, -60, 62, 25, pal(G.outfits?.didi)?.[0] || coatTop, 0.12);
line(c, [-48, -52, 0, -40, 54, -47], coatTrim, 6);
ell(c, 8, -86, 8, 8, coatTrim);
} else {
c.rotate(0.08);
c.beginPath();
c.moveTo(-50, -52);
c.bezierCurveTo(-34, -134, 44, -130, 88, -46 + sway);
c.lineTo(50, -52);
c.closePath();
c.fillStyle = grad(c, -128, -52, coatTop, coatLow);
c.fill();
c.strokeStyle = INK;
c.lineWidth = 1.4;
c.stroke();
snowCap(c, -50, 50, -54, 12, coatTrim);
ell(c, 89, -41 + sway, 16, 16, coatTrim);
}
c.restore();
if (up) drawFood(c, G.holdKind, 3, 380 + sway, 405, 0.95);
}

export function drawCat(c, t, purr, anchored = false) {
  const at = anchored ? { x: 524, y: 490, stretch: 0 } : catPos(t);
  const relaxed = purr > 0;
  const breath = Math.sin(t * 2) * 0.7;
  const tail = Math.sin(t * 1.6) * 2 + (relaxed ? Math.sin(t * 24) : 0);

  // Keep the cushion simple so the cat reads clearly at game scale.
  ell(c, 524, 507, 46, 9, "rgba(25, 14, 24, .28)");
  ell(c, 524, 502, 45, 12, "#a51f51");
  ell(c, 524, 499, 43, 10, grad(c, 490, 509, "#d94078", "#8b1945"));
  line(c, [486, 500, 562, 500], "#f2c14e", 2);

  c.save();
  c.translate(at.x, at.y);
  c.scale(1 + at.stretch * 0.25, 1 - at.stretch * 0.12);

  const cream = "#f8eee0";
  const ginger = "#d77a35";
  const dark = "#49312c";

  // Tail sits behind the body and curls around the paws.
  line(c, [29, -3, 38 + tail, 12, 22, 15], dark, 11);
  line(c, [29, -3, 38 + tail, 12, 22, 15], ginger, 8);
  line(c, [22, 15, 8, 12], cream, 7);

  // Compact body with two broad coat patches.
  ell(c, 3, 1, 31, 17, "#d9c8b5");
  ell(c, 3, -1 + breath, 30, 16, cream);
  ell(c, 16, -10 + breath, 12, 7, ginger);
  ell(c, -2, -12 + breath, 9, 6, dark);
  ell(c, -8, 7, 12, 6, "#fffaf3");
  ell(c, -20, 8, 8, 4, cream);

  // Ears, head and clean calico markings.
  poly(c, [[-31, -12], [-30, -29], [-18, -19]], ginger);
  poly(c, [[-10, -13], [-7, -29], [-22, -20]], dark);
  poly(c, [[-28, -16], [-29, -25], [-22, -20]], "#e9a5a5");
  poly(c, [[-13, -16], [-10, -25], [-19, -20]], "#e9a5a5");
  ell(c, -19, -6, 16, 14, "#e3d2bf");
  ell(c, -19, -7, 15, 13, cream);
  ell(c, -27, -12, 7, 6, ginger);
  ell(c, -12, -13, 5, 5, dark);

  // Small face details stay high contrast and uncluttered.
  if (relaxed) {
    [-25, -13].forEach((x) => line(c, [x - 3, -6, x, -4, x + 3, -6], dark, 1.8));
  } else {
    [-25, -13].forEach((x) => {
      ell(c, x, -7, 2.7, 3.2, "#8baf60");
      ell(c, x, -7, 0.9, 2.3, "#241713");
      ell(c, x - 0.8, -8.2, 0.7, 0.7, "#ffffff");
    });
  }
  poly(c, [[-21, -1], [-17, -1], [-19, 1]], "#d86d7a");
  line(c, [-19, 1, -19, 3, -22, 4], "#76534a", 1);
  line(c, [-19, 3, -16, 4], "#76534a", 1);
  [-1, 1].forEach((side) => line(c, [-19 + side * 7, 1, -19 + side * 23, 0], "rgba(255,250,242,.72)", 0.8));

  // One simple collar and bell.
  line(c, [-13, 5, -7, 7], "#bd8127", 3);
  ell(c, -8, 8, 2.2, 2.2, "#f2c14e");
  c.restore();
}

export function drawHouseboatCat(c, t, purr) {
  c.save(); c.translate(-704, -8); drawCat(c, t, purr, true); c.restore();
}
export function drawSnowman(c, t, wave, juggle) {
  c.save();
  c.translate(665, 650);
  c.scale(0.85, 0.85);

  const bob = juggle ? Math.abs(Math.sin(t * 6)) * -2.5 : Math.sin(t * 2) * 0.8;

  // 1. Soft Ambient Snow Shadow & Packed Base Rim
  ell(c, 0, 1, 38, 9, "rgba(20, 32, 70, 0.28)");
  ell(c, 0, 0, 28, 6, "rgba(155, 185, 225, 0.45)");

  // 2. Sculpted Three-Tier Snow Body with Cool Rim Shading & Warm Highlights
  const tiers = [
    { y: -28 + bob * 0.3, rx: 30, ry: 30, c1: "#ffffff", c2: "#cfe0f5" },
    { y: -68 + bob * 0.65, rx: 22, ry: 22, c1: "#ffffff", c2: "#d6e5f8" },
    { y: -101 + bob, rx: 18, ry: 17, c1: "#ffffff", c2: "#dce9fa" },
  ];
  tiers.forEach(({ y, rx, ry, c1, c2 }) => {
    ell(c, 0, y, rx, ry, grad(c, y - ry, y + ry, c1, c2));
    // Soft contact shadow where upper snowball rests
    if (rx < 30) ell(c, 0, y + ry - 1, rx * 0.72, 4.5, "rgba(130, 162, 208, 0.35)");
    // Crisp sunlit snow highlight on upper-left
    ell(c, -rx * 0.28, y - ry * 0.28, rx * 0.42, ry * 0.32, "rgba(255, 255, 255, 0.75)");
  });

  // 3. Textured Twig Arms with Bark Shading, Knots & Forked Fingers
  const drawBranch = (pts, forkA, forkB) => {
    line(c, pts, "#4a2914", 5.5);
    line(c, [pts[0], pts[1] - 0.8, pts[2], pts[3] - 0.8], "#7d4d2c", 2.2);
    line(c, [pts[2], pts[3], forkA[0], forkA[1]], "#593219", 2.8);
    line(c, [pts[2], pts[3], forkB[0], forkB[1]], "#593219", 2.4);
  };

  if (juggle) {
    const lReach = Math.sin(t * 6) * 4;
    const rReach = Math.cos(t * 6) * 4;
    drawBranch([-18, -72 + bob, -40, -96 + lReach], [-48, -104 + lReach], [-35, -106 + lReach]);
    drawBranch([18, -72 + bob, 40, -96 + rReach], [48, -104 + rReach], [35, -106 + rReach]);
  } else {
    drawBranch([-18, -70 + bob, -36, -55 + bob], [-43, -51 + bob], [-38, -46 + bob]);
    if (wave) {
      const wx = 40 + Math.sin(t * 9) * 9;
      drawBranch([18, -72 + bob, wx, -112 + bob], [wx + 7, -120 + bob], [wx - 4, -121 + bob]);
    } else {
      drawBranch([18, -70 + bob, 36, -55 + bob], [43, -51 + bob], [38, -46 + bob]);
    }
  }

  // 4. Knitted Crimson Scarf with Stripes & Swaying Fringed Tail
  const scarfSway = Math.sin(t * 3.2) * 2.5 + (wave ? Math.sin(t * 9) * 1.5 : 0);
  // Hanging scarf tail behind/front
  poly(
    c,
    [
      [4, -86 + bob],
      [13, -86 + bob],
      [15 + scarfSway, -58 + bob],
      [5 + scarfSway, -58 + bob],
    ],
    "#a81330"
  );
  // Gold knit stripes & fringe on scarf tail
  line(c, [5 + scarfSway * 0.7, -66 + bob, 14 + scarfSway * 0.7, -66 + bob], "#f5c85b", 2.2);
  [6, 9, 12].forEach((fx) => {
    line(c, [fx + scarfSway, -58 + bob, fx + scarfSway * 1.15, -52 + bob], "#f5c85b", 1.5);
  });
  // Neck wrap with ribbed knit texture
  rr(c, -19.5, -90 + bob, 39, 9.5, 4.5, grad(c, -90 + bob, -80 + bob, "#d91e43", "#94102a"));
  [-12, -4, 4, 12].forEach((kx) => {
    line(c, [kx, -89 + bob, kx - 1, -81.5 + bob], "rgba(110, 10, 30, 0.35)", 1.3);
  });

  // 5. Faceted Coal Buttons with Specular Glint
  [-72, -59, -46].forEach((y, idx) => {
    const bx = -3 + idx * 0.8;
    ell(c, bx, y + bob * 0.65, 3.3, 3.1, "#1e120d");
    ell(c, bx - 1, y - 1 + bob * 0.65, 1.1, 0.9, "rgba(255, 255, 255, 0.45)");
  });

  // 6. Expressive Coal Eyes, Rosy Cheeks, Pebble Smile & Ridged Carrot Nose
  [-6, 6].forEach((x) => {
    ell(c, x, -105 + bob, 2.7, 3.2, "#1c0e08");
    ell(c, x - 0.8, -106 + bob, 0.9, 1.1, "#ffffff"); // Catchlight
    ell(c, x * 1.95, -97 + bob, 4.3, 2.6, "rgba(255, 110, 125, 0.48)");
  });
  // Tiny coal-pebble smile
  [-5, -2, 1, 4].forEach((mx, i) => {
    ell(c, mx, -92.5 + Math.abs(i - 1.5) * -0.7 + bob, 1.2, 1.1, "#2b160d");
  });
  // Textured carrot nose with ridge lines
  poly(
    c,
    [
      [0, -101.5 + bob],
      [21, -97 + bob],
      [0, -94.5 + bob],
    ],
    grad(c, -102 + bob, -94 + bob, "#ff9d3b", "#d96514")
  );
  [5, 10, 15].forEach((cx) => {
    line(c, [cx, -100.2 + cx * 0.14 + bob, cx - 0.5, -96.2 - cx * 0.06 + bob], "rgba(155, 55, 5, 0.45)", 1);
  });

  // 7. Velvet Top Hat with Gold Buckle, Holly Sprig & Snow Dusting
  const hy = bob;
  rr(c, -21, -119 + hy, 42, 6.5, 3, "#1b1d33");
  rr(c, -12.5, -139 + hy, 25, 22, 3.5, grad(c, -139 + hy, -117 + hy, "#2d3052", "#17192b"));
  // Crimson ribbon & tiny gold buckle
  rr(c, -12.5, -124.5 + hy, 25, 5, 1, "#c3193a");
  rr(c, -4, -125.2 + hy, 7, 6.4, 1.5, "#f5c85b");
  rr(c, -2.2, -123.6 + hy, 3.4, 3.2, 0.8, "#c3193a");
  // Holly leaves & berries on hat brim
  ell(c, -13, -120.5 + hy, 4.5, 2.2, "#1f6a45");
  ell(c, -9, -121.5 + hy, 4, 2, "#2e8b57");
  ell(c, -11, -119.5 + hy, 1.8, 1.8, "#e62246");
  ell(c, -8.5, -119.2 + hy, 1.6, 1.6, "#ff4d6d");
  // Soft snow cap on crown
  ell(c, 1, -139 + hy, 11.5, 3.2, "#f4f9ff");

  // 8. Juggling Snowballs with Motion Trails & Sparkle Glints
  if (juggle) {
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.09;
      const aPrev = a - 0.35;
      const sx = Math.cos(a) * 40;
      const sy = -130 + Math.sin(a) * 26;
      // Subtle motion arc ghost
      ell(c, Math.cos(aPrev) * 40, -130 + Math.sin(aPrev) * 26, 6.5, 6.5, "rgba(220, 238, 255, 0.28)");
      // Shaded snowball
      ell(c, sx, sy, 8.2, 8.2, grad(c, sy - 8, sy + 8, "#ffffff", "#c8ddf5"));
      ell(c, sx - 2.5, sy - 2.5, 2.8, 2.4, "#ffffff");
    }
  }

  c.restore();
}

export function drawVillager(c, t, v) {
  const walk = Math.abs(v.x - v.tx) > 2;
  const bob = walk ? Math.abs(Math.sin(t * 10)) * 7 : Math.sin(t * 2 + v.id) * 1.8;
  const breathe = Math.sin(t * 2.4 + v.id) * 1.2;

  const coatPalette = [
    ["#2f7a63", "#194739", "#4ca388"],
    ["#3b64a8", "#203966", "#5e89cf"],
    ["#b9772f", "#754614", "#db9950"],
    ["#7d4486", "#4b2352", "#a262ad"],
  ];
  const knitPalette = [
    ["#e9b949", "#ad811f", "#fae096"],
    ["#d9435a", "#941f31", "#f2798b"],
    ["#49a9bd", "#286e7d", "#7fd0e0"],
    ["#8bb45a", "#587a30", "#b2d982"],
  ];
  const skinPalette = [
    { base: "#f5c6a5", shade: "#d49672", deep: "#b57452", lip: "#b5525a", hair: "#4a2b18", hairHi: "#6e4328" },
    { base: "#d69870", shade: "#ad6e48", deep: "#8c5230", lip: "#943e45", hair: "#2b1810", hairHi: "#4a2c1f" },
    { base: "#a16643", shade: "#754327", deep: "#593019", lip: "#732d35", hair: "#1c110c", hairHi: "#36231a" },
  ];

  const [coat, coatDark, coatLight] = v.santa
    ? ["#cf1734", "#85091d", "#ed425e"]
    : coatPalette[v.id % 4];
  const [knit, knitDark, knitLight] = v.santa
    ? ["#cf1734", "#85091d", "#f05b73"]
    : knitPalette[(v.id + 1) % 4];

  // Layered ground contact shadow & active selection ring
  ell(c, v.x, 681, 60, 12, "rgba(16, 20, 48, .28)");
  ell(c, v.x, 681, 36, 7, "rgba(16, 20, 48, .24)");
  if (v.active && !v.leaving) {
    glow(c, v.x, 680, 108, "rgba(255, 200, 60, .75)");
    c.strokeStyle = "#ffd257";
    c.lineWidth = 4.5;
    c.beginPath();
    c.ellipse(v.x, 680, 68 + Math.sin(t * 5) * 4, 16, 0, 0, Math.PI * 2);
    c.stroke();
  }

  if (v.critter) {
    drawCritter(c, v, bob);
  } else {
    (v.carolers ? [-32, 32] : [0]).forEach((dx, idx) => {
      const localId = v.id + idx;
      const skin = skinPalette[localId % 3];
      const blink = (t + localId * 1.3) % 4.2 < 0.13;
      const gazeX = -2.5;

      c.save();
      c.translate(v.x + dx, 610 - bob);
      if (v.carolers) {
        c.translate(0, 70);
        c.scale(0.76, 0.76);
        c.translate(0, -70);
      }

      // 1. Articulated legs & stitched leather winter boots
      [-1, 1].forEach((k) => {
        const stride = walk ? Math.sin(t * 10 + (k > 0 ? 0 : Math.PI)) : 0;
        const stepX = stride * 11;
        const liftY = walk ? Math.max(0, -stride) * 4.5 : 0;
        const footX = k * 17 + stepX;
        const footY = 66 - liftY;

        // Trouser leg with knee articulation & highlight
        line(c, [k * 16, 26, k * 17 + stepX * 0.5, 45 - liftY * 0.5, footX, footY - 8], "#23273b", 17.5);
        line(c, [k * 14, 28, footX - 2, footY - 10], "rgba(255, 255, 255, .09)", 3.5);

        // Leather boot upper, stitched welt, treaded sole & shearling cuff
        rr(c, footX - 15, footY - 9, 24, 14, 6, grad(c, footY - 9, footY + 5, "#5c3320", "#33190e"), "#241109");
        ell(c, footX - 6, footY - 4, 6, 2.5, "rgba(255, 220, 190, .16)");
        rr(c, footX - 17, footY + 2, 27, 5, 2.5, "#1a110f");
        line(c, [footX - 15, footY + 2, footX + 8, footY + 2], "#8f6239", 1.2); // welt stitch
        rr(c, footX - 11, footY - 13, 18, 6, 3, "#ebe0ce", "#b5a38b");
        [-6, -3].forEach((ly) => line(c, [footX - 8, footY + ly, footX - 2, footY + ly], "#d9b98c", 1.5));
      });

      // 2. Sweater hem peeking under coat
      rr(c, -36, 28, 72, 14, 5, knitDark);

      // 3. Tailored winter coat body with shading, lapels & stitched placket
      poly(
        c,
        [
          [-32, -64 + breathe * 0.4],
          [32, -64 + breathe * 0.4],
          [52, 38],
          [-52, 38],
        ],
        grad(c, -64, 38, coatLight, coatDark)
      );
      // Rim light along left shoulder/side & hem shadow
      line(c, [-31, -62, -50, 36], "rgba(255, 248, 230, .22)", 2.2);
      line(c, [-50, 37, 50, 37], "rgba(12, 10, 20, .35)", 2.5);

      // Center overlap placket & subtle stitching
      poly(c, [[-6, -62], [12, -62], [14, 38], [-6, 38]], coat);
      line(c, [11, -58, 13, 36], "rgba(15, 12, 22, .32)", 1.8);
      line(c, [8, -58, 10, 36], "rgba(255, 245, 225, .2)", 1.1);

      // Coat collar lapels
      poly(c, [[-22, -64], [-4, -64], [-8, -42]], coatDark);
      poly(c, [[22, -64], [4, -64], [8, -42]], coatDark);

      // Side pocket flaps & natural fabric fold shadows
      [-1, 1].forEach((k) => {
        rr(c, k * 24 - 10, 4, 20, 6, 2.5, coatDark);
        line(c, [k * 24 - 8, 5, k * 24 + 8, 5], "rgba(255, 255, 255, .12)", 1);
        line(c, [k * 27, -18, k * 36, 35], "rgba(15, 12, 22, .18)", 2.8);
      });

      // Wooden/brass toggle buttons with cord loops
      [-34, -12, 10].forEach((by) => {
        line(c, [-2, by, 6, by], "#3b2314", 2);
        ell(c, 3, by, 4.5, 4.2, "#f5cf76");
        ell(c, 1.8, by - 1.2, 1.5, 1.4, "#fff8dc");
      });

      // 4. Articulated arms, elbow creases, knitted cuffs & mittens
      [-1, 1].forEach((k) => {
        const armSwing = walk ? Math.sin(t * 10 + (k > 0 ? Math.PI : 0)) * 7 : Math.sin(t * 2.2 + k) * 1.5;
        const elbowX = k * 46 + armSwing * 0.4;
        const elbowY = -26 + breathe * 0.5;
        const handX = k * 42 + armSwing;
        const handY = 6 + breathe * 0.5;

        line(c, [k * 30, -52, elbowX, elbowY, handX, handY], coat, 18.5);
        line(c, [k * 28, -50, elbowX - k * 3, elbowY], coatLight, 4.5);
        // Subtle elbow fold line
        line(c, [elbowX - k * 4, elbowY - 2, elbowX + k * 3, elbowY + 2], coatDark, 2);
        // Knitted sleeve cuff
        rr(c, handX - 10, handY - 9, 20, 8, 4, knitDark);
        line(c, [handX - 8, handY - 5, handX + 8, handY - 5], knitLight, 1.2);
        // Mitten & thumb
        ell(c, handX, handY + 6, 10.5, 12, knit);
        ell(c, handX - k * 2, handY + 3, 4, 6, knitLight);
        ell(c, handX - k * 7, handY + 2, 4.5, 5.5, knitDark);
      });

      // 5. Neck with chin cast shadow
      rr(c, -10.5, -75, 21, 17, 6, skin.shade);
      ell(c, 0, -72, 11, 5, skin.deep);

      // 6. Ears & natural sculpted head/jawline
      [-35, 35].forEach((ex) => {
        ell(c, ex, -100, 6.2, 9.2, skin.base);
        ell(c, ex - Math.sign(ex) * 1.5, -100, 2.8, 5.2, skin.shade);
      });
      // Cranium + tapered cheek/chin contour
      ell(c, 0, -105, 36.5, 34, skin.base);
      poly(
        c,
        [
          [-34, -100],
          [34, -100],
          [26, -78],
          [8, -68],
          [-8, -68],
          [-26, -78],
        ],
        skin.base
      );
      // Soft ambient shadow under beanie cuff
      rr(c, -35, -112, 70, 6, 3, "rgba(70, 35, 20, .14)");

      // Sideburns / hair locks peeking from under the beanie
      if (!v.santa) {
        [-1, 1].forEach((k) => {
          poly(
            c,
            [
              [k * 34, -112],
              [k * 39, -92],
              [k * 32, -86],
              [k * 29, -106],
            ],
            skin.hair
          );
          line(c, [k * 34, -108, k * 35, -93], skin.hairHi, 1.6);
        });
      }

      // 7. Expressive eyes, eyelid folds, nose & rosy winter cheeks
      [-1, 1].forEach((k) => {
        const ex = k * 13.5 + gazeX;
        const ey = -101.5;

        // Eyebrows
        const browLift = v.served && v.leaving ? -3 : v.mood < 0.3 ? 2 : 0;
        line(
          c,
          [ex - 6.5, ey - 10.5 + browLift, ex, ey - 13.5 + browLift, ex + 6.5, ey - 10.5 + browLift],
          skin.hair,
          2.5
        );

        if (blink) {
          line(c, [ex - 6, ey, ex, ey + 2.5, ex + 6, ey], "#3b1f14", 2.5);
        } else {
          // Subtle upper eyelid crease
          line(c, [ex - 5.5, ey - 7.5, ex, ey - 9.5, ex + 5.5, ey - 7.5], skin.shade, 1.3);
          // Sclera, warm iris gradient, pupil & dual catchlights
          ell(c, ex, ey, 6.2, 6.8, "#fffdf9");
          ell(c, ex - 0.7, ey + 0.5, 4.2, 5, "#4d2917");
          ell(c, ex - 0.7, ey + 1.4, 3, 2.8, "#754227"); // lower iris warmth
          ell(c, ex - 0.7, ey + 0.5, 2.1, 2.6, "#140803");
          ell(c, ex - 2.2, ey - 2.1, 2, 2, "#ffffff");
          ell(c, ex + 1.4, ey + 1.9, 0.9, 0.9, "rgba(255, 255, 255, .85)");
          // Upper lash line
          line(c, [ex - 6.2, ey - 2, ex, ey - 6.2, ex + 6.2, ey - 2], "#261108", 2.1);
        }

        // Soft winter blush
        ell(c, k * 22 + gazeX * 0.6, -89.5, 8.2, 4.8, "rgba(232, 88, 102, .38)");
      });

      // Sculpted nose bridge, tip & soft nostril shadow
      line(c, [gazeX + 1, -101, gazeX - 0.5, -94], skin.shade, 1.5);
      ell(c, gazeX, -92.5, 4, 3, v.santa ? "#de5463" : skin.shade);
      ell(c, gazeX - 1, -93.8, 1.7, 1.1, "rgba(255, 244, 232, .65)");
      ell(c, gazeX + 2.2, -91.2, 1.5, 1, skin.deep);

      // Mouth expression with subtle lower lip shadow
      if (v.served && v.leaving) {
        c.beginPath();
        c.arc(gazeX, -83.5, 10, 0.1, Math.PI - 0.1);
        c.fillStyle = "#8a2234";
        c.fill();
        ell(c, gazeX, -78.5, 4.8, 2.6, "#e87684");
      } else if (v.mood < 0.3) {
        line(c, [gazeX - 7.5, -80.5, gazeX, -84.5, gazeX + 7.5, -80.5], skin.lip, 2.6);
      } else {
        line(c, [gazeX - 8.5, -83.5, gazeX, -78, gazeX + 8.5, -83.5], skin.lip, 2.6);
        line(c, [gazeX - 3.5, -75.2, gazeX + 3.5, -75.2], skin.shade, 1.4); // lower lip shadow
      }

      // 8. Headwear: Knit Beanie / Santa Hat / Postal Cap
      if (v.post) {
        poly(c, [[-38, -124], [38, -124], [44, -142], [-44, -142]], "#2c5e4f");
        rr(c, -40, -126, 80, 9, 4, "#1b3b31");
        poly(c, [[-34, -118], [34, -118], [26, -111], [-26, -111]], "#14241f");
        line(c, [-26, -116, 12, -116], "rgba(255, 255, 255, .25)", 1.5); // visor sheen
        ell(c, 0, -133, 6, 5, "#f5cf76");
      } else {
        c.beginPath();
        c.arc(0, -116, 40, Math.PI, 0);
        c.fillStyle = knit;
        c.fill();
        for (let a = -0.8; a <= 0.8; a += 0.32) {
          line(c, [Math.sin(a) * 14, -152, Math.sin(a) * 37, -122], knitDark, 2);
        }
        rr(c, -42, -123, 84, 15, 7, "#fff3df", "#d9c9b0");

for (let x = -32; x <= 32; x += 11) {
line(c, [x, -120, x, -111], "rgba(160, 115, 80, .35)", 2);
}
ell(c, 0, -161, 13, 13, "#fff6e8");
ell(c, -3.5, -164.5, 5, 5, "#ffffff");
}
// 9. Santa's layered beard & mustache
if (v.santa) {
[
[-24, -76, 15],
[24, -76, 15],
[-14, -64, 18],
[14, -64, 18],
[0, -56, 21],
].forEach(([bx, by, br]) => ell(c, bx, by, br, br * 0.95, "#fbf9f5"));
[-1, 1].forEach((k) => {
line(c, [k * 2, -86, k * 12, -91, k * 21, -84], "#ffffff", 7.5);
});
}
// 10. Cozy wrapped knit scarf with cast shadow & fringed tail
rr(c, -35, -69, 70, 16, 8, "rgba(15, 12, 22, .22)"); // shadow on coat
rr(c, -35, -72, 70, 17, 8.5, knit, knitDark);
line(c, [-26, -64, 26, -64], "rgba(255, 245, 220, .35)", 2.5);
rr(c, 9, -60, 20, 56, 6, knit, knitDark);
[-38, -22].forEach((sy) => line(c, [11, sy, 27, sy], "#fff3df", 4.5));
for (let fx = 11; fx <= 27; fx += 4) {
line(c, [fx, -4, fx + Math.sin(t * 3 + fx) * 1.5, 4], "#fff3df", 2);
}
// 11. Special accessories (Mailbag, Cold Muffler, Gold Rush Scarf, Carolers' Songbook)
if (v.post) {
line(c, [-28, -58, 30, -8], "#5c3318", 6);
rr(c, 16, -15, 36, 28, 6, "#9a6238", "#4b2413");
rr(c, 16, -15, 36, 11, 5, "#7d4b27", "#4b2413");
ell(c, 34, -4, 3.5, 3.5, "#f5cf76");
rr(c, 22, -23, 22, 13, 2, "#fff5dc", "#c3193a");
ell(c, 33, -17, 2.5, 2.5, "#c3193a");
}
if (v.cold) {
rr(c, -36, -85, 72, 20, 9, knit, knitDark);
}
if (v.gold) {
const g = c.createLinearGradient(-45 + Math.sin(t * 3) * 30, -70, 45, -30);
g.addColorStop(0, "#c98a12");
g.addColorStop(0.5, "#fff6b0");
g.addColorStop(1, "#e0a526");
rr(c, -36, -72, 72, 18, 9, g);
rr(c, 9, -60, 20, 56, 6, g);
drawStars(c, t, 0, -55, 55);
}
if (v.carolers) {
poly(c, [[-29, -34], [0, -31], [0, 5], [-29, 2]], "#6e3b20");
poly(c, [[29, -34], [0, -31], [0, 5], [29, 2]], "#572d17");
poly(c, [[-27, -36], [0, -33], [0, 3], [-27, 0]], "#fff9eb");
poly(c, [[27, -36], [0, -33], [0, 3], [27, 0]], "#efe2c8");
line(c, [0, -33, 0, 3], "#8a5030", 2.2);
[-23, -15, -7].forEach((y) => {
line(c, [-21, y, -5, y + 1], "#8a7a6a", 1.5);
line(c, [5, y + 1, 21, y], "#8a7a6a", 1.5);
});
c.fillStyle = "#3a2430";
c.font = "20px serif";
c.textAlign = "center";
c.fillText("♫", Math.sin(t * 4 + dx) * 6, -42);
}
c.restore();
});
}
// Rising hearts after being served
if (v.served && v.leaving) {
for (let i = 0; i < 3; i++) {
const k = (t * 0.7 + i / 3) % 1;
c.globalAlpha = 1 - k;
c.fillStyle = "#ff5c80";
c.font = "26px serif";
c.textAlign = "center";
c.fillText("♥", v.x + Math.sin(k * 6 + i) * 25, 440 - k * 80);
c.globalAlpha = 1;
}
}
// Order speech bubble & patience bar
if (!walk && !v.leaving) {
const bx = v.x;
const by = Math.max(322, 370 + Math.sin(t * 3 + v.id) * 4 - (v.id % 2) * 12);
const half = v.santa ? 70 : 54;
// Soft bubble shadow & main pill
rr(c, bx - half, by - 58, half * 2, 104, 22, "rgba(22, 26, 52, .16)");
rr(
c,
bx - half,
by - 62,
half * 2,
104,
22,
"rgba(255, 250, 240, .97)",
v.santa || v.active ? "#f5b82e" : "#c9d3ea"
);
const tip = v.critter ? 535 : 610 - bob - (v.active ? 178 : by > 365 ? 182 : 196);
flatPoly(
c,
[
[bx - 13, by + 40],
[bx + 13, by + 40],
[bx, Math.max(by + 54, tip)],
],
v.active ? "#f5b82e" : "#fffaf0"
);
if (v.next) {
drawFood(c, v.kind, 3, bx - 34, by + 14, 0.6);
drawFood(c, v.next, 3, bx + 34, by + 14, 0.6);
} else {
drawFood(c, v.kind, 3, bx - 3, by + 18, 0.78);
}
// Patience bar with highlight
rr(c, bx - 36, by + 28, 72, 7, 3.5, "#dfe3ee");
const barCol = v.mood > 0.5 ? "#35b56a" : v.mood > 0.25 ? "#f0a52c" : "#e0485c";
rr(c, bx - 36, by + 28, Math.max(6, 72 * v.mood), 7, 3.5, barCol);
line(c, [bx - 34, by + 29.8, bx - 36 + Math.max(6, 72 * v.mood) - 2, by + 29.8], "rgba(255, 255, 255, .45)", 1.5);
}
}
export function drawReach(c, t, G) {
if (G.hold > 0 || !(G.reach > 0 || G.cook > 0)) return;
const outfit = OUTFITS[G.outfit] || OUTFITS.santa;
const sleeve = outfit[2];
const trim = outfit[3];
const houseboat = G.activeWorld === "houseboat";
[-1, 1].forEach((k) => {
const waveX = Math.sin(t * 12 + k) * 7;
const waveY = Math.cos(t * 12 + k) * 6;
const scale = houseboat ? 1.2 : 1;
const baseX = houseboat ? 250 : 380;
const baseY = houseboat ? 390 : 378;
const shoulderX = baseX + k * 36 * scale;
const shoulderY = baseY + 58 * scale;
const elbowX = baseX + k * 96 * scale;
const elbowY = baseY + (64 + waveY * 0.4) * scale;
const hx = baseX + k * (66 + waveX) * scale;
const hy = baseY + (94 + waveY) * scale;
// Upper arm & forearm with natural taper
line(c, [shoulderX, shoulderY, elbowX, elbowY], sleeve, 24 * scale);
line(c, [elbowX, elbowY, hx, hy], sleeve, 20 * scale);
line(c, [shoulderX, shoulderY - 3 * scale, elbowX, elbowY - 3 * scale], "rgba(255, 255, 255, .14)", 5 * scale);
// Plush winter wrist cuff
ell(c, hx + k * 4 * scale, hy - 5 * scale, 14 * scale, 11 * scale, trim);
ell(c, hx + k * 4 * scale, hy - 7 * scale, 10 * scale, 5 * scale, "rgba(255, 255, 255, .4)");
// Articulated hand & thumb reaching toward the counter
ell(c, hx - k * 5 * scale, hy + 5 * scale, 10 * scale, 9.5 * scale, "#ffd3b5");
ell(c, hx - k * 12 * scale, hy + 1 * scale, 4.5 * scale, 4 * scale, "#f2b894"); // thumb
ell(c, hx - k * 6 * scale, hy + 11 * scale, 7 * scale, 3.5 * scale, "#ebb08c"); // curled fingers
});
}
