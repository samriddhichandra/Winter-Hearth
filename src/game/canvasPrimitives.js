export const ell = (c, x, y, rx, ry, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); c.fillStyle = f; c.fill(); };
export const rr = (c, x, y, w, h, r, f, s) => {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath(); c.fillStyle = f; c.fill();
  if (s) { c.strokeStyle = s; c.lineWidth = 3; c.stroke(); }
};
export const poly = (c, p, f) => { c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.closePath(); c.fillStyle = f; c.fill(); };
export const line = (c, p, col, w) => { c.beginPath(); c.moveTo(p[0], p[1]); if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]); else c.lineTo(p[2], p[3]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(); };
export const glow = (c, x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(255,180,80,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
export const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
export const snowCap = (c, x0, x1, y, r, col = "#f4f8ff") => { for (let x = x0; x <= x1; x += r * 1.3) ell(c, x, y + Math.sin(x) * 3, r, r * 0.65, col); };
export const bow = (c, x, y) => { [-1, 1].forEach((s) => { poly(c, [[x, y], [x + s * 26, y - 16], [x + s * 26, y + 12]], "#c3193a"); poly(c, [[x, y], [x + s * 18, y + 42], [x + s * 4, y + 38]], "#98102c"); }); ell(c, x, y, 8, 8, "#e0324f"); };


export function drawFood(c, kind, n, x, y, s = 1) {
  if (!n) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 4, 46, 9, "rgba(40,15,5,.25)");
  if (kind === "cocoa") {
    c.strokeStyle = "#c3193a"; c.lineWidth = 9; c.beginPath(); c.arc(29, -28, 16, -1.5, 1.5); c.stroke();
    rr(c, -30, -55, 60, 58, 14, grad(c, -55, 3, "#e8324f", "#9d102b"));
    line(c, [-30, -22, 0, -12, 30, -22], "#fff3e0", 6);
    ell(c, 0, -55, 30, 8, "#f6d9c4");
    if (n > 1) ell(c, 0, -55, 25, 6, "#6b3518");
    if (n > 2) { [[-12, -59], [10, -58], [-1, -66]].forEach((p) => rr(c, p[0] - 9, p[1] - 7, 18, 13, 5, "#fffaf0", "#f0cdbb")); line(c, [14, -55, 24, -88, 34, -86], "#fff", 7); line(c, [19, -72, 22, -77], "#d81e3c", 7); }
  } else if (kind === "waffle") {
    ell(c, 0, -2, 52, 13, "#dce8f7"); ell(c, 0, -4, 43, 9, "#fff");
    const col = n > 1 ? "#d99232" : "#f6dc95";
    ell(c, 0, -13, 40, 15, n > 1 ? "#a96719" : "#e4bd6a"); ell(c, 0, -18, 40, 15, col);
    if (n > 1) [-18, 0, 18].forEach((v) => { line(c, [v - 9, -28, v + 9, -8], "#a96719", 4); line(c, [v + 9, -28, v - 9, -8], "#a96719", 4); });
    if (n > 2) { [[-18, -23], [2, -29], [20, -21], [-2, -17]].forEach((p, i) => { ell(c, p[0], p[1], 8, 8, i % 2 ? "#4a3f96" : "#cf1f45"); ell(c, p[0] - 2, p[1] - 3, 2, 2, "#fff"); }); for (let i = 0; i < 30; i++) ell(c, Math.sin(i * 7.3) * 34, -22 + Math.cos(i * 4.1) * 11, 1.5, 1.5, "#fff"); }
  } else if (kind === "chai") {
    poly(c, [[-30, -52], [30, -52], [20, 3], [-20, 3]], grad(c, -52, 3, "#d9764a", "#8e3b22")); [-38, -10].forEach((b) => line(c, [-23, b, 0, b + 4, 23, b], "#f0a477", 2));
    line(c, [-26, -28, 0, -22, 26, -28], "#d3122c", 3.5); ell(c, 0, -52, 30, 8, "#b85a35"); ell(c, 0, -52, 25, 6, n > 1 ? "#c98a4b" : "#6d2c18");
    if (n > 2) { [[-9, -53], [8, -51]].forEach(([a, b]) => ell(c, a, b, 5, 3, "#8fa64a", 0.5)); [-9, 9].forEach((a) => line(c, [a, -62, a + 13, -76, a, -92], "rgba(255,255,255,.8)", 4)); }
  } else if (kind === "brass") {
    glow(c, 0, -26, 55, "rgba(255,220,100,.9)"); poly(c, [[-30, -52], [30, -52], [20, 3], [-20, 3]], grad(c, -52, 3, "#ffe48a", "#a86f1d")); [-36, -12].forEach((b) => line(c, [-23, b, 0, b + 7, 23, b], "#7a4a12", 2.5)); ell(c, 0, -52, 30, 8, "#ffd257"); ell(c, 0, -52, 24, 5, "#c98a4b");
  } else if (kind === "bunmaska") {
    ell(c, 0, -2, 52, 13, "#9fb0c4"); ell(c, 0, -4, 43, 9, "#dfe8f2");
    const col = n > 1 ? "#d88a2c" : "#efd29a";
    ell(c, 0, -17, 36, 15, col); ell(c, 0, -22, 33, 8, "#ffe6b0");
    if (n > 2) { rr(c, -26, -37, 52, 15, 5, "#fffdf3", "#efe3bd"); ell(c, 18, -22, 6, 9, "#fffdf3"); }
    ell(c, 0, n > 2 ? -45 : -34, 36, 17, col); ell(c, -10, n > 2 ? -52 : -41, 13, 4, "rgba(255,255,255,.55)");
  } else if (kind === "halwa") {
    poly(c, [[-40, -24], [40, -24], [26, 3], [-26, 3]], "#b9874a");
    ell(c, 0, -26, 38, n > 1 ? 18 : 11, n > 1 ? "#d9541e" : "#f28c34");
    if (n > 2) [[-18, -34], [0, -42], [17, -33], [4, -28]].forEach(([a, b], i) => ell(c, a, b, 6, 3.5, i % 2 ? "#9ccc65" : "#f6e1b5", i));
  } else if (kind === "chestnut") {
    [[-20, -20], [20, -20], [0, -26], [-9, -40], [12, -41]].slice(0, n > 2 ? 5 : 3).forEach(([a, b]) => { ell(c, a, b, 17, 15, n > 1 ? "#6e3218" : "#9a5a32"); line(c, [a - 9, b - 4, a, b - 11, a + 9, b - 4], n > 1 ? "#ffd27a" : "#e8c49a", 4); });
    if (n > 2) { poly(c, [[-38, -28], [38, -28], [0, 6]], "#e9d3a6"); line(c, [-25, -18, 25, -18], "#c3193a", 6); }
    else { rr(c, -42, -12, 84, 12, 6, "#3d3a40"); line(c, [40, -7, 62, -14], "#3d3a40", 7); }
  } else if (kind === "mulled") {
    c.strokeStyle = "#cfe4f5"; c.lineWidth = 7; c.beginPath(); c.arc(27, -29, 14, -1.5, 1.5); c.stroke();
    rr(c, -28, -58, 56, 61, 10, "rgba(220,240,255,.55)", "#cfe4f5");
    if (n > 1) { rr(c, -23, -44, 46, 42, 7, grad(c, -44, 0, "#f3a52f", "#a9461a")); ell(c, -6, -42, 11, 5, "#ffe0a0"); }
    if (n > 2) { line(c, [2, -30, 22, -82], "#8a461f", 9); ell(c, -22, -57, 13, 13, "#d32f3c"); ell(c, -22, -57, 8, 8, "#ffe9b0"); }
  } else {
    rr(c, -44, -5, 88, 10, 5, "#8b98ad");
    const col = n > 1 ? "#a85e2b" : "#e6bd86";
    line(c, [-32, -52, 32, -52], col, 18); line(c, [0, -45, -18, -9], col, 21); line(c, [0, -45, 18, -9], col, 21); line(c, [0, -60, 0, -35], col, 28); ell(c, 0, -76, 21, 20, col);
    if (n > 2) { [-7, 7].forEach((v) => ell(c, v, -80, 3, 3, "#fff")); line(c, [-9, -71, 0, -62, 9, -71], "#fff", 3); [-1, 1].forEach((k) => { line(c, [k * 28, -58, k * 28, -46], "#fff", 3); line(c, [k * 21, -15, k * 11, -10], "#fff", 3); }); [-52, -40].forEach((v) => ell(c, 0, v, 5, 5, "#d81e3c")); }
  }
  c.restore();
}

