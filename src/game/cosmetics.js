import { ell, rr, poly, line, glow, grad } from "./canvasPrimitives.js";
import { ITEM } from "./cosmeticsData.js";

export const pal = (id) => ITEM[id]?.pal;
const dots = (c, pts, r, col) => pts.forEach(([x, y]) => ell(c, x, y, r, r, col));

export function wearBody(c, id) {
  const p = pal(id); if (!p) return;
  const [main, shade, , trim] = p, who = ITEM[id].character;
  if (who === "papa") {
    poly(c, [[-46, -72], [46, -72], [58, 12], [-58, 12]], main); line(c, [0, -70, 0, 10], shade, 3); rr(c, -18, -78, 36, 11, 4, shade); dots(c, [[7, -54], [7, -36], [7, -18]], 3, trim);
    if (id === "papa_kashmiri_pheran") line(c, [-20, -70, 0, -40, 20, -70], trim, 4);
    if (id === "papa_conductor_coat") { dots(c, [[-12, -54], [-12, -36], [-12, -18]], 3, trim); line(c, [-40, -20, -24, -4, -8, -18], trim, 2); }
  } else if (who === "maa") {
    poly(c, [[-44, -68], [44, -68], [53, 20], [-53, 20]], main); line(c, [-52, 16, 52, 16], trim, 6);
    if (id === "maa_velvet_cardigan") { line(c, [-14, -68, 0, -30, 0, 18], trim, 4); dots(c, [[-24, -25], [24, -5], [-30, 2]], 4, trim); }
    else poly(c, [[-42, -66], [-18, -68], [48, 4], [30, 16]], id === "maa_royal_banarasi" ? trim : shade);
  }
}

export function wearTop(c, id, t = 0) {
  const p = pal(id); if (!p) return;
  const [main, , , trim] = p;
  if (id === "papa_tweed_nehru") { rr(c, -30, -75, 60, 14, 7, "#a9a39a"); rr(c, 12, -68, 14, 34, 5, "#a9a39a"); }
  if (id === "papa_kashmiri_pheran") poly(c, [[-34, -128], [-20, -160], [24, -156], [36, -128]], "#2c2629");
  if (id === "maa_pashmina_saree") { poly(c, [[-48, -68], [-26, -72], [6, -26], [-38, -4]], trim); line(c, [-36, -8, 4, -28], p[1], 3); }
  if (id === "maa_velvet_cardigan") { ell(c, 0, -114, 3.5, 3.5, "#e8a5a0"); ell(c, -26, -62, 6, 6, "#e8a5a0"); }
  if (id === "maa_royal_banarasi") for (let x = -36; x <= 36; x += 12) ell(c, x, -64 + Math.abs(x) * -0.1, 10, 9, "#f4ead9");
  if (id === "didi_gingerbread_apron") { rr(c, -28, 62, 56, 62, 14, "#fff8ee"); line(c, [-28, 66, -40, 44], "#fff8ee", 7); line(c, [28, 66, 40, 44], "#fff8ee", 7); line(c, [-18, 108, -6, 100, 6, 108, 18, 100], "#c3193a", 3); }
  if (id === "didi_nordic_sweater") { rr(c, -30, 36, 60, 18, 8, trim); line(c, [-52, 92, -35, 80, -18, 92, 0, 80, 18, 92, 35, 80, 52, 92], trim, 5); dots(c, [[-30, 108], [0, 106], [30, 108]], 4, trim); }
  if (id === "didi_starlight_cape") { [-1, 1].forEach((k) => poly(c, [[k * 4, 42], [k * 48, 44], [k * 82, 100], [k * 14, 88]], main, trim)); dots(c, [[-48, 76], [-28, 62], [34, 70], [56, 88], [0, 46]], 4, trim); }
  if (id === "chotu_red_panda") { [-1, 1].forEach((k) => { ell(c, k * 26, -122, 13, 14, main); ell(c, k * 26, -121, 7, 8, trim); }); c.beginPath(); c.arc(0, -98, 35, Math.PI, 0); c.fillStyle = main; c.fill(); [-1, 1].forEach((k) => ell(c, k * 42, -34, 11, 4, trim)); }
  if (id === "chotu_aviator_parka") { dots(c, [[-20, -62], [-7, -59], [7, -59], [20, -62]], 9, trim); line(c, [-31, -111, 31, -111], "#4a2a1d", 5); [-13, 13].forEach((x) => { ell(c, x, -112, 11, 9, "#c99a52"); ell(c, x, -112, 7, 6, "#a9dcf2"); }); }
  if (id === "chotu_snow_knight") { rr(c, -28, -68, 56, 12, 6, trim); line(c, [-12, -52, 12, -40, -12, -28], p[1], 4); poly(c, [[-24, -118], [-27, -146], [-12, -132], [0, -152], [12, -132], [27, -146], [24, -118]], "#c99560", "#6a3f22"); }
  void t;
}

const star = (c, x, y, r, col) =>
  poly(
    c,
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      const d = i % 2 ? r * 0.42 : r;
      return [x + Math.sin(a) * d, y - Math.cos(a) * d];
    }),
    col
  );

const roofs = [
  [-270, -10, 252],
  [10, 270, 252],
];

const along = (n, fn) =>
  roofs.forEach(([a, b, y]) => {
    for (let i = 0; i <= n; i++) {
      fn(a + ((b - a) * i) / n, y + Math.sin((i / n) * Math.PI) * 22, i);
    }
  });

const DECOR = {
  // 1. Hand-hammered brass hanging diyas with dual-chain suspension, specular rims & dancing teardrop flames
  decor_brass_diyas: (c, t) =>
    along(5, (x, y, i) => {
      const sway = Math.sin(t * 2.1 + i * 1.3) * 1.8;
      const dx = x + sway;
      const flicker = 0.45 + Math.sin(t * 9 + i * 2.7) * 0.1;

      // Ceiling hook & twin brass chains
      ell(c, x, y - 20, 2.5, 2.5, "#d4a349");
      line(c, [x, y - 20, dx - 6, y + 6], "#9c7425", 1.3);
      line(c, [x, y - 20, dx + 6, y + 6], "#9c7425", 1.3);

      // Ambient warm halo
      glow(c, dx, y + 6, 26, `rgba(255, 185, 70, ${flicker})`);

      // Hammered brass bowl with oil pool & rim highlight
      poly(
        c,
        [
          [dx - 8, y + 7],
          [dx + 8, y + 7],
          [dx + 5, y + 13],
          [dx - 5, y + 13],
        ],
        grad(c, y + 7, y + 13, "#f0c265", "#8a5617"),
        "#5c360b"
      );
      ell(c, dx, y + 7, 8, 2.5, "#ffd982");
      ell(c, dx, y + 7, 5.5, 1.5, "#783f0d");

      // Outer amber flame & bright white-gold inner core
      const fH = 7 + Math.sin(t * 12 + i) * 1.2;
      poly(
        c,
        [
          [dx, y + 5 - fH],
          [dx + 3.2, y + 2],
          [dx, y + 5.5],
          [dx - 3.2, y + 2],
        ],
        "#ff9e22"
      );
      ell(c, dx, y + 2.5, 1.4, 3.2, "#fff9d6");
    }),

  // 2. Botanical cedar & marigold festoon with crimson berries, golden tassels & pine needle depth
  decor_marigold_pine: (c, t) =>
    along(24, (x, y, i) => {
      const yy = y + 8 + Math.sin(i * 0.5) * 9;
      const breeze = Math.sin(t * 1.8 + i * 0.4) * 1.2;

      // Layered evergreen boughs (dark shadow sprig + sage highlight sprig)
      line(c, [x, y - 10, x + 8 + breeze, yy, x + 19 + breeze, yy + 6], "#234533", 4.5);
      line(c, [x + 1, y - 9, x + 9 + breeze, yy - 1, x + 17 + breeze, yy + 3], "#467d5f", 2);

      // Plush layered marigold blossom with petal shading
      const mx = x + 8 + breeze;
      ell(c, mx, yy + 1, 5.8, 5.8, "#b84314");
      ell(c, mx, yy, 5.2, 5.2, i % 2 ? "#f28e22" : "#e34f2b");
      ell(c, mx - 1, yy - 1, 2.4, 2.4, "#ffd166");

      // Hanging brass bell & crimson berry clusters on rhythmic intervals
      if (i % 4 === 0) {
        line(c, [mx + 6, yy, mx + 6 + breeze, yy + 11], "#d4a349", 1.2);
        poly(
          c,
          [
            [mx + 3.5 + breeze, yy + 13],
            [mx + 8.5 + breeze, yy + 13],
            [mx + 6 + breeze, yy + 8],
          ],
          "#f5c650"
        );
        ell(c, mx + 6 + breeze, yy + 14, 1.5, 1.5, "#fff0b3");
      } else if (i % 3 === 0) {
        ell(c, mx + 7, yy + 2, 2.2, 2.2, "#c91e3a");
        ell(c, mx + 10, yy + 4, 2, 2, "#e83552");
      }
    }),

  // 3. Moravian & filigree Moravian paper star lanterns with inner origami facets & tassels
  decor_paper_stars: (c, t) =>
    [-440, -240, 0, 240, 470].forEach((x, i) => {
      const sway = Math.sin(t * 1.5 + i * 1.7) * 3;
      const y = 170 + (i % 2) * 24;
      const sx = x + sway;
      const isRose = i % 2 === 1;

      // Braided cord & brass cap
      line(c, [x, y - 50, sx, y - 13], "#332638", 1.8);
      rr(c, sx - 3, y - 16, 6, 4, 1, "#d4a349");

      // Warm lantern aura
      glow(c, sx, y, 34, isRose ? "rgba(245, 165, 215, 0.52)" : "rgba(255, 200, 95, 0.56)");

      // Outer star silhouette, inner folded facet & luminous core
      star(c, sx, y, 17, isRose ? "#d982be" : "#e8ad3c");
      star(c, sx, y, 12.5, isRose ? "#f7c6e8" : "#ffe08c");
      ell(c, sx, y, 4.5, 4.5, "#fffbe6");

      // Delicate bottom silk tassel
      line(c, [sx, y + 15, sx + sway * 0.5, y + 25], isRose ? "#e8a2d3" : "#f5c55d", 2);
    }),

  // 4. Hand-carved crystalline ice swans on frosted pedestals with prismatic glints
  decor_ice_sculptures: (c, t) => {
    [-820, -745].forEach((x, i) => {
      c.save();
      const rx = i ? 22 : 25;

      // Frosted snow mound & carved ice plinth
      ell(c, x, 658, 41, 10, "rgba(175, 218, 255, 0.34)");
      rr(c, x - 24, 646, 48, 12, 4, grad(c, 646, 658, "#d9f4ff", "#88c2de"), "#ffffff");

      c.globalAlpha = 0.86;
      // Sculpted torso with glacial depth gradient
      ell(c, x, 631, rx, 26, grad(c, 605, 657, "#e3f7ff", "#7bb9d9"));
      // Layered carved wing feather relief
      poly(
        c,
        [
          [x - rx * 0.75, 632],
          [x + rx * 0.2, 616],
          [x + rx * 0.5, 634],
          [x - rx * 0.4, 642],
        ],
        "rgba(255, 255, 255, 0.55)"
      );
      // Graceful arched neck, head & crown crest
      line(c, [x + 10, 622, x + 19, 612, x + 17, 606], "#c7efff", 7);
      ell(c, x + 17, 606, 11, 11, grad(c, 595, 617, "#ffffff", "#9ed8f0"));
      // Sculpted beak & tail plumes
      poly(
        c,
        [
          [x + 25, 604],
          [x + 38, 602],
          [x + 26, 610],
        ],
        "#e8fbff"
      );
      line(c, [x - 10, 650, x - 26, 674], "#b7e8f5", 5);
      line(c, [x + 10, 649, x + 25, 672], "#b7e8f5", 5);

      // Specular ice edge highlights
      line(c, [x - rx + 4, 624, x - 4, 610], "rgba(255, 255, 255, 0.85)", 2);

      // Animated diamond sparkle & cool cyan underglow
      const pulse = 24 + Math.sin(t * 3 + i) * 4;
      glow(c, x + 8, 612, pulse, "rgba(170, 230, 255, 0.52)");
      const spR = 3 + Math.abs(Math.sin(t * 2.5 + i * 2)) * 3.5;
      line(c, [x - 6 - spR, 622, x - 6 + spR, 622], "#ffffff", 1.5);
      line(c, [x - 6, 622 - spR, x - 6, 622 + spR], "#ffffff", 1.5);
      c.restore();
    });
  },

  // 5. Vintage mahogany & hammered-brass phonograph with spinning vinyl, velvet turntable & floating notes
  decor_gramophone_stand: (c, t) => {
    // Contact shadow & carved mahogany cabinet with brass corner inlays
    ell(c, 151, 681, 28, 5, "rgba(20, 15, 25, 0.35)");
    rr(c, 128, 650, 46, 30, 4, grad(c, 650, 680, "#7d4524", "#47230f"), "#e6b654");
    rr(c, 133, 655, 36, 20, 2, "rgba(35, 15, 5, 0.35)", "rgba(230, 182, 84, 0.45)");
    ell(c, 151, 665, 2.5, 2.5, "#ffd978");

    // Platter, spinning vinyl record & rotating crimson label
    ell(c, 151, 648, 21, 6.5, "#b8862c");
    ell(c, 151, 647, 19, 5.5, "#17121a");
    ell(c, 151, 647, 7, 2.2, "#c92a42");
    ell(c, 151 + Math.cos(t * 4) * 3, 647, 1.2, 1.2, "#ffe6a0");

    // Brass tonearm & fluted morning-glory acoustic horn
    line(c, [166, 647, 171, 624, 158, 614], "#c99532", 5);
    poly(
      c,
      [139, 588],
      [126, 584],
      [139, 580],
      [152, 584],
      grad(c, 588, 620, "#ffe082", "#a87019"),
      "#6e460b"
    );
    ell(c, 139, 588, 19, 4.5, "#4a2e08");
    ell(c, 139, 588, 15, 3, "#1f1203");
    line(c, [126, 591, 158, 612], "rgba(255, 252, 225, 0.65)", 1.8);

    // Drifting golden musical notes
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      c.globalAlpha = Math.sin(k * Math.PI);
      c.font = "bold 20px Georgia";
      c.fillStyle = "#ffe6a0";
      c.fillText(i % 2 ? "♪" : "♫", 122 - k * 28 + Math.sin(t * 3 + i) * 4, 582 - k * 58);
    }
    c.globalAlpha = 1;
  },

  // 6. Split birch firewood stack with snow dusting & wrought-iron carriage lantern
  decor_log_stack: (c, t) => {
    // Contact shadow & iron log cradle brackets
    ell(c, 825, 682, 54, 7, "rgba(20, 24, 48, 0.32)");
    line(c, [775, 680, 775, 642], "#26283d", 3.5);
    line(c, [865, 680, 865, 642], "#26283d", 3.5);

    // Stacked birch logs with bark texture, heartwood rings & radial cracks
    [
      [-15, -23],
      [15, -23],
      [-30, -23],
      [15, -23],
      [45, -23],
    ].forEach(([x, y], idx) => {
      const lx = 790 + x;
      const ly = 668 + y;
      ell(c, lx, ly, 15.5, 13.5, "#dcd6cc", "#5c4d42");
      ell(c, lx, ly, 11.5, 10, "#cca072");
      ell(c, lx, ly, 7.5, 6.5, "#a67346");
      ell(c, lx, ly, 3, 2.5, "#6e4223");
      // Natural wood grain split
      line(c, [lx, ly, lx + (idx % 2 ? 9 : -9), ly + 5], "#593318", 1.3);
    });

    // Fresh snow cap resting on the top logs
    ell(c, 820, 632, 28, 4.5, "#f2f7ff");

    // Warm wrought-iron lantern beside the woodpile
    const flicker = 46 + Math.sin(t * 9) * 5;
    glow(c, 878, 652, flicker, "rgba(255, 172, 62, 0.74)");
    rr(c, 865, 673, 26, 5, 2, "#1c1e33");
    rr(c, 867, 640, 22, 34, 5, grad(c, 640, 674, "#fff0b3", "#f2a93b"), "#1c1e33");
    line(c, [874, 641, 874, 673], "#1c1e33", 1.5);
    line(c, [882, 641, 882, 673], "#1c1e33", 1.5);
    ell(c, 878, 658, 3, 6, "#ffffff");
    poly(
      c,
      [878, 634],
      [890, 640],
      [890, 674],
      [866, 674],
      "#1c1e33"
    );
    ell(c, 878, 624, 3, 3, "#d4a349");
  },

  // 7. Snow-frosted pine wishing tree with velvet ribbons, brass bells & glowing wish tags
  decor_wishing_tree: (c, t) => {
    // Contact shadow & textured bark trunk
    ell(c, -596, 615, 34, 7, "rgba(20, 25, 55, 0.3)");
    rr(c, -603, 588, 14, 26, 3, grad(c, 588, 614, "#7a4928", "#472712"));

    // Layered evergreen boughs with snow-frosted tips
    [[500, 36], [535, 48], [570, 60]].forEach(([y, w], tier) => {
      poly(
        c,
        [
          [-596, y - 38],
          [-596 + w, y + 36],
          [-596 - w, y + 36],
        ],
        tier % 2 ? "#1e4d3c" : "#27614c"
      );
      // Soft snow frost along outer bough edges
      line(c, [-596 - w + 4, y + 34, -596 - w * 0.45, y + 12], "rgba(235, 245, 255, 0.7)", 2.5);
      line(c, [-596 + w - 4, y + 34, -596 + w * 0.45, y + 12], "rgba(235, 245, 255, 0.7)", 2.5);
    });

// Golden tree-topper star
glow(c, -596, 460, 22, "rgba(255, 215, 100, 0.75)");
star(c, -596, 460, 11, "#ffe07d");
// Swaying silk wish ribbons & parchment wish cards
[
[-612, 530],
[-580, 552],
[-624, 578],
[-592, 590],
[-566, 586],
[-598, 512],
].forEach(([x, y], i) => {
const col = i % 2 ? "#ffd257" : "#e8334f";
const sway = Math.sin(t * 2 + i * 1.4) * 4.5;
glow(c, x, y, 14, "rgba(255, 200, 100, 0.55)");
ell(c, x, y, 3, 3, col);
line(c, [x, y, x + sway, y + 16], col, 3.5);
// Tiny cream parchment wish tag at ribbon tip
rr(c, x + sway - 3, y + 13, 6, 8, 1, "#fff6db", "#c99a49");
});
},
// 8. Carved timber & wrought-iron pergola arch draped in pine boughs & fairy lights
decor_aurora_arch: (c, t) => {
const pts = Array.from({ length: 9 }, (_, i) => {
const a = Math.PI + (i * Math.PI) / 8;
return [955 + Math.cos(a) * 75, 550 + Math.sin(a) * 65];
});
// Stone plinth bases & contact shadows
[880, 1030].forEach((px) => {
ell(c, px, 682, 18, 5, "rgba(20, 24, 48, 0.35)");
rr(c, px - 11, 668, 22, 14, 3, "#5d6780", "#343b4d");
});
// Main timber arch with warm inner highlight & evergreen garland wrap
line(c, pts.flat(), "#5c3419", 13);
line(c, pts.flat(), "#8f5832", 7);
line(c, pts.flat(), "#2b5944", 3.5);
// Overhead wrought-iron scroll crest & hanging lantern
const apexY = 485;
line(c, [955, apexY, 955, apexY + 22 + Math.sin(t * 1.8) * 2], "#2b1d14", 2);
glow(c, 955, apexY + 28, 28, "rgba(255, 200, 95, 0.7)");
ell(c, 955, apexY + 28, 5, 7, "#fff2bd");
// Twinkling fairy light bulbs along the arch
pts.forEach(([x, y], i) => {
const pulse = 15 + Math.sin(t * 4 + i * 0.9) * 4.5;
glow(c, x, y, pulse, "rgba(255, 210, 100, 0.85)");
ell(c, x, y, 3.6, 3.6, "#fff0b8");
ell(c, x, y, 1.6, 1.6, "#ffffff");
});
},
};
export const drawDecor = (c, t, ids) => ids.forEach((id) => DECOR[id]?.(c, t));
