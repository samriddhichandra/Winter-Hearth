import { ell, rr, poly, line, glow, grad, snowCap, bow, drawFood } from "./canvasPrimitives.js";
import { OUTFITS, KX, PERCH } from "./constants.js";
import { drawStars, catPos, eyes } from "./renderWorld.js";

export function drawCritter(c, v, bob) {
  const fox = v.id % 2, fur = fox ? "#e07a32" : "#e9e2dc";
  c.save(); c.translate(v.x, 680 - bob);
  [-14, 14].forEach((x) => ell(c, x, -4, 13, 8, "#4a2a1d"));
  if (fox) { line(c, [20, -30, 70, -20, 52, -68], fur, 20); ell(c, 52, -68, 10, 10, "#fff"); }
  ell(c, 0, -34, 29, 32, "#3b64a8");
  [-1, 1].forEach((k) => { if (fox) poly(c, [[k * 34, -90], [k * 30, -132], [k * 6, -108]], fur); else { ell(c, k * 15, -125, 9, 30, fur, k * 0.2); ell(c, k * 15, -125, 4, 21, "#f3a9b4", k * 0.2); } });
  ell(c, 0, -85, 35, 30, fur); ell(c, 0, -74, 19, 15, "#fff6ec");
  [-14, 14].forEach((x) => { ell(c, x, -90, 4, 6, "#25120a"); ell(c, x * 1.6, -78, 7, 4, "rgba(255,100,110,.45)"); });
  ell(c, 0, -78, 4, 3, "#7a2e36");
  rr(c, -30, -62, 60, 15, 7, "#c3193a"); rr(c, 8, -54, 14, 30, 5, "#c3193a");
  c.restore();
}

// Each cloud is painted once into a sprite, then only moved, so drifting stays cheap.
let cloudSprite;

export function drawChaiWallah(c, t, G) {
  const pour = G.pull > 0, happy = pour || G.combo >= 3, lean = G.lean > 0, blink = t % 3.8 < 0.14, skin = "#d59467";
  c.save(); if (G.gold > 0) { c.shadowColor = "#ffd257"; c.shadowBlur = 16; } c.translate(-25 + Math.sin(t * 2) * 2, 455 + Math.sin(t * 2) * 1.5 + (lean ? 7 : 0)); if (lean) c.scale(1.07, 1.05);
  poly(c, [[-48, -72], [48, -72], [58, 10], [-58, 10]], "#f0dcae");
  [-1, 1].forEach((k) => poly(c, [[k * 8, -70], [k * 46, -66], [k * 52, 10], [k * 6, 10]], "#2c5e4f"));
  for (let y = -55; y < 0; y += 16) line(c, [-40, y, 40, y + 12], "rgba(255,255,255,.14)", 2);
  [-48, -32, -16].forEach((y) => ell(c, 0, y, 3, 3, "#e6b654"));
  [-1, 1].forEach((k) => { line(c, [k * 16, -78, k * 50, -58, k * 34, -8], "#8c2d19", 22); for (let i = -2; i < 3; i++) line(c, [k * 34 + i * 4, 0, k * 34 + i * 5, 13], "#e8a86a", 2); line(c, [k * 25, -70, k * 41, -30], "#e8a86a", 3); });
  const hy = -108 + (happy ? Math.abs(Math.sin(t * 8)) * -2 : 0);
  [-37, 37].forEach((x) => ell(c, x, hy + 3, 8, 11, skin)); ell(c, 0, hy, 37, 38, skin);
  [-1, 1].forEach((k) => {
    const x = k * 14;
    if (happy || blink) line(c, [x - 7, hy - 2, x, hy - (happy ? 11 : -2), x + 7, hy - 2], "#2b160c", 3.5);
    else { ell(c, x, hy - 4, 6, 7, "#fff"); ell(c, x, hy - 3, 4, 5.5, "#3a2012"); ell(c, x - 1.5, hy - 6, 2, 2, "#fff"); }
    line(c, [x - 9, hy - (lean ? 20 : 15), x, hy - (lean ? 26 : 19), x + 9, hy - (lean ? 20 : 15)], "#8d8580", 4);
    ell(c, k * 24, hy + 9, 9, 6, "rgba(224,122,108,.7)");
  });
  ell(c, 0, hy + 7, 7, 9, "#c47f55");
  const b = happy ? Math.sin(t * 16) * 2 : 0;
  ell(c, 0, hy + 25, 9, happy ? 6 : 3, "#7a2a2e");
  [-1, 1].forEach((k) => { line(c, [k * 2, hy + 17 + b, k * 16, hy + 29 + b, k * 30, hy + 14 + b], "#b9b2ac", 10); line(c, [k * 5, hy + 18 + b, k * 17, hy + 25 + b, k * 27, hy + 16 + b], "#6f6863", 2.5); });
  c.beginPath(); c.arc(0, hy - 20, 38, Math.PI, 0); c.fillStyle = "#7d7468"; c.fill();
  rr(c, -40, hy - 28, 80, 14, 6, "#2f5d46");
  for (let i = 0; i < 8; i++) { const x = -35 + i * 10; poly(c, [[x, hy - 21], [x + 4, hy - 26], [x + 8, hy - 21], [x + 4, hy - 16]], ["#c3193a", "#ffc524", "#fff1d0"][i % 3]); }
  const meter = G.meter > 0, pan = meter ? [-70, -188] : pour ? [-58, -150 + Math.sin(t * 5) * 7] : [-55, -18], cup = meter ? [56, -8] : [48, -16];
  [[-1, pan], [1, cup]].forEach(([k, h]) => { line(c, [k * 36, -60, k * 74, -36, h[0], h[1]], "#f0dcae", 17); ell(c, h[0], h[1], 10, 10, skin); });
  c.save(); c.translate(pan[0], pan[1]); c.rotate(pour ? 0.6 : 0); rr(c, -16, -20, 34, 22, 5, meter ? "#e8b84a" : "#cfd9e2", "#73808f"); line(c, [-16, -12, -34, -16], "#73808f", 6); c.restore();
  poly(c, [[cup[0] - 11, -32], [cup[0] + 11, -32], [cup[0] + 7, -12], [cup[0] - 7, -12]], "#b85a35"); ell(c, cup[0], -32, 11, 3, "#c98a4b");
  if (pour) [["#e8a33c", 8], ["#ffe6a8", 2.5]].forEach(([col, w]) => line(c, [pan[0] + 18, pan[1] - 4, 36, pan[1] - 45, cup[0], -33], col, w));
  if (meter) { line(c, [pan[0] + 18, pan[1] - 4, 70, pan[1] - 40, cup[0], -33], "#ffc43d", 12); line(c, [pan[0] + 18, pan[1] - 4, 70, pan[1] - 40, cup[0], -33], "#fff0bd", 4); rr(c, cup[0] - 13, -36, 26, 28, 5, "#e8b84a", "#8a5a18"); }
  c.restore();
}

export function drawMom(c, t, G) {
  const happy = G.clap > 0 || !!G.love, piping = !!G.jal, skin = "#e5a67e", sway = Math.sin(t * 1.7) * 2;
  // Keep Mom grounded in the alcove opening: her feet now meet the bakery sill.
  c.save(); if (G.gold > 0) { c.shadowColor = "#ffd257"; c.shadowBlur = 16; } c.translate(95 + sway, 478); c.scale(0.9, 0.9); if (piping) { c.translate(-9, 6); c.rotate(-0.09); }
  poly(c, [[-42, -68], [42, -68], [50, 20], [-50, 20]], "#1f6a55");
  [-1, 1].forEach((k) => { poly(c, [[k * 4, -66], [k * 36, -70], [k * (54 + sway), 14], [k * 20, 16]], "#a81f3d"); line(c, [k * 36, -70, k * (54 + sway), 14], "#f2c14e", 5); line(c, [k * 6, -62, k * 22, 14], "#f2c14e", 2.5); });
  glow(c, -30, -55, 40, "rgba(255,200,110,.45)");
  const hy = -100; ell(c, 24, hy - 24, 17, 16, "#2a1712"); ell(c, 0, hy - 5, 36, 37, "#2a1712"); ell(c, 0, hy + 3, 30, 31, skin);
  poly(c, [[-30, hy - 4], [-24, hy - 26], [0, hy - 31], [-6, hy - 20]], "#2a1712"); poly(c, [[30, hy - 4], [24, hy - 26], [0, hy - 31], [6, hy - 20]], "#2a1712");
  for (let i = 0; i < 8; i++) ell(c, 33 + Math.cos(i * 0.785) * 6, hy - 27 + Math.sin(i * 0.785) * 6, 4.5, 4.5, i % 2 ? "#ff9f1c" : "#ffc524");
  eyes(c, hy + 1, 12, 6, t % 3.6 < 0.14, happy);
  ell(c, 0, hy - 14, 3, 3, "#8e1b33"); line(c, [-9, hy + 18, 0, hy + (piping || happy ? 29 : 25), 9, hy + 18], "#a8323f", 3.5);
  [-31, 31].forEach((x) => { ell(c, x, hy + 10, 2.5, 2.5, "#ffd257"); poly(c, [[x - 5, hy + 20], [x, hy + 13], [x + 5, hy + 20]], "#f2c14e"); if (Math.sin(t * 2.3 + x) > 0.9) ell(c, x + 2, hy + 16, 2, 2, "#fff"); });
  const clap = G.clap > 0 ? Math.abs(Math.sin(t * 13)) * 16 : 0, a = t * 3.5;
  const L = G.clap > 0 ? [-5 - clap, -48] : [-64 + Math.cos(a) * 9, -52 + Math.sin(a) * 4], Rt = G.clap > 0 ? [5 + clap, -48] : [38, -8];
  [[-1, L], [1, Rt]].forEach(([k, h]) => { line(c, [k * 34, -55, k * 55, -22, h[0], h[1]], "#1f6a55", 15); ell(c, h[0], h[1], 8, 8, skin); });
  if (!(G.clap > 0)) { line(c, [L[0], L[1], L[0] - 10, -36], "#b8893a", 5); ell(c, L[0] - 11, -34, 10, 4, "#d9b25a"); }
  c.restore();
}

export function drawLittleBoy(c, t, G) {
  const cheer = G.combo >= 3 || (G.phase === "play" && G.time <= 20), skin = "#efb48c";
  const guest = G.queue.find((q) => !q.leaving && Math.abs(q.x - q.tx) > 2), flip = G.flip > 0 ? 1 - G.flip / 1.5 : 0;
  c.save(); if (G.gold > 0) { c.shadowColor = "#ffd257"; c.shadowBlur = 16; } c.translate(-395, 662 - Math.abs(Math.sin(t * 3.5)) * 8 - Math.sin(flip * Math.PI) * 80);
  if (flip) { c.translate(0, -48); c.rotate(-flip * 6.283); c.translate(0, 48); }
  [-12, 12].forEach((x) => { line(c, [x, -24, x, -6], "#2d3048", 13); ell(c, x, -3, 11, 7, "#4a2a1d"); });
  rr(c, -27, -66, 54, 46, 16, "#e8a838"); rr(c, -27, -44, 54, 12, 2, "#2c7a7b"); line(c, [0, -62, 0, -24], "#b97d1e", 2); [-54, -38, -27].forEach((y) => rr(c, -5, y, 10, 4, 2, "#6a3f22"));
  const hands = cheer ? [[-42, -108 + Math.sin(t * 11) * 9], [42, -108 - Math.sin(t * 11) * 9]] : G.pat > 0 ? [[-32, -30], [46, -34 + Math.abs(Math.sin(t * 14)) * 12]] : guest || G.toss > 0 ? [[-32, -30], [50, G.toss > 0 ? -115 : -62]] : [[-34, -30], [34, -30]];
  hands.forEach(([x, y], i) => { const k = i ? 1 : -1; line(c, [k * 22, -56, x, y], "#e8a838", 13); ell(c, x, y, 11, 10, "#d3243c"); ell(c, x - k * 7, y - 6, 4.5, 4.5, "#d3243c"); });
  ell(c, 0, -90, 31, 29, skin);
  [-26, -17, 18, 27].forEach((x, i) => ell(c, x, -100 + (i % 2) * 7, 7, 7, "#3a2016"));
  eyes(c, -90, 11, 7, t % 4.1 < 0.12, flip > 0);
  ell(c, 0, -80, 4.5, 3.5, "#e8857a"); c.beginPath(); c.arc(0, -74, 10, 0, Math.PI); c.fillStyle = "#7a1f2c"; c.fill(); rr(c, -7, -74, 5, 5, 1, "#fff"); rr(c, 2, -74, 5, 5, 1, "#fff");
  c.beginPath(); c.arc(0, -101, 32, Math.PI, 0); c.fillStyle = "#2c7a7b"; c.fill(); rr(c, -33, -105, 66, 9, 4, "#e8a838");
  [-30, 30].forEach((x) => { rr(c, x - 7, -100, 14, 24, 7, "#2c7a7b"); line(c, [x, -78, x + Math.sin(t * 4) * 3, -64], "#e8a838", 3); });
  ell(c, Math.sin(t * 5) * 2, -135, 10, 10, "#fff3df");
  const f = Math.sin(t * 3) * 7;
  rr(c, -26, -68, 52, 12, 6, "#c3193a"); line(c, [18, -62, 34, -54, 40 + f, -34 + f * 0.4], "#c3193a", 10); [0.4, 0.75].forEach((k) => ell(c, 18 + k * (22 + f), -62 + k * 28, 4, 3, "#fff3df"));
  c.restore();
}

export function drawPanda(c, t, x, y) {
  [-20, 20].forEach((d) => { ell(c, x + d, y - 19, 10, 11, "#b9461f"); ell(c, x + d, y - 19, 5, 6, "#fff1e0"); });
  ell(c, x, y, 27, 23, "#cf5a26"); [-11, 11].forEach((d) => { ell(c, x + d, y + 4, 9, 7, "#fff1e0"); ell(c, x + d * 0.8, y - 3, 3, t % 3 < 0.15 ? 1 : 4, "#25120a"); });
  ell(c, x, y + 8, 4, 3, "#25120a"); rr(c, x - 24, y + 17, 48, 10, 5, "#2c7a7b");
}

export function drawGirl(c, t, G) {
  const [top, low, sleeve, trim] = OUTFITS[G.outfit] || OUTFITS.santa, wave = G.wave > 0;
  const happy = G.happy > 0 || wave, sway = Math.sin(t * 1.8) * 4;
  c.save(); if (G.gold > 0) { c.shadowColor = "#ffd257"; c.shadowBlur = 16; } c.translate(380 + sway, 378 - (happy ? Math.abs(Math.sin(t * 9)) * 12 : 0));
  const hair = "#70391d";
  poly(c, [[-66, -55], [-92, 45], [-70, 110], [70, 110], [92, 45], [66, -55]], hair);
  [-1, 1].forEach((k) => [0, 1, 2].forEach((i) => { line(c, [k * (58 + i * 8), -30, k * (100 + i * 5) + sway, 30 + i * 20, k * (62 + i * 9), 100 - i * 7], i === 1 ? "#94522a" : hair, 19); }));
  poly(c, [[-42, 42], [42, 42], [74, 130], [-74, 130]], grad(c, 40, 130, top, low));
  rr(c, -10, 55, 20, 75, 8, trim);
  const up = G.hold > 0, reach = !up && (G.reach > 0 || G.cook > 0);
  if (!reach) [-1, 1].forEach((k) => { const w = wave && k === 1 && !up, hx = w ? 98 + Math.sin(t * 14) * 16 : k * (up ? 62 : 68), hy = w ? 5 : up ? 30 : 105; line(c, [k * 36, 60, k * 76, 85, hx, hy], sleeve, 27); ell(c, hx, hy, 16, 12, trim); ell(c, hx, hy + (up ? -10 : 10), 11, 11, "#ffd3b5"); });
  snowCap(c, -36, 36, 46, 13, trim);
  ell(c, 0, -15, 62, 59, "#ffd9bd");
  const blink = t % 3.5 < 0.13;
  [-1, 1].forEach((k) => {
    if (blink || (happy && k === 1)) line(c, [k * 36, -12, k * 24, happy ? -26 : -7, k * 12, -12], "#3b1b0e", 4);
    else { ell(c, k * 24, -13, 13, 16, "#fff"); ell(c, k * 23, -11, 10, 13, "#6b3819"); ell(c, k * 23, -10, 6, 8, "#1d0b04"); ell(c, k * 23 - 4, -17, 4, 4, "#fff"); ell(c, k * 23 + 3, -6, 2, 2, "#fff"); line(c, [k * 37, -21, k * 24, -34, k * 11, -25], "#3b1b0e", 3.5); }
    ell(c, k * 39, 9, 12, 7, "rgba(255,105,120,.45)");
  });
  ell(c, 0, 4, 3, 2, "#e8a98e");
  if (happy) { c.beginPath(); c.arc(0, 15, 15, 0, Math.PI); c.fillStyle = "#8e2436"; c.fill(); ell(c, 0, 25, 7, 4, "#ff8a95"); }
  else line(c, [-13, 17, 0, 29, 13, 17], "#a93a46", 4);
  poly(c, [[-64, -20], [-62, -60], [-20, -80], [10, -58], [-30, -42]], hair);
  poly(c, [[64, -20], [62, -60], [20, -80], [0, -58], [36, -42]], hair);
  if (G.outfit === "berry") { ell(c, 8, -68, 72, 30, top, 0.12); line(c, [-55, -60, 0, -46, 62, -54], trim, 7); ell(c, 10, -98, 9, 9, trim); }
  else {
  c.rotate(0.09);
  c.beginPath(); c.moveTo(-60, -60); c.bezierCurveTo(-40, -150, 50, -145, 98, -52 + sway); c.lineTo(58, -60); c.closePath(); c.fillStyle = grad(c, -140, -60, top, low); c.fill();
  snowCap(c, -60, 60, -62, 14, trim);
  ell(c, 99, -46 + sway, 19, 19, trim);
  }
  c.restore();
  if (up) drawFood(c, G.holdKind, 3, 380 + sway, 405, 0.95);
}

export function drawCat(c, t, purr) {
  const at = catPos(t);
  ell(c, 524, 502, 46, 12, "#9d1f55"); line(c, [488, 502, 560, 502], "#f2c14e", 3);
  c.save(); c.translate(at.x + (purr > 0 ? Math.sin(t * 70) * 1.8 : 0), at.y); c.scale(1 + at.stretch * 0.3, 1 - at.stretch * 0.15);
  const b = Math.sin(t * 2) * 1.5;
  ell(c, 6, -6 - b, 32, 19 + b, "#fff3e2"); ell(c, 18, -14 - b, 15, 10, "#e58b36"); ell(c, -1, -18 - b, 11, 7, "#4a3029");
  line(c, [34, -2, 36, 18, -2, 9], "#e58b36", 10);
  [[-30, "#e58b36"], [-8, "#4a3029"]].forEach(([x, f]) => poly(c, [[x, -8], [x < -20 ? x - 1 : x + 1, -30], [x < -20 ? x + 14 : x - 14, -17]], f));
  ell(c, -19, -6, 17, 15, "#fff3e2"); ell(c, -27, -12, 8, 7, "#e58b36");
  [-26, -12].forEach((x) => line(c, [x - 4, -6, x, -3, x + 4, -6], "#3b1b0e", 2));
  ell(c, -19, 0, 3, 2, "#e8788a");
  c.restore();
}

export function drawSnowman(c, t, wave, juggle) {
  c.save(); c.translate(665, 650); c.scale(0.85, 0.85);
  ell(c, 0, 0, 36, 8, "rgba(20,25,60,.3)");
  ell(c, 0, -28, 30, 30, "#f4f8ff"); ell(c, 0, -68, 22, 22, "#f8fbff"); ell(c, 0, -101, 18, 17, "#fff");
  line(c, juggle ? [-18, -72, -40, -96] : [-18, -70, -36, -55], "#6a3f24", 5);
  line(c, juggle ? [18, -72, 40, -96] : wave ? [18, -72, 40 + Math.sin(t * 9) * 9, -112] : [18, -70, 36, -55], "#6a3f24", 5);
  rr(c, -19, -90, 38, 9, 4, "#c3193a"); rr(c, 4, -86, 9, 28, 3, "#c3193a");
  [-6, 6].forEach((x) => ell(c, x, -105, 2.5, 3, "#25120a"));
  poly(c, [[0, -101], [20, -97], [0, -95]], "#ef8a2a");
  rr(c, -20, -119, 40, 6, 2, "#20223a"); rr(c, -12, -138, 24, 22, 3, "#20223a");
  [-72, -60].forEach((y) => ell(c, -4, y, 3, 3, "#25120a"));
  if (juggle) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.09; ell(c, Math.cos(a) * 40, -130 + Math.sin(a) * 26, 8, 8, "#fff"); }
  c.restore();
}

export function drawVillager(c, t, v) {
  const walk = Math.abs(v.x - v.tx) > 2, bob = walk ? Math.abs(Math.sin(t * 10)) * 8 : Math.sin(t * 2 + v.id) * 2;
  const coat = v.santa ? "#cf1734" : ["#2f7a63", "#3b64a8", "#b9772f", "#7d4486"][v.id % 4], knit0 = ["#e9b949", "#d9435a", "#49a9bd", "#8bb45a"][(v.id + 1) % 4], knit = v.santa ? "#cf1734" : knit0;
  ell(c, v.x, 680, 62, 13, "rgba(20,25,60,.3)");
  if (v.active && !v.leaving) { glow(c, v.x, 680, 105, "rgba(255,200,60,.75)"); c.strokeStyle = "#ffd257"; c.lineWidth = 5; c.beginPath(); c.ellipse(v.x, 680, 70 + Math.sin(t * 5) * 4, 17, 0, 0, 7); c.stroke(); }
  if (v.critter) drawCritter(c, v, bob);
  else (v.carolers ? [-31, 31] : [0]).forEach((dx) => {
  c.save(); c.translate(v.x + dx, 610 - bob);
  if (v.carolers) { c.translate(0, 70); c.scale(0.76, 0.76); c.translate(0, -70); }
  [-1, 1].forEach((k) => { const step = walk ? Math.sin(t * 10) * k * 9 : 0; line(c, [k * 18, 25, k * 18 + step, 62], "#2d3048", 20); ell(c, k * 18 + step - 5, 68, 17, 10, "#4a2a1d"); });
  poly(c, [[-36, -65], [36, -65], [52, 40], [-52, 40]], coat);
  [-1, 1].forEach((k) => { line(c, [k * 34, -50, k * 56, -20, k * 48, 8], coat, 22); ell(c, k * 48, 12, 12, 13, knit); });
  [-35, -10, 15].forEach((y) => ell(c, 0, y, 5, 5, "#ffe3a3"));
  ell(c, 0, -102, 43, 42, ["#ffd9bd", "#dca57e", "#a96f4c"][v.id % 3]);
  [-1, 1].forEach((k) => { ell(c, k * 15 - 4, -101, 5, 7, "#25120a"); ell(c, k * 15 - 6, -104, 2, 2, "#fff"); ell(c, k * 26 - 3, -87, 8, 5, "rgba(255,100,110,.45)"); });
  if (v.served && v.leaving) { c.beginPath(); c.arc(-3, -87, 13, 0, Math.PI); c.fillStyle = "#8e2436"; c.fill(); }
  else line(c, [-12, -84, -3, v.mood < 0.3 ? -88 : -76, 6, -84], "#8e3440", 3);
  c.beginPath(); c.arc(0, -115, 45, Math.PI, 0); c.fillStyle = knit; c.fill();
  if (v.santa) { [[-26, -76, 17], [0, -66, 25], [26, -76, 17], [0, -48, 17]].forEach(([x, y, r]) => ell(c, x, y, r, r, "#fff")); line(c, [-18, -88, 0, -96, 18, -88], "#fff", 9); }
  rr(c, -47, -122, 94, 17, 8, "#fff3df"); ell(c, 0, -163, 14, 14, "#fff");
  rr(c, -40, -70, 80, 20, 10, knit); rr(c, 8, -58, 22, 62, 7, knit);
  [-35, -18].forEach((y) => line(c, [10, y, 28, y], "#fff3df", 5));
  if (v.post) { line(c, [-32, -55, 34, -5], "#6a3f22", 6); rr(c, 18, -14, 38, 30, 6, "#9a6238", "#4b2413"); rr(c, 25, -20, 24, 15, 2, "#fff1d0", "#c3193a"); rr(c, -36, -148, 72, 14, 6, "#2c5e4f"); }
  if (v.cold) rr(c, -38, -86, 76, 22, 10, knit);
  if (v.gold) { const g = c.createLinearGradient(-45 + Math.sin(t * 3) * 30, -70, 45, -30); g.addColorStop(0, "#c98a12"); g.addColorStop(0.5, "#fff6b0"); g.addColorStop(1, "#e0a526"); rr(c, -40, -70, 80, 20, 10, g); rr(c, 8, -58, 22, 62, 7, g); drawStars(c, t, 0, -55, 55); }
  if (v.carolers) { rr(c, -28, -36, 56, 38, 3, "#fff8e8", "#8a5030"); [-24, -15, -6].forEach((y) => line(c, [-20, y, 20, y], "#8a7a6a", 2)); c.fillStyle = "#3a2430"; c.font = "22px serif"; c.textAlign = "center"; c.fillText("♫", Math.sin(t * 4 + dx) * 6, -10); }
  c.restore();
  });
  if (v.served && v.leaving) for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = "#ff5c80"; c.font = "26px serif"; c.textAlign = "center"; c.fillText("♥", v.x + Math.sin(k * 6 + i) * 25, 440 - k * 80); c.globalAlpha = 1; }
  if (!walk && !v.leaving) {
    const bx = v.x, by = Math.max(322, 370 + Math.sin(t * 3 + v.id) * 4 - (v.id % 2) * 12);
    const half = v.santa ? 70 : 54;
    rr(c, bx - half, by - 62, half * 2, 104, 22, "rgba(255,250,240,.96)", v.santa || v.active ? "#f5b82e" : "#c9d3ea");
    const tip = v.critter ? 535 : 610 - bob - (v.active ? 178 : by > 365 ? 182 : 196);
    poly(c, [[bx - 13, by + 40], [bx + 13, by + 40], [bx, Math.max(by + 54, tip)]], v.active ? "#f5b82e" : "#fffaf0");
    if (v.next) { drawFood(c, v.kind, 3, bx - 34, by + 14, 0.6); drawFood(c, v.next, 3, bx + 34, by + 14, 0.6); }
    else drawFood(c, v.kind, 3, bx - 3, by + 18, 0.78);
    rr(c, bx - 36, by + 28, 72, 7, 3, "#dfe3ee"); rr(c, bx - 36, by + 28, Math.max(6, 72 * v.mood), 7, 3, v.mood > 0.5 ? "#35b56a" : v.mood > 0.25 ? "#f0a52c" : "#e0485c");
  }
}

export function drawReach(c, t, G) {
  if (G.hold > 0 || !(G.reach > 0 || G.cook > 0)) return;
  [-1, 1].forEach((k) => { const hx = 380 + k * (68 + Math.sin(t * 12 + k) * 7), hy = 470 + Math.cos(t * 12 + k) * 6; line(c, [380 + k * 36, 436, 380 + k * 98, 438, hx, hy], (OUTFITS[G.outfit] || OUTFITS.santa)[2], 25); ell(c, hx + k * 2, hy - 3, 15, 12, (OUTFITS[G.outfit] || OUTFITS.santa)[3]); ell(c, hx - k * 6, hy + 5, 11, 11, "#ffd3b5"); });
}
