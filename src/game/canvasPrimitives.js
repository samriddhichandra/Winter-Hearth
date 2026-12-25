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
  ell(c, 0, 4, 48, 10, ["badam_doodh","shakarkandi","tulsi_kadha","malai_toast","pahadi_tea","brioche_knot","chai_tart","palmiers","pear_galette","berry_pie"].includes(kind) ? "rgba(20,15,35,.24)" : "rgba(35,12,5,.3)");

  if (kind === "cocoa") {
    // Handle with inner highlight & shadow
    c.strokeStyle = "#8e1128"; c.lineWidth = 10; c.beginPath(); c.arc(29, -28, 16, -1.5, 1.5); c.stroke();
    c.strokeStyle = "#e83855"; c.lineWidth = 5; c.beginPath(); c.arc(28, -28, 16, -1.35, 1.35); c.stroke();
    // Ceramic mug body + rim + glossy highlight
    rr(c, -30, -56, 60, 60, 14, grad(c, -56, 4, "#f03a58", "#8f0e25"), "#6e0a1c");
    line(c, [-21, -48, -21, -6], "rgba(255,255,255,.28)", 4);
    line(c, [-30, -24, -15, -16, 0, -24, 15, -16, 30, -24], "#fff4e2", 4.5);
    [-15, 15].forEach((sx) => ell(c, sx, -14, 2.5, 2.5, "#ffd269"));
    ell(c, 0, -55, 30, 8.5, "#fff5eb");
    // Stage 1: warm milk -> Stage 2: rich melted cocoa
    ell(c, 0, -55, 25, 6.2, n > 1 ? "#5c2b12" : "#edd0b8");
    if (n > 1) ell(c, -4, -55, 16, 3.5, "#7d3d1c");
    // Stage 3: toasted marshmallows, cocoa dusting & striped candy cane
    if (n > 2) {
      line(c, [13, -54, 24, -89, 35, -86], "#ffffff", 7.5);
      line(c, [16, -63, 18, -68], "#d81e3c", 7.5);
      line(c, [20, -75, 22, -80], "#d81e3c", 7.5);
      line(c, [27, -88, 32, -87], "#d81e3c", 7.5);
      [[-12, -58], [10, -57], [-1, -65]].forEach(([mx, my]) => {
        rr(c, mx - 9, my - 7, 18, 13, 5, "#fffcf5", "#e8c5b0");
        ell(c, mx, my - 4, 6, 2.5, "rgba(210,145,95,.45)");
      });
    }
  } else if (kind === "waffle") {
    // Rimmed porcelain plate
    ell(c, 0, -1, 54, 14, "#c5d6eb");
    ell(c, 0, -3, 52, 12, "#edf4fc");
    ell(c, 0, -4, 41, 8.5, "#ffffff");
    // Waffle thickness & golden-brown top
    const topCol = n > 1 ? "#d88928" : "#f5da93";
    const edgeCol = n > 1 ? "#8f5112" : "#d6ae5c";
    ell(c, 0, -13, 41, 15, edgeCol);
    ell(c, 0, -18, 41, 15, topCol);
    ell(c, 0, -18, 37, 12.5, n > 1 ? "#e69c38" : "#fae4a8");
    // Stage 2: deep toasted waffle pockets
    if (n > 1) {
      [-18, 0, 18].forEach((v) => {
        line(c, [v - 10, -27, v + 10, -9], "#8c4d10", 4.5);
        line(c, [v + 10, -27, v - 10, -9], "#8c4d10", 4.5);
        line(c, [v - 9, -26, v + 9, -10], "#b86b1d", 2);
      });
    }
    // Stage 3: whipped cream dollop, berries, mint & powdered sugar
    if (n > 2) {
      ell(c, 0, -23, 14, 7, "#fffdf8");
      ell(c, 0, -27, 9, 5, "#ffffff");
      [[-18, -22], [19, -21], [-8, -28], [9, -27]].forEach(([bx, by], i) => {
        ell(c, bx, by, 7.5, 7, i % 2 ? "#3d3385" : "#cf1b42");
        ell(c, bx - 2.5, by - 2.5, 2.2, 1.8, "rgba(255,255,255,.85)");
      });
      ell(c, 1, -33, 6, 3, "#5fa843", -0.4);
      for (let i = 0; i < 34; i++) ell(c, Math.sin(i * 7.3) * 34, -20 + Math.cos(i * 4.1) * 10, 1.4, 1.4, "rgba(255,255,255,.9)");
    }
  } else if (kind === "chai") {
    // Terracotta kulhad with wheel-thrown ridges & painted folk motif
    poly(c, [[-30, -52], [30, -52], [20, 3], [-20, 3]], grad(c, -52, 3, "#e07d50", "#7c3019"));
    line(c, [-22, -46, -15, -2], "rgba(255,215,185,.25)", 3);
    [-39, -11].forEach((b) => line(c, [-23, b, 0, b + 4, 23, b], "#f2aa7e", 2));
    line(c, [-26, -28, 0, -22, 26, -28], "#c9142b", 3.5);
    [-12, 0, 12].forEach((dx, i) => ell(c, dx, -25 + (i === 1 ? 2 : 0), 2.2, 2.2, "#ffe19c"));
    ell(c, 0, -52, 30, 8.5, "#b35430");
    // Stage 1: dark brewed decoction -> Stage 2: creamy frothy masala chai
    ell(c, 0, -52, 25, 6.2, n > 1 ? "#cf8f4e" : "#5c2210");
    if (n > 1) ell(c, -3, -52, 16, 3.5, "#e6b073");
    // Stage 3: crushed cardamom pods, saffron strands & aromatic steam
    if (n > 2) {
      [[-9, -53], [8, -51]].forEach(([a, b]) => {
        ell(c, a, b, 5.5, 3.2, "#87a340", 0.5);
        line(c, [a - 3, b - 1, a + 3, b + 1], "#4e631e", 1);
      });
      ell(c, 0, -53, 4, 1.5, "#d9381e", -0.3);
      [-8, 8].forEach((a) => line(c, [a, -62, a + 12, -77, a, -93], "rgba(255,250,240,.75)", 3.5));
    }
  } else if (kind === "brass") {
    // Radiant royal brass tumbler with engraved bands & frothy chai
    glow(c, 0, -26, 62, "rgba(255,215,90,.85)");
    poly(c, [[-31, -53], [31, -53], [21, 3], [-21, 3]], grad(c, -53, 3, "#ffea96", "#9c6314"));
    line(c, [-22, -47, -15, -2], "rgba(255,255,255,.55)", 3.5);
    [-37, -13].forEach((b) => {
      line(c, [-24, b, 0, b + 7, 24, b], "#6e400b", 2.5);
      line(c, [-23, b + 3, 0, b + 10, 23, b + 3], "#fff2b2", 1.5);
    });
    ell(c, 0, -53, 31, 8.5, "#ffd45c");
    ell(c, 0, -53, 25, 6, "#d49450");
    ell(c, -4, -53, 15, 3.2, "#f2c685");
  } else if (kind === "bunmaska") {
    // Brushed steel Irani cafe plate
    ell(c, 0, -1, 54, 14, "#8395ab");
    ell(c, 0, -3, 52, 12, "#b5c4d6");
    ell(c, 0, -4, 42, 8.5, "#e6eef7");
    const crust = n > 1 ? "#cf7c23" : "#edd095";
    const highlight = n > 1 ? "rgba(255,235,180,.55)" : "rgba(255,255,255,.5)";
    // Bottom bun half
    ell(c, 0, -16, 37, 14, crust);
    ell(c, 0, -21, 34, 7.5, "#ffe8b8");
    // Stage 3: thick slab of hand-churned white maska & melting drip
    if (n > 2) {
      rr(c, -28, -36, 56, 14, 5, "#fffef5", "#e8d9aa");
      ell(c, 19, -21, 6.5, 9.5, "#fffdf0");
      ell(c, -16, -22, 4.5, 6.5, "#fffdf0");
    }
    // Domed glazed top bun
    const topY = n > 2 ? -45 : -33;
    ell(c, 0, topY, 37, 17, crust);
    ell(c, 0, topY - 2, 33, 12, n > 1 ? "#e39436" : "#f5dcab");
    ell(c, -10, topY - 8, 14, 4, highlight, -0.15);
    if (n > 1) [[-14, topY - 4], [-2, topY - 9], [11, topY - 5], [4, topY - 1]].forEach(([sx, sy]) => ell(c, sx, sy, 2, 1.2, "#fff5d6"));
  } else if (kind === "halwa") {
    // Hammered copper/brass katori bowl
    poly(c, [[-41, -24], [41, -24], [27, 3], [-27, 3]], grad(c, -24, 3, "#d69e58", "#875824"));
    ell(c, 0, -24, 41, 10, "#e8b674");
    line(c, [-33, -13, 0, -9, 33, -13], "#754819", 2);
    // Stage 1: fresh grated carrot -> Stage 2: slow-roasted glistening gajar halwa
    const hY = n > 1 ? -28 : -25;
    const hRy = n > 1 ? 18 : 11;
    ell(c, 0, hY, 37, hRy, n > 1 ? "#cf4717" : "#f28c34");
    ell(c, -3, hY - 3, 28, hRy * 0.72, n > 1 ? "#e65f25" : "#ffa34d");
    if (n > 1) [[-14, -27], [6, -32], [18, -24], [-4, -22]].forEach(([gx, gy]) => ell(c, gx, gy, 5, 2.2, "rgba(255,210,120,.55)", 0.3));
    // Stage 3: khoya crumbles, pistachio slivers & blanched almonds
    if (n > 2) {
      [[-12, -37], [8, -39], [-2, -31], [15, -31]].forEach(([kx, ky]) => ell(c, kx, ky, 4.5, 3, "#fff6dc"));
      [[-18, -33], [0, -43], [17, -33], [5, -27], [-8, -26]].forEach(([a, b], i) => {
        ell(c, a, b, 6.2, 3.2, i % 2 ? "#8bc34a" : "#faecc8", i * 0.7);
      });
    }
  } else if (kind === "chestnut") {
    // Stage 1-2: cast iron roasting skillet -> Stage 3: striped paper cone
    if (n <= 2) {
      rr(c, -44, -12, 88, 13, 6, "#2c2930", "#17151a");
      line(c, [42, -6, 66, -15], "#2c2930", 7.5);
      ell(c, 62, -13, 3, 3, "#6b6673");
    }
    const nuts = [[-20, -21], [20, -21], [0, -27], [-10, -41], [12, -42]].slice(0, n > 2 ? 5 : 3);
    nuts.forEach(([a, b]) => {
      ell(c, a, b, 17, 15, n > 1 ? "#5e2711" : "#995730");
      ell(c, a - 4, b - 5, 8, 5, "rgba(255,220,180,.22)", -0.3);
      line(c, [a - 9, b - 3, a, b - 11, a + 9, b - 3], n > 1 ? "#ffd57e" : "#e8c49a", 4);
      if (n > 1) line(c, [a - 5, b - 4, a, b - 8, a + 5, b - 4], "#fff1c9", 1.8);
    });
    if (n > 2) {
      poly(c, [[-40, -29], [40, -29], [0, 6]], grad(c, -29, 6, "#f5e3be", "#d6bc8b"));
      line(c, [-28, -20, 28, -20], "#c3193a", 6.5);
      line(c, [-20, -12, 20, -12], "#1f6a45", 3.5);
    }
  } else if (kind === "mulled") {
    // Glass mug handle & double-walled glass body
    c.strokeStyle = "#b8d6ed"; c.lineWidth = 7.5; c.beginPath(); c.arc(27, -29, 14, -1.5, 1.5); c.stroke();
    rr(c, -28, -58, 56, 61, 11, "rgba(225,243,255,.45)", "#bddaf0");
    // Stage 2: amber-ruby spiced cider
    if (n > 1) {
      rr(c, -23, -45, 46, 43, 8, grad(c, -45, -2, "#f5a62a", "#9c3814"));
      ell(c, 0, -45, 22, 4.5, "#ffc65c");
      ell(c, -7, -45, 10, 2.5, "#ffe8b3");
    }
    // Stage 3: cinnamon stick, star anise & blood orange wheel
    if (n > 2) {
      line(c, [3, -28, 23, -83], "#7a3916", 9.5);
      line(c, [5, -30, 24, -82], "#a85628", 3);
      ell(c, -21, -56, 14, 14, "#cc2533");
      ell(c, -21, -56, 10.5, 10.5, "#ffba42");
      ell(c, -21, -56, 8, 8, "#ffe9b0");
      line(c, [-28, -56, -14, -56], "#ffba42", 1.5);
      line(c, [-21, -63, -21, -49], "#ffba42", 1.5);
      ell(c, 6, -47, 5, 5, "#592611");
    }
  } else if (kind === "kahwa") {
    // Cut glass cup, golden saffron tea and a silvered rim.
    rr(c, -29, -55, 58, 58, 9, "rgba(212,237,247,.36)", "#b7d7db");
    poly(c, [[-25, -43], [25, -43], [19, 0], [-19, 0]], grad(c, -43, 0, n > 1 ? "#e6a52c" : "#b7a044", "#704019"));
    ell(c, 0, -43, 25, 5, "#f1c759");
    line(c, [-20, -47, -17, -4], "rgba(255,255,255,.55)", 3);
    if (n > 1) { [[-8,-42],[2,-45],[11,-40]].forEach(([a,b]) => line(c,[a,b,a+7,b-8],"#bd3425",2)); }
    if (n > 2) { [[-13,-47],[-2,-49],[10,-46]].forEach(([a,b],i) => line(c,[a,b,a+7-i*2,b-4],"#f5ead0",3)); ell(c,19,-47,2,2,"#fff6d2"); }
  } else if (kind === "tilgud") {
    ell(c, 0, -2, 48, 11, "#8c5420"); ell(c, 0, -5, 45, 10, grad(c,-15,4,"#f0c36a","#9a5b22"));
    const count = n > 2 ? 3 : n > 1 ? 2 : 1;
    [[-23,-20],[0,-26],[23,-20]].slice(0,count).forEach(([a,b]) => { ell(c,a,b+2,17,15,"#733810"); ell(c,a,b,16,14,grad(c,b-14,b+12,n>1?"#c17a22":"#d99c42","#71350e")); ell(c,a-5,b-6,6,3,"rgba(255,226,150,.5)"); if(n>1) for(let i=0;i<8;i++) ell(c,a+Math.sin(i*5)*11,b+Math.cos(i*3)*8,1.3,1,"#fff1cc"); });
  } else if (kind === "plum_juice") {
    c.strokeStyle="#73446b"; c.lineWidth=7; c.beginPath(); c.arc(28,-29,14,-1.5,1.5); c.stroke();
    rr(c,-28,-57,56,60,9,"rgba(218,224,255,.3)","#b9c3e0");
    if(n>1){rr(c,-23,-44,46,42,6,grad(c,-44,-2,"#ac426f","#401c53"));ell(c,0,-44,22,4,"#d7778f");}
    if(n>2){ell(c,-20,-55,13,13,"#a53161");ell(c,-20,-55,9,9,"#f1ae67");ell(c,-20,-55,6,6,"#7c2857");for(let i=0;i<5;i++) line(c,[-20,-55,-20+Math.cos(i*1.25)*6,-55+Math.sin(i*1.25)*6],"#ffd08a",1.4);line(c,[5,-48,22,-74,29,-69],"#ef9740",5);[[4,-47],[12,-44],[18,-48]].forEach(([a,b])=>ell(c,a,b,2,2,"#28142a"));}
  } else if (kind === "fig_tart") {
    ell(c,0,-2,50,11,"#80618a"); ell(c,0,-5,47,9,"#d9c7a3");
    ell(c,0,-20,39,22,grad(c,-43,-1,n>1?"#e7a83c":"#f3d58b","#9a541f"));
    for(let i=0;i<12;i++){const a=i*Math.PI/6;ell(c,Math.cos(a)*39,-20+Math.sin(a)*20,3,4,"#f8d98b",a);}
    if(n>1){ell(c,0,-22,32,15,"#773151");[[0,-28],[-13,-20],[13,-20]].slice(0,n>2?3:1).forEach(([a,b])=>{ell(c,a,b,9,7,"#8f315d");ell(c,a,b,4,4,"#d88791");ell(c,a-2,b-2,2,2,"#f8c4a7");});}
    if(n>2){[[-23,-15],[23,-15]].forEach(([a,b])=>{ell(c,a,b,8,4,"#a96b31",-.4);line(c,[a-4,b,a+4,b],"#e4ad66",1.2);});line(c,[-26,-30,0,-37,25,-29],"rgba(255,220,112,.8)",3);}
  } else if (kind === "badam_doodh") {
    poly(c,[[-27,-54],[27,-54],[18,2],[-18,2]],grad(c,-54,2,"#e8b84b","#9e6e18")); ell(c,0,-54,27,7,"#fff0cf"); ell(c,0,-54,22,4.5,n>1?"#f5d797":"#fff0cf");
    if(n>1)[[-8,-55],[5,-53],[13,-56]].forEach(([a,b])=>ell(c,a,b,2,2,"#729443")); if(n>2)[[-11,-55],[2,-59],[13,-53]].forEach(([a,b])=>ell(c,a,b,4,2,"#c92342",-.5));
  } else if (kind === "shakarkandi") {
    poly(c,[[-43,-28],[43,-28],[29,2],[-29,2]],"#548b55"); const cube=n>1?"#d66a25":"#ed9a43"; [[-20,-30],[0,-31],[20,-30],[-10,-43],[10,-43]].slice(0,n>1?5:2).forEach(([a,b],i)=>rr(c,a-8,b-6,16,13,2,i===4?"#805078":cube));
    if(n>1)line(c,[-25,-37,0,-27,24,-39],"#713719",3); if(n>2)poly(c,[[20,-38],[37,-45],[33,-28]],"#7dbb48");
  } else if (kind === "tulsi_kadha") {
    poly(c,[[-27,-53],[27,-53],[18,2],[-18,2]],grad(c,-53,2,"#b76038","#713321")); ell(c,0,-53,27,7,"#713321"); ell(c,0,-53,22,4.5,n>1?"#a84d18":"#74401e");
    if(n>2){ell(c,-3,-58,13,4,"#49a44c",-.55);line(c,[-12,-57,7,-58],"#236b37",1.5);}
  } else if (kind === "malai_toast") {
    rr(c,-37,-37,74,37,5,grad(c,-37,1,n>1?"#b86425":"#dda04c","#7a3d20")); line(c,[-28,-30,-14,-34],"rgba(255,220,160,.55)",3);
    if(n>1){ell(c,-11,-41,17,9,"#fffdf2");ell(c,10,-40,17,10,"#fffdf2");} if(n>2)[[-12,-47],[5,-48],[16,-43]].forEach(([a,b])=>line(c,[a,b,a+6,b-4],"#bd2538",2));
  } else if (kind === "pahadi_tea") {
    c.strokeStyle="#b8d6ed";c.lineWidth=6;c.beginPath();c.arc(26,-29,13,-1.5,1.5);c.stroke(); rr(c,-28,-56,56,59,9,"rgba(225,243,255,.35)","#bddaf0");
    if(n>1){rr(c,-23,-43,46,41,6,grad(c,-43,-2,"#e7ac39","#9a4d18"));ell(c,0,-43,22,4,"#ffc85a");} if(n>2){ell(c,-16,-53,10,10,"#f4c63d");ell(c,-16,-53,7,7,"#fff0a0");line(c,[4,-31,12,-43,20,-31],"#d79b24",3);}
  } else if (kind === "brioche_knot") {
    [[-13,-27],[12,-27],[-2,-44]].forEach(([a,b])=>ell(c,a,b,20,14,grad(c,b-13,b+12,n>1?"#e39a3b":"#d18a36","#9c5716"),.6)); line(c,[-27,-40,-7,-49,16,-35],"rgba(255,235,180,.75)",3);
    if(n>2){[[0,-42],[16,-25]].forEach(([a,b])=>ell(c,a,b,2,2,"#608340"));[-15,20].forEach(a=>ell(c,a,-47,2.5,2,"#ed8d35"));}
  } else if (kind === "chai_tart") {
    poly(c,[[-42,-23],[-34,-37],[-27,-30],[-19,-40],[-10,-32],[0,-42],[10,-32],[20,-40],[28,-30],[36,-37],[42,-23],[31,0],[-31,0]],grad(c,-42,0,"#82441f","#462316")); ell(c,0,-23,32,11,"#d9a45c"); ell(c,0,-23,27,8,n>1?"#e6bc7b":"#c99452");
    if(n>2)poly(c,[[-3,-24],[-8,-29],[-6,-34],[0,-30],[6,-34],[8,-29],[3,-24],[0,-20]],"#fffaf0");
  } else if (kind === "palmiers") {
    ell(c,0,-4,49,11,"#d4dce6"); ell(c,0,-6,44,9,"#fffdf7"); [[-17,-29],[17,-29]].slice(0,n>1?2:1).forEach(([a,b])=>{ell(c,a,b,18,16,grad(c,b-15,b+15,"#efbd62","#a95d1c"),a<0?-.6:.6);ell(c,a,b,10,9,"#d68b37");ell(c,a,b,5,5,"#fffdf7");});
    if(n>2)for(let i=0;i<13;i++)ell(c,Math.sin(i*4)*34,-30+Math.cos(i*3)*10,1.4,1.4,"#fff");
  } else if (kind === "pear_galette") {
    ell(c,0,-22,42,22,grad(c,-44,0,"#e7b85e","#a85f25")); ell(c,0,-23,32,15,"#8f4b24");
    [[-20,-25],[-10,-34],[2,-36],[14,-32],[22,-22]].slice(0,n>1?5:2).forEach(([a,b])=>ell(c,a,b,9,15,n>1?"#eacb77":"#d5b96a",-.45)); if(n>2){[[-12,-24],[3,-28],[16,-22]].forEach(([a,b])=>ell(c,a,b,1.7,1.7,"#48271a"));line(c,[-25,-26,0,-18,25,-28],"#b66d24",2.5);}
  } else if (kind === "berry_pie") {
    poly(c,[[-39,-32],[25,-47],[40,-25],[34,-10],[15,0],[-8,3],[-31,-9]],grad(c,-47,3,"#efc36e","#aa6225"));
    for(let i=0;i<5;i++)line(c,[-29+i*14,-34+i*2,-24+i*14,-25+i*2],"#dc9a43",2); if(n>1)ell(c,-1,-29,8,5,"#4c1d58"); if(n>2){[-2,5,12].forEach((a)=>line(c,[a,-31,a+5,-23],"#51204f",2));}
  } else {
    // Gingerbread cookie on dark slate tray
    rr(c, -46, -5, 92, 10, 5, "#69768c", "#465061");
    const bodyCol = n > 1 ? "#9e5422" : "#e6bc84";
    const rimCol = n > 1 ? "#753912" : "#cca068";
    // Cookie base shadow + warm baked body
    [rimCol, bodyCol].forEach((col, idx) => {
      const oy = idx === 0 ? 2 : 0;
      line(c, [-32, -52 + oy, 32, -52 + oy], col, 18);
      line(c, [0, -45 + oy, -18, -9 + oy], col, 21);
      line(c, [0, -45 + oy, 18, -9 + oy], col, 21);
      line(c, [0, -60 + oy, 0, -35 + oy], col, 28);
      ell(c, 0, -76 + oy, 21, 20, col);
    });
    // Stage 3: royal icing squiggles, rosy cheeks, gumdrop buttons & bow tie
    if (n > 2) {
      [-7, 7].forEach((v) => { ell(c, v, -80, 3.2, 3.2, "#fff"); ell(c, v - 1, -81, 1, 1, "#3b2314"); });
      [-11, 11].forEach((v) => ell(c, v, -74, 3.5, 2, "rgba(235,85,105,.55)"));
      line(c, [-9, -71, 0, -63, 9, -71], "#fff", 3);
      [-1, 1].forEach((k) => {
        line(c, [k * 28, -58, k * 28, -46], "#fff", 3);
        line(c, [k * 21, -15, k * 11, -10], "#fff", 3);
      });
      poly(c, [[-8, -61], [8, -55], [8, -61], [-8, -55]], "#2e8b57");
      [-50, -38].forEach((v) => {
        ell(c, 0, v, 5, 5, "#d81e3c");
        ell(c, -1.5, v - 1.5, 1.5, 1.5, "rgba(255,255,255,.8)");
      });
    }
  }
  if (n >= 3 && ["kahwa", "tilgud", "plum_juice", "fig_tart", "badam_doodh", "shakarkandi", "tulsi_kadha", "malai_toast", "pahadi_tea", "brioche_knot", "chai_tart", "palmiers", "pear_galette", "berry_pie"].includes(kind)) {
    [-11, 0, 11].forEach((dx, i) => line(c, [dx, -58 - (i % 2) * 5, dx + 4, -72 - (i % 2) * 5, dx - 1, -84 - (i % 2) * 5], "rgba(255,250,238,.72)", 2.4));
  }
  c.restore();
}


