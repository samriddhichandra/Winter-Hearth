import { useEffect, useRef, useState } from "react";
import { RECIPES, KINDS, TAPRI, SEASONAL_KINDS, KITCHEN_UPGRADE_IDS, SLOTS, TS, TX, BX, BK, OUTFITS, DECOR, goalFor, clamp, SEATS, TUNE, SAVE_KEY, SAVE_VERSION, BADGES, LETTERS, rankFor, blankBank, loadBank, KX, KY, BATCH, PERCH } from "./constants.js";
import { ell, rr, poly, line, glow, grad, snowCap, bow, drawFood } from "./canvasPrimitives.js";
import { drawStars, drawLantern, drawBackground, drawStaticBackground, drawWorldStaticBackground, drawWorldDynamicBackground, drawVillageLife, drawHearth, drawGlint, drawIcicles, drawMotes, drawDiya, drawLounge, drawFestive, catPos, drawSpiral, drawJalebi, drawAlcove, drawChotuShelter, drawKadhai, drawFort, drawToyTrain, trainX, drawExpressParcel, drawKandeel, bug, drawGramophone, drawTapri, drawStallBack, drawCounter, drawRoof, drawPatang, drawStarTreat, drawComboDiyas, drawFootprint, drawVillageToys, TOY_SPOTS } from "./renderWorld.js";
import { createAudioEngine } from "./audio.js";
import { toggleItem } from "./cosmeticsData.js";
import { drawDecor } from "./cosmetics.js";
import { resetActiveOrder as clearActiveOrder, isPerfectHold } from "./engineMath.js";
import { drawVillager, drawGirl, drawReach, drawChaiWallah, drawMom, drawLittleBoy, drawCat, drawHouseboatCat, drawPanda, drawSnowman, drawCompanion } from "./renderCharacters.js";
import { normalizeWorldSave, getWorldCoinBonus, WORLDS } from "./worldsData.js";
import { drawStationStallSign } from "./renderStationWorld.js";
import { drawHouseboatForegroundCounter } from "./renderHouseboatInteriorWorld.js";

const INITIAL_UI = { own: {}, outfit: "santa", equippedOutfits: {}, equippedDecors: [], equippedCompanions: [], equippedToys: [], coins: 0, day: 1, station: 0, up: {}, letters: [], phase: "start", score: 0, combo: 0, time: 60, n: 0, cook: 0, kind: null, served: 0 };

export function useGameEngine(cv, setMuted) {
  const api = useRef({});
  const [ui, setUi] = useState(INITIAL_UI);
  useEffect(() => {
    const canvas = cv.current; if (!canvas) return; const c = canvas.getContext("2d"); if (!c) return; const bg = document.createElement("canvas");
    let station = 0, ripples = [], note = 0, beat = 0, W, H, s, ox, oy, raf, last = performance.now(), t = 0, tick = 0, staticTown = document.createElement("canvas");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const audioEngine = createAudioEngine({ onMutedChange: setMuted });
    const tone = (...args) => audioEngine.playTone(...args);
    const sizzle = (duration) => audioEngine.playSizzle(duration);
    const bells = () => audioEngine.playBells();
    const buzz = (p) => navigator.vibrate?.(p);
    const chime = () => { tone(1319, 0.25, 0, "triangle"); tone(1976, 0.4, 0.07); buzz(15); };
    const fresh = () => ({ phase: "start", score: 0, combo: 0, time: 60, n: 0, cook: 0, kind: null, served: 0, happy: 0, wave: 0, swirl: 0, star: 0, wishAt: 0, frenzy: 0, santaDue: false, santaTimed: false, perfect: false, meter: 0, gold: 0, brass: false, caught: null, card: 0, postAt: 4 + Math.floor(Math.random() * 4), panda: 0, pandaAt: 45 + Math.random() * 30, trainPass: -1, expressStarted: false, parcel: null, kandeels: [], moodPause: 0, batch: 8, plate: null, crispy: false, jal: null, love: null, clap: 0, flip: 0, pat: 0, lit: 0, toss: 0, tossAt: 0, lean: 0, flurry: 0, flurryAt: 70 - Math.random() * 25, sky: [], kiteSpin: 0, starTreats: [], footprints: [], goalDone: false, tapri: false, pull: 0, lastStall: null, spring: 0, magic: false, magicT: 0, juggle: 0, juggleAt: 0, swing: 0, count: 0, goldAt: 2 + Math.floor(Math.random() * 6), rushServed: 0, purr: 0, shake: 0, tips: 0, perf: 0, best: 0, chest: 0, reach: 0, cookMax: 1.6, hold: 0, pop: 0, spawn: 0.2, active: null, fly: null, queue: [], fx: [], toyReady: {}, toyFx: {} });
    let G = fresh(), nextId = 1, visualT = 0;
    let bank = loadBank(), saved = "", paused = false;
    Object.assign(bank, normalizeWorldSave(bank));
    audioEngine.setWorld(bank.activeWorld);
    const save = () => {
      const json = JSON.stringify({ ...bank, ...normalizeWorldSave(bank), version: SAVE_VERSION, ended: G.phase === "end" });
      if (json !== saved) try { localStorage.setItem(SAVE_KEY, (saved = json)); } catch { /* storage unavailable: play without saving */ }
    };
    const earn = (n) => { bank.coins += n; bank.life.coins += n; };
    const award = (id) => {
      if (bank.badges[id]) return;
      bank.badges[id] = true;
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.5, i * 0.09, "triangle", 0.07));
      G.fx.push({ x: 380, y: 260, vx: 0, vy: -20, life: 2.5, text: "Badge: " + BADGES.find((x) => x[0] === id)[1] + "!" });
    };
    let previousUiKey = "";
    const sync = () => {
      save();
      const next = { id: G.active, life: { ...bank.life, served: { ...bank.life.served } }, badges: { ...bank.badges }, tapri: G.tapri, magic: G.magic, sprinkling: G.magicT > 0, coins: bank.coins, day: bank.day, station, activeWorld: bank.activeWorld, unlockedWorlds: [...bank.unlockedWorlds], up: { ...bank.up }, own: { ...bank.own }, outfit: bank.outfit, equippedOutfits: { ...bank.equippedOutfits }, equippedDecors: [...bank.equippedDecors], equippedCompanions: [...bank.equippedCompanions], equippedToys: [...bank.equippedToys], candy: bank.candy, snowman: bank.snowman, tips: G.tips, perf: G.perf, best: G.best, chest: G.chest, letters: [...bank.letters], newLetter: G.newLetter || false, letterToast: G.letterToast || null, phase: G.phase, score: G.score, combo: G.combo, time: G.time, n: G.n, cook: G.cook, kind: G.kind, served: G.served, busy: G.hold > 0 || !!G.fly };
      const key = JSON.stringify(next);
      if (key !== previousUiKey) { previousUiKey = key; setUi(next); }
    };
    const burst = (x, y, num) => { for (let i = 0; i < num; i++) { const a = Math.random() * 6.3, v = 50 + Math.random() * 190; G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9, r: 3 + Math.random() * 6 }); } };
    const react = () => {
      G.spring = 0.7;
      const [ch, col] = { cocoa: ["♥", "#ffe1e6"], waffle: [null, "#f2b64a"], ginger: ["★", "#d98a45"], chestnut: [null, "#b56a35"], mulled: ["♥", "#ffc46b"] }[G.kind] || ["★", "#ffe08a"];
      for (let i = 0; i < 9; i++) G.fx.push({ shape: ch || "crumb", col, x: (G.tapri ? TX : BX) + (Math.random() - 0.5) * 70, y: 440, vx: (Math.random() - 0.5) * 120, vy: ch ? -50 - Math.random() * 50 : -90 - Math.random() * 90, g: ch ? 0 : 340, life: 0.9 + Math.random() * 0.5 });
      for (let i = 0; i < 24; i++) G.fx.push({ shape: "dust", x: (G.tapri ? (i % 2 ? TX - 52 : TX + 46) : i % 2 ? 361 : 479) + (Math.random() - 0.5) * 34, y: 480 + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 34, vy: -18 - Math.random() * 55, life: 1 + Math.random() });
    };
    const launch = () => { for (let i = 0; i < 3; i++) G.sky.push({ x: 90 + i * 230 + Math.random() * 90, y: 420 + i * 40, v: 38 + Math.random() * 18 }); };
    const brew = () => {
      G.lean = 1.2; if (G.pull > 0) return;
      G.pull = 2; audioEngine.playPour();
      const counterX = bank.activeWorld === "houseboat" ? 216 : TX;
      for (let i = 0; i < 16; i++) G.fx.push({ shape: "♥", col: i % 2 ? "#ffc46b" : "#ff9f7a", x: counterX + Math.random() * 60, y: 400 + Math.random() * 40, vx: 30 + Math.random() * 230, vy: -15 - Math.random() * 55, life: 1.5 + Math.random() * 1.5 });
    };
    const resetActiveOrder = (state) => Object.assign(state, clearActiveOrder(state));
    const drop = (v) => {
      if (v.id !== G.active) return;
      resetActiveOrder(G);
      choose(G.queue.find((q) => q !== v && !q.leaving && !q.served && q.x === q.tx));
      sync();
    };
    const waiting = () => G.queue.filter((v) => !v.leaving && !v.served && v.x === v.tx).sort((a, b) => a.mood - b.mood);
    const hasPet = (id) => bank.equippedCompanions.includes(id);
    const checkGoal = () => { const goal = goalFor(bank.day); if (!G.goalDone && G[goal.key] >= goal.need) { G.goalDone = true; G.flip = 1.5; launch(); if (hasPet("pet_red_panda")) { earn(2); G.score += 2; G.fx.push({ x: -390, y: 515, vx: 0, vy: -30, life: 1.8, text: "+2 Panda Goal Bonus" }); } } };
    const startSwirl = () => { if (!G.jal && !G.plate && !G.crispy) G.jal = { left: bank.up.upg_seasoned_kadhai ? 5.5 : 4, turn: 0, last: null, down: false, hiss: 0 }; };
    const finishSwirl = (ok) => {
      const full = G.batch >= BATCH; G.jal = null;
      if (ok) { G.crispy = true; burst(KX, 505, 40); G.fx.push({ x: 190, y: 310, vx: 0, vy: -30, life: 2.5, text: "★ Crispy Jalebi! 2x Coins" }); bells(); }
      if (full) { G.plate = G.crispy ? "crispy" : "plain"; G.crispy = false; G.batch = 0; chime(); }
    };
    const rescue = () => {
      const v = waiting()[0];
      if (!v || !G.plate || G.love) return;
      G.love = { k: 0, v, crispy: G.plate === "crispy" }; G.plate = null; v.served = true;
      drop(v);
      [659, 831, 988].forEach((f, i) => tone(f, 0.9, i * 0.12, "sine", 0.07)); sync();
    };
    const land = () => {
      const { v, crispy } = G.love, bonus = crispy ? 40 : 20;
      G.love = null; const worldBonus = bank.activeWorld === "houseboat" ? getWorldCoinBonus(bank.activeWorld) : 0; earn(15 + bonus + worldBonus); G.score += 15 + bonus + worldBonus; if (crispy && bank.up.upg_seasoned_kadhai) { earn(8); G.score += 8; G.fx.push({ x: KX, y: 420, vx: 0, vy: -30, life: 1.8, text: "+8 Crispy Kadhai" }); } if (crispy && bank.up.upg_saffron_syrup) G.queue.forEach((q) => { if (q !== v && !q.leaving && !q.served) q.mood = Math.min(1, q.mood + 0.15); }); if (crispy && hasPet("pet_arctic_fox")) { earn(3); G.score += 3; G.fx.push({ x: KX, y: 450, vx: 0, vy: -32, life: 1.8, text: "+3 Fox Jalebi Bonus" }); } G.served++; G.clap = 1.6; if (G.served % 5 === 0) G.santaDue = true;
      G.fx.push({ x: v.x, y: 380, vx: 0, vy: -45, life: 2.4, text: "+" + bonus + " Maa's Love" }, { x: v.x, y: 440, vx: 0, vy: -30, life: 1.8, text: "♥" });
      if (v.santa && v.next) { v.kind = v.next; v.next = null; v.served = false; v.mood = 1; }
      else { v.mood = 1; v.leaving = true; v.tx = v.tapri ? -520 : 1300; }
      checkGoal(); sync();
    };
    const swirlMove = (e) => {
      const j = G.jal; if (!j || !j.down) return;
      const centerX = bank.activeWorld === "houseboat" ? 216 : KX, centerY = bank.activeWorld === "houseboat" ? 428 : 505;
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - ox) / s - centerX, y = (e.clientY - r.top - oy) / s - centerY, a = Math.atan2(y, x);
      const radius = Math.hypot(x, y);
      if (radius >= 30 && radius <= 64 && j.last !== null) {
        const d = Math.abs(Math.atan2(Math.sin(a - j.last), Math.cos(a - j.last))); j.turn += d;
        j.hiss += d; if (j.hiss > 1.2) { j.hiss = 0; sizzle(0.25); tone(500 + j.turn * 90, 0.15, 0, "triangle", 0.04); }
        if (j.turn >= 9.42) finishSwirl(true);
      }
      j.last = radius >= 30 && radius <= 64 ? a : null;
    };
    const swirlUp = (e) => { if (G.jal) { G.jal.down = false; G.jal.last = null; } if (e?.pointerId != null && canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId); };
    canvas.addEventListener("pointermove", swirlMove); canvas.addEventListener("lostpointercapture", swirlUp); window.addEventListener("pointerup", swirlUp); window.addEventListener("pointercancel", swirlUp);
    const choose = (v) => {
      if (!v || G.hold > 0 || G.fly) return;
      if (G.kind !== v.kind) { G.magic = false; G.magicT = 0; G.n = 0; G.cook = 0; }
      G.active = v.id; G.kind = v.kind; G.tapri = !!v.tapri; if (v.tapri) G.lean = 1.2;
      if (bank.up.turbo && G.n === 0) { G.n = 1; G.pop = 1; }
      else if (bank.up.upg_kulhad_warmer && v.tapri && G.n === 0) { G.n = 1; G.pop = 1; }
      sync();
    };
    api.current = {
      reset: () => { try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing stored */ } bank = { ...blankBank(), ...normalizeWorldSave(null) }; saved = ""; G = fresh(); sync(); },
      unlockWorld: (worldId) => {
        const target = WORLDS.find((entry) => entry.id === worldId);
        if (!target || bank.unlockedWorlds.includes(worldId) || bank.coins < target.cost) return false;
        bank.coins -= target.cost; bank.unlockedWorlds = [...bank.unlockedWorlds, worldId]; sync(); return true;
      },
      selectWorld: (worldId) => {
        if (G.phase === "play" || !bank.unlockedWorlds.includes(worldId) || bank.activeWorld === worldId) return false;
        bank.activeWorld = worldId;
        audioEngine.setWorld(worldId);
        const sc = bg.getContext("2d"); if (sc) sc.clearRect(0, 0, bg.width, bg.height);
        resize(); sync(); return true;
      },
      lettersSeen: () => { G.newLetter = false; sync(); },
      pause: (on) => { paused = on; },
      isPaused: () => paused,
      exportPostcard: async (options = {}) => {
        const { exportPostcard } = await import("./postcardExport.js");
        exportPostcard({ ...options, W, H, s, ox, oy, time: G.time, t, day: bank.day, game: G, bank, bg, staticTown, audioEngine, goalFor, clamp, drawBackground, drawStaticBackground, drawToyTrain, drawVillageLife, drawGlint, drawPatang, drawAlcove, drawMom, drawKadhai, drawStallBack, drawGirl, drawCounter, drawHearth, drawRoof, drawIcicles, drawLantern, drawCat, drawMotes, drawFestive, drawLounge, drawComboDiyas, drawFort, drawLittleBoy, drawChotuShelter, drawVillager, BK, TX, BX, TS });
      },
      sprinkle: () => { if (G.n < 3 || G.magic || G.magicT > 0 || G.hold > 0 || G.fly) return; G.magicT = 1; G.reach = 1; [1568, 1760, 2093, 2349].forEach((f, i) => tone(f, 0.25, i * 0.2, "sine", 0.05)); sync(); },
      start: () => { if (G.phase === "end") bank.day++; G = { ...fresh(), phase: "play", newLetter: false }; bells(); sync(); },
      buy: (id, cost) => { if (bank.up[id] || bank.coins < cost) return; bank.coins -= cost; bank.up[id] = true; if (KITCHEN_UPGRADE_IDS.includes(id)) { const sc = staticTown.getContext("2d"); if (sc) { sc.clearRect(0, 0, staticTown.width, staticTown.height); resize(); } } bells(); sync(); },
      mute: () => audioEngine.toggleMute(),
      decor: (id) => {
        const had = bank.own[id];
        if (!toggleItem(bank, id)) return;
        if (!had) bells();
        sync();
      },
      step: (perfect) => {
        const v = G.queue.find((q) => q.id === G.active);
        if (G.phase !== "play" || !v || G.cook > 0 || G.hold > 0 || G.magicT > 0 || G.fly) return;
        if (G.n >= 3) { G.hold = 0.6; if (G.tapri || bank.activeWorld === "houseboat") brew(); G.brass = G.kind === "chai" && ((bank.life.served.chai || 0) + 1) % 10 === 0; G.holdKind = G.kind; G.happy = 1.3; v.served = true; chime(); sync(); return; }
        G.reach = 0.6;
        // Existing callers pass a boolean; elapsed-time callers can use upgrade-specific windows.
        const recipeTapri = bank.activeWorld === "houseboat" ? RECIPES[G.kind]?.stall !== "bakery" : G.tapri;
        const isPerfect = typeof perfect === "number" ? isPerfectHold(perfect, G.kind, recipeTapri, bank.up) : !!perfect;
        if (G.n === 1 && isPerfect && G.kind === "chai") { G.meter = 1.8; G.pull = 2; earn(8); G.score += 8; G.tips += 8; [880, 1175, 1480, 1760].forEach((f, i) => tone(f, 0.3, i * 0.14, "sine", 0.07)); sizzle(1.2); G.fx.push({ x: TX, y: 250, vx: 0, vy: -28, life: 2.2, text: "+8 Frothy Pull!" }); }
        if (G.n === 1) { G.perfect = !!isPerfect; if (isPerfect) { G.fx.push({ x: 380, y: 340, vx: 0, vy: -50, life: 1.4, text: "★ Perfect!" }); burst(G.tapri ? TX : BX, 450, 40); tone(1568, 0.4); tone(2093, 0.4, 0.1); if (hasPet("pet_snow_owl")) audioEngine.playOwlHoot(); } }
        if (G.n === 1) { G.cookMax = G.cook = bank.up.turbo ? 0.6 : 1.6; sizzle(G.cookMax); buzz(10); }
        else { G.n++; G.pop = 1; burst(G.tapri ? TX : BX, 440, 14); react(); chime(); }
        sync();
      },
    };
    const resize = () => {
      // Keep canvas memory and fill cost bounded on high-DPI displays.
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      const houseboat = bank.activeWorld === "houseboat";
      const mobile = W <= 700;
      // On phones, reserve less vertical room and let the cabin fill the view.
      // The room art is taller than the other worlds, so use its own scene fit.
      const avail = Math.max(1, H - (mobile ? 155 : 215));
      const worldHeight = houseboat && mobile ? 720 : 600;
      s = Math.min(W / (houseboat && mobile ? 980 : 1700), avail / worldHeight);
      ox = W / 2 - 200 * s;
      oy = houseboat && mobile ? Math.max(26, (avail - 650 * s) * 0.42) : avail - 660 * s + 10;
      [canvas, bg].forEach((el) => { el.width = W * d; el.height = H * d; });
      const b = bg.getContext("2d"); if (b) { b.setTransform(d, 0, 0, d, 0, 0); drawWorldStaticBackground(b, W, H, s, ox, oy, bank); }
      staticTown.width = W * d; staticTown.height = H * d;
      const sc = staticTown.getContext("2d"); if (!sc) return; sc.setTransform(d, 0, 0, d, 0, 0);
      const left = -ox / s, right = (W - ox) / s;
      sc.save(); sc.translate(ox, oy); sc.scale(s, s);
      if (bank.activeWorld !== "station" && bank.activeWorld !== "dallake" && bank.activeWorld !== "houseboat") drawToyTrain(sc, 0, left, right, false, true);
      sc.restore();
      c.setTransform(d, 0, 0, d, 0, 0);
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
    const down = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        audioEngine.resume();
        const sx = (px - ox) / s, sy = (py - oy) / s;
        const kiteX = -225 + Math.sin(t * 0.72) * 34, kiteY = 105 + Math.sin(t * 1.25) * 13;
        if (Math.hypot(sx - kiteX, sy - kiteY) < 42) {
          G.kiteSpin = 1;
          for (let i = 0; i < 3; i++) G.starTreats.push({ x: kiteX + (i - 1) * 22, y: kiteY + 30, vy: 22 + i * 4, phase: i * 2.1, active: true });
          tone(1175, 0.3, 0, "triangle"); tone(1568, 0.45, 0.08, "sine", 0.06); return;
        }
        const treatIndex = G.starTreats.findIndex((star) => star.active && Math.hypot(sx - star.x, sy - star.y) < 25);
        if (treatIndex >= 0) { G.starTreats[treatIndex].active = false; earn(5); G.score += 5; G.fx.push({ x: sx, y: sy, vx: 0, vy: -35, life: 1.6, text: "+5 Kite Treat" }); burst(sx, sy, 14); tone(1319, 0.25, 0, "triangle"); tone(1760, 0.35, 0.06, "sine", 0.055); sync(); return; }
      if (G.phase === "play") {
        const toys = bank.equippedToys;
        const propHits = Object.entries(TOY_SPOTS).map(([id, p]) => [id, p.x, p.y, p.r]);
        const prop = propHits.find(([id, x, y, radius]) => toys.includes(id) && Math.hypot(sx - x, sy - y) < radius);
        if (prop) {
          const [id, x, y] = prop, ready = G.toyReady[id] || 0;
          if (t >= ready) {
            if (id === "toy_chai_samovar") { G.toyReady[id] = t + 15; G.toyFx[id] = 2; waiting().forEach((v) => { v.mood = Math.min(1, v.mood + 0.08); }); G.moodPause = Math.max(G.moodPause, 1.2); for (let i = 0; i < 8; i++) G.fx.push({ x: x + Math.random()*24, y: y - 15, vx: (Math.random()-.5)*12, vy: -30-Math.random()*22, life: 1.5, text: "·" }); tone(587, 0.4, 0, "sine", 0.04); tone(784, 0.55, 0.15, "sine", 0.035); }
            if (id === "toy_wind_chimes") { G.toyReady[id] = t + 5; G.toyFx[id] = 1.6; waiting().forEach((v) => { if (Math.abs(v.x-x) < 460) v.mood = Math.min(1, v.mood + 0.06); }); audioEngine.playWindChimes(); }
            if (id === "toy_snow_cannon") { G.toyReady[id] = t + 6; G.toyFx[id] = 1.3; G.juggle = 2.5; G.wave = 1.3; tone(240,0.12,0,"triangle",0.045); tone(180,0.18,0.1,"triangle",0.035); for (let i=0;i<16;i++) G.fx.push({ shape:"dust", col:"#eaf7ff", x:x+10+Math.random()*48, y:y-32+Math.random()*28, vx:(Math.random()-.5)*90, vy:-55-Math.random()*65, life:1.1 }); G.fx.push({ x, y:y-72, vx:0, vy:-32, life:1.7, text:"Chotu cheers!" }); }
            if (id === "toy_sky_lanterns") { G.toyReady[id] = t + 8; G.toyFx[id] = 1.5; G.kandeels.push({ x, y: y - 27, v: 55, phase: Math.random()*5 }); audioEngine.playLanternLaunch(); }
            sync();
          }
          return;
        }
        if (G.envelope && Math.abs(sx - 245) < 32 && Math.abs(sy - 495) < 25) {
          const letter = LETTERS.find((item) => item.id === G.envelope);
          if (letter) { bank.letters = [...bank.letters, letter.id]; earn(15); G.score += 15; G.newLetter = true; G.letterToast = { ...letter, left: 4 }; G.envelope = null; [988, 1319, 1760].forEach((f, i) => tone(f, 0.45, i * 0.11, "sine", 0.045)); sync(); }
          return;
        }
        if (G.parcel && Math.hypot(sx - (G.parcel.x + Math.sin(t * 2.3) * 10), sy - G.parcel.y) < 42) {
          const { x, y } = G.parcel; G.parcel = null; burst(x, y, 44); earn(25); G.score += 25; G.gold = Math.max(G.gold, 8); G.moodPause = 8;
          for (let i = 0; i < 4; i++) G.kandeels.push({ x: x - 90 + i * 60, y: y - 15, v: 42 + i * 5, phase: i * 1.7 });
          G.fx.push({ x, y: y - 28, vx: 0, vy: -35, life: 2.8, text: "★ Express Blessing! +25 coins" }); bells(); sync(); return;
        }
        if (Math.hypot(px - W * 0.86, py - H * 0.11) < 42) { if (t > G.wishAt) { G.wishAt = t + 8; G.star = 1.2; earn(3); G.score += 3; G.fx.push({ x: (px - ox) / s - 40, y: (py - oy) / s + 50, vx: 0, vy: -30, life: 1.6, text: "+3 Wish Coins" }); bells(); sync(); } return; }
        const bx = 680 - (680 - sx) / BK, by = 645 - (645 - sy) / BK;
        const found = G.combo >= 3 ? PERCH.concat(PERCH).findIndex((_, i) => Math.hypot(sx - bug(i, t)[0], sy - bug(i, t)[1]) < 22) : -1;
        const lucky = found >= 0 ? waiting().sort((a, b) => Math.hypot(a.x - sx, 680 - sy) - Math.hypot(b.x - sx, 680 - sy))[0] : null;
        if (found >= 0 && lucky) { G.caught = { v: lucky, left: 1.6 }; lucky.mood = Math.min(1, lucky.mood + 0.2); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.8, i * 0.06, "triangle", 0.05)); return; }
        if (sx > -35 && sx < 20 && sy > 370 && sy < 455) { station = audioEngine.setStation((station + 1) % 3); note = 0; sync(); tone(660, 0.2); return; }
        if (G.panda > 0 && Math.hypot(sx + 180, sy - 155) < 36) { G.panda = 0; earn(10); G.score += 10; for (let i = 0; i < 14; i++) G.fx.push({ shape: "★", col: "#d98a45", x: -180 + Math.random() * 60, y: 170, vx: Math.random() * 90 - 20, vy: -60 - Math.random() * 80, g: 260, life: 1.6 }); G.fx.push({ x: -180, y: 130, vx: 0, vy: -30, life: 1.6, text: "+10" }); bells(); sync(); return; }
        const rail = trainX(t, -ox / s, (W - ox) / s), pass = Math.floor(t / 20);
        if (rail !== null && sx > rail - 160 && sx < rail + 35 && sy > 100 && sy < 155 && G.trainPass !== pass) { G.trainPass = pass; earn(5); G.score += 5; G.fx.push({ x: sx, y: 110, vx: 0, vy: -25, life: 1.6, text: "+5 Train Wish" }); bells(); sync(); return; }
        const houseboat = bank.activeWorld === "houseboat";
        const jalebiX = houseboat ? 216 : KX, jalebiY = houseboat ? 428 : 505;
        const swirlRadius = Math.hypot(sx - jalebiX, sy - jalebiY);
        if (G.jal && swirlRadius >= 30 && swirlRadius <= 64) { G.jal.down = true; G.jal.last = Math.atan2(sy - jalebiY, sx - jalebiX); canvas.setPointerCapture(e.pointerId); return; }
        if (G.plate && (houseboat ? sx > 176 && sx < 256 && sy > 455 && sy < 500 : sx > 60 && sx < 130 && sy > 560 && sy < 600)) { rescue(); return; }
        if (houseboat ? sx > 170 && sx < 262 && sy > 400 && sy < 455 : sx > 52 && sx < 138 && sy > 480 && sy < 545) { startSwirl(); return; }
        if (sx > -410 && sx < -290 && sy > 570 && sy < 650) { if (t > G.tossAt) { G.tossAt = t + 8; G.toss = 1.1; earn(2); G.score += 2; tone(880, 0.3, 0, "triangle"); sync(); } return; }
        const cat = catPos(t);
        const petSpots = [["pet_red_panda", -390, 612], ["pet_himalayan_pup", 70, 620], ["pet_snow_owl", 455, 195], ["pet_arctic_fox", 115, 490]];
        const pet = petSpots.find(([id, x, y]) => hasPet(id) && Math.hypot(sx-x, sy-y) < 38);
        if (pet) { const [id,x,y] = pet; G.fx.push({ x, y:y-25, vx:0, vy:-28, life:1.2, text:"♥" }); if (id === "pet_himalayan_pup") audioEngine.playPupBark(); if (id === "pet_snow_owl") audioEngine.playOwlHoot(); G.purr = 0.8; sync(); return; }
        if (Math.abs(sx - cat.x) < 42 && Math.abs(sy - cat.y) < 34) {
          if (G.purr <= 0) { G.purr = 2; if (++bank.life.cats >= 5) award("cat"); sync(); for (let i = 0; i < 26; i++) tone(72, 0.06, i * 0.07, "sawtooth", i % 8 < 4 ? 0.07 : 0.04); ["z", "♪", "Z"].forEach((text, i) => G.fx.push({ x: 504 + i * 25, y: 450 - i * 22, vx: -8, vy: -28, life: 1.2 + i * 0.3, text })); buzz([20, 30, 20, 30, 20]); }
          return;
        }
        if (bank.snowman && sx > 500 && sx < 560 && sy > 555 && sy < 680) {
          if (t > G.juggleAt) { G.juggleAt = t + 10; G.juggle = 2.5; earn(2); G.score += 2; G.fx.push({ x: 530, y: 520, vx: 0, vy: -40, life: 1.5, text: "+2" }); bells(); sync(); }
          return;
        }
        if (bx > 530 && bx < 580 && by > 245 && by < 310) { G.swing = 2; [523, 659, 784].forEach((f, i) => tone(f, 1, i * 0.08, "triangle", 0.07)); return; }
        if (bx > 310 && bx < 450 && by > 270 && by < 475) { G.wave = 1.5; G.fx.push({ x: 450, y: 320, vx: 0, vy: -60, life: 1.4, text: "♥" }); tone(988); return; }
        if (bx > 180 && bx < 255 && by > 380 && by < 490) { G.swirl = 2.2; tone(392, 0.6, 0, "triangle"); return; }
      }
      const x = (e.clientX - r.left - ox) / s, y = (e.clientY - r.top - oy) / s;
      const v = G.queue.find((q) => {
        const lx = q.tapri ? q.x + (x - q.x) / TS : x, ly = q.tapri ? 680 + (y - 690) / TS : y;
        return !q.leaving && !q.served && Math.abs(lx - q.x) < 65 && ly > 290 && ly < 690 && Math.abs(q.x - q.tx) < 2;
      });
      if (v) choose(v);
      else if (G.phase === "play" && ((x > -535 && x < -475 && y > 610 && y < 685) || (x > -280 && x < 0 && ((y > 445 && y < 478) || (y > 625 && y < 662))))) {
        for (let i = 0; i < 28; i++) G.fx.push({ shape: "dust", swirl: true, x, y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 110, life: 0.8 + Math.random() });
        sizzle(0.5); tone(1568, 0.3, 0, "triangle", 0.05); tone(2093, 0.4, 0.08, "sine", 0.04);
      }
      else if (G.phase === "play" && x > -290 && x < 10 && y > 170 && y < 645) brew();
      else if (!(x > -650 && x < 690 && y > 68 && y < 645)) { if (ripples.length >= 12) ripples.shift(); ripples.push({ x: px, y: py, age: 0, ground: y > 540 }); tone(1760 + Math.random() * 600, 0.25, 0, "sine", 0.025); }
    };
    canvas.addEventListener("pointerdown", down);

    let lastPaint = 0;
    const frame = (now) => {
      if (document.hidden) { last = now; raf = requestAnimationFrame(frame); return; }
      raf = requestAnimationFrame(frame);
      if (now - lastPaint < 1000 / 30) return;
      lastPaint = now;
      const elapsed = Math.min((now - last) / 1000, 0.05); last = now; const dt = paused ? 0 : elapsed; if (!paused) { t += dt; visualT += dt; }
      if (!W || !H) return;
      if (G.phase === "start" && !paused) G.wave = 1;
      if (!paused && G.kiteSpin > 0) G.kiteSpin = Math.max(0, G.kiteSpin - dt * 2.5);
      if (!paused) {
        G.starTreats.forEach((star) => { if (star.active) { star.y += star.vy * dt; star.x += Math.sin(t * 1.4 + star.phase) * 8 * dt; } });
        G.starTreats = G.starTreats.filter((star) => star.active && star.y < 720);
        G.footprints.forEach((fp) => { fp.age += dt; fp.x += fp.vx * dt; });
        G.footprints = G.footprints.filter((fp) => fp.age < 3);
      }
      if (G.phase === "play" && !paused) {
        Object.keys(G.toyFx).forEach((id) => { G.toyFx[id] = Math.max(0, G.toyFx[id] - dt); });
        G.lean -= dt; G.meter -= dt; G.gold -= dt; G.card -= dt; G.panda -= dt; if (G.caught && (G.caught.left -= dt) <= 0) G.caught = null;
        G.moodPause = Math.max(0, G.moodPause - dt);
        if (!G.expressStarted && G.time <= 45) { G.expressStarted = true; G.parcel = { x: 290, y: 150, age: 0 }; audioEngine.playWhistle(); }
        if (G.parcel) { G.parcel.age += dt; G.parcel.y = 150 + Math.min(1, G.parcel.age / 5) * 420; if (G.parcel.age >= 5) G.parcel = null; }
        G.kandeels.forEach((lantern) => { lantern.y = Math.max(118, lantern.y - lantern.v * dt); }); G.kandeels = G.kandeels.filter((lantern) => lantern.y > 118);
        if (G.time <= G.pandaAt) { G.panda = 6; G.pandaAt = G.time - 35; } G.clap -= dt; G.flip -= dt; G.pat -= dt;
        if (G.toss > 0) { G.toss -= dt; if (G.toss <= 0.35 && G.toss + dt > 0.35) { burst(-410, 430, 26); bells(); G.fx.push({ x: -410, y: 420, vx: 0, vy: -35, life: 1.4, text: "+2" }); } }
        if (!G.plate && !G.love && G.batch < BATCH) { G.batch += dt; if (G.batch >= BATCH) { if (G.crispy) finishSwirl(false); else if (!G.jal) startSwirl(); } }
        if (G.jal) { G.jal.left -= dt; if (G.jal.left <= 0) finishSwirl(false); }
        if (G.plate && !G.jal && waiting()[0]?.mood < 0.35) rescue();
        if (G.love) { G.love.k += dt * 1.4; if (G.love.k >= 1) land(); } G.flurry -= dt;
        if (G.time <= G.flurryAt) { G.flurry = 10; G.flurryAt = G.time - 28 - Math.random() * 12; G.fx.push({ x: 380, y: 150, vx: 0, vy: -10, life: 2.5, text: "Snow flurry!" }); }
        G.queue.forEach((v) => {
          v.cold = G.flurry > 0;
          if (v.sit == null || v.x !== v.tx) return;
          v.seated = (v.seated || 0) + dt;
          if (v.seated > 4) { v.sit = null; v.tx = -520; }
        });
        const pair = G.queue.filter((v) => v.sit != null && v.seated > 0);
        if (pair.length === 2 && pair.some((v) => !v.paired)) { pair.forEach((v) => (v.paired = true)); earn(8); G.score += 8; G.tips += 8; G.fx.push({ x: -288, y: 480, vx: 0, vy: -35, life: 2.5, text: "♥ Sukoon +8" }); burst(-288, 560, 22); bells(); }
        G.pull -= dt; G.spring -= dt; G.juggle -= dt; G.swing -= dt * 0.8;
        if (G.magicT > 0) { G.magicT -= dt; if (G.magicT <= 0) { G.magicT = 0; G.magic = true; burst(G.tapri ? TX : BX, 440, 20); react(); chime(); sync(); } }
        G.purr -= dt; G.shake = Math.max(0, G.shake - dt);
        beat -= dt; if (beat <= 0) {
          beat = [0.42, 0.3, 0.25][station]; const i = note++;
          audioEngine.playStationBeat(station, i);
        }
        G.time -= dt; G.spawn -= dt * (G.time <= 20 ? 2 : 1); G.happy -= dt; G.wave -= dt; G.swirl -= dt; G.star -= dt; G.frenzy = Math.max(0, G.frenzy - dt);
        if (!G.santaTimed && G.time <= 55) G.santaTimed = G.santaDue = true; G.reach -= dt; G.pop = Math.max(0, G.pop - dt * 4);
        const houseboat = bank.activeWorld === "houseboat";
        const free = (houseboat ? [755, 900, 1045] : SLOTS).filter((x) => !G.queue.some((q) => q.tx === x)), bake = free.find((x) => x > 0), chaiSpot = free.find((x) => x < 100);
        if (G.santaDue && bake !== undefined && !G.queue.some((q) => q.santa)) {
          const a = Math.floor(Math.random() * KINDS.length);
          G.queue.push({ id: nextId++, santa: true, kind: KINDS[a], next: KINDS[(a + 1) % KINDS.length], x: 1250, tx: bake, mood: 1 }); G.santaDue = false; G.spawn = 4; bells();
        } else if (G.spawn <= 0 && free.length) {
          const n = ++G.count, carolers = n % 8 === 0, gold = n === G.goldAt, post = n === G.postAt, critter = !carolers && !gold && Math.random() < 0.15;
          const tapri = !houseboat && !post && chaiSpot !== undefined && (bake === undefined || (!carolers && !critter && Math.random() < 0.4));
          const seasonalUnlocked = bank.day >= 3 || KITCHEN_UPGRADE_IDS.some((id) => bank.up[id]);
          const menu = tapri ? [...TAPRI, ...(seasonalUnlocked ? SEASONAL_KINDS.filter((kind) => RECIPES[kind].stall === "tapri" || RECIPES[kind].stall === "chai") : [])] : critter ? ["waffle", "ginger"] : [...KINDS, ...(seasonalUnlocked ? SEASONAL_KINDS.filter((kind) => RECIPES[kind].stall === "bakery") : [])];
          const kind = houseboat ? Object.keys(RECIPES)[Math.floor(Math.random() * Object.keys(RECIPES).length)] : menu[Math.floor(Math.random() * menu.length)];
          G.queue.push({ id: nextId++, gold, post, critter: critter && !tapri, carolers: carolers && !tapri, tapri, kind, x: tapri ? -520 : 1250, tx: tapri ? chaiSpot : bake, mood: 1 }); G.spawn = 4;
        }
        if (G.cook > 0) { G.cook -= dt * (station === 2 ? 1.15 : 1); if (G.cook <= 0) { G.cook = 0; G.n = 2; G.pop = 1; burst(G.tapri ? TX : BX, 440, 18); react(); chime(); sync(); } }
        if (G.hold > 0) { G.hold -= dt; if (G.hold <= 0) { const v = G.queue.find((q) => q.id === G.active); if (v) G.fly = { k: 0, v }; sync(); } }
        if (G.fly) {
          G.fly.k += dt * 2;
          if (G.fly.k >= 1) {
            const v = G.fly.v; G.combo = v.mood > 0.4 ? G.combo + 1 : 1;
            G.best = Math.max(G.best, G.combo);
            if (G.combo >= 3) G.shake = 0.35;
            if (G.combo === 3 || G.combo % 5 === 0) { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.7, i * 0.05, "triangle", 0.06)); bells(); buzz([30, 40, 60]); }
            const tip = (v.mood > 0.5 ? 5 : 0) * (G.time <= 20 ? 2 : 1) * (G.magic ? 2 : 1) * (G.gold > 0 ? 2 : 1), base = RECIPES[G.holdKind]?.base || 15;
            const recipeTapri = RECIPES[G.holdKind]?.stall !== "bakery";
            const samovarOrder = v.tapri || (bank.activeWorld === "houseboat" && recipeTapri);
            const bakeryOrder = v.tapri ? false : bank.activeWorld === "houseboat" ? !recipeTapri : true;
            const coins = (base + (Math.min(G.combo, 5) - 1) * 5 + (bank.up.lights ? 5 : 0) + (G.magic && bank.up.upg_gold_star_shaker ? 6 : 0) + (samovarOrder && bank.up.upg_copper_samovar ? 3 : 0) + (bakeryOrder && bank.up.upg_stone_hearth_oven ? 4 : 0)) * (G.frenzy > 0 ? 2 : 1) + getWorldCoinBonus(bank.activeWorld);
            const perf = G.perfect ? 5 : 0; G.perfect = false;
            if (perf) { G.fx.push({ x: v.x, y: 500, vx: 0, vy: -45, life: 1.8, text: "+5 Perfect" }); burst(v.x, 450, 30); }
            G.score += perf; earn(perf);
            if (tip) G.fx.push({ x: v.x, y: 440, vx: 0, vy: -55, life: 1.8, text: "+" + tip + " Tip" });
            G.tips += tip; G.perf += perf; G.magic = false;
            bank.life.served[G.holdKind] = (bank.life.served[G.holdKind] || 0) + 1;
            const extra = (n, label, y) => { earn(n); G.score += n; G.fx.push({ x: v.x, y, vx: 0, vy: -40, life: 2.2, text: "+" + n + " " + label }); burst(v.x, 500, 30); };
            if ((G.holdKind === "chai" || G.holdKind === "bunmaska") && (G.time <= 20 || v.mood > 0.6)) { extra(5, "Sukoon Tip", 345); G.tips += 5; }
            const stall = v.tapri ? "tapri" : "bakery";
            if (G.lastStall && G.lastStall !== stall) { extra(10, "Chai-Bakery Synergy!", 260); G.queue.forEach((q) => { if (q !== v && !q.leaving) q.mood = Math.min(1, q.mood + 0.2); }); }
            G.lastStall = stall; G.clap = 1.5;
            if (G.brass) { G.brass = false; extra(25, "Golden Kulhad!", 200); G.tips += 25; [294, 440, 587, 880].forEach((f, i) => { tone(f, 1.6, i * 0.09, "sawtooth", 0.025); tone(f * 1.006, 1.6, i * 0.09, "triangle", 0.04); }); }
            if (v.post) { extra(35, "Letter", 170); G.card = 5; }
            if (G.combo === 5) { G.gold = 12; G.fx.push({ x: 300, y: 90, vx: 0, vy: -8, life: 3, text: "✨ Golden Snowfall Miracle" }); }
            if (v.critter) extra(15, "Critter Charm", 320);
            if (v.gold && v.mood >= 0.6) { extra(25, "VIP Tip", 290); G.tips += 25; }
            if (v.carolers) { G.queue.forEach((q) => { if (q !== v && !q.leaving) q.mood = 1; }); [[523, 659, 784], [587, 698, 880], [523, 659, 784, 1047]].forEach((chord, i) => chord.forEach((f) => tone(f, 1, i, "triangle", 0.045))); }
            if (G.combo >= 5) award("combo");
            if (G.combo === 5) launch();
            checkGoal();
            if (G.flurry > 0 && ["cocoa", "mulled", "chai"].includes(G.holdKind)) { extra(3, "Cozy Shelter", 230); G.tips += 3; }
            if (G.time <= 20 && ++G.rushServed >= 4) award("rush");
            G.score += coins + tip; earn(coins + tip); G.served++; checkGoal(); const letterMultiplier = WORLDS.find((world) => world.id === bank.activeWorld)?.letterMultiplier || 1; if (v.mood > 0.75 && !G.envelope && bank.letters.length < LETTERS.length && Math.random() < Math.min(1, (0.35 + (hasPet("pet_snow_owl") ? 0.15 : 0) + (bank.up.upg_gold_star_shaker ? 0.15 : 0)) * letterMultiplier)) G.envelope = LETTERS.find((item) => !bank.letters.includes(item.id))?.id || null; if (G.served % 5 === 0) G.santaDue = true;
            const again = v.santa && v.next;
            if (again) { v.kind = v.next; v.next = null; v.served = false; v.mood = Math.min(1, v.mood + 0.35); }
            else {
              v.leaving = true; v.tx = v.tapri ? -520 : 1300; G.footprints.push({ x: v.x, y: 665, age: 0, vx: v.tapri ? -26 : 26 });
              const seat = [0, 1].find((n) => !G.queue.some((q) => q.sit === n));
              if (v.tapri && seat !== undefined && Math.random() < 0.5) { v.sit = seat; v.seated = 0; v.tx = SEATS[seat]; }
            }
            if (v.santa && !again) { if (++bank.life.santas >= 3) award("santa"); G.score += 40; earn(40); G.frenzy = 10; G.fx.push({ x: 640, y: 260, vx: 0, vy: -30, life: 2.5, text: "+40 Santa Bonus!" }); bells(); }
            G.fx.push({ x: v.x, y: 380, vx: 0, vy: -70, life: 1.5, text: "+" + coins + " Coins" });
            burst(v.x, 500, 36); bells(); resetActiveOrder(G); if (again) choose(v); sync();
          }
        }
        G.queue.forEach((v) => {
          v.x += Math.sign(v.tx - v.x) * Math.min(Math.abs(v.tx - v.x), (v.critter ? 520 : 260) * dt);
          v.active = v.id === G.active;
          if (!G.moodPause && !v.leaving && !v.served && v.x === v.tx) { v.mood -= dt / ((bank.up.whip ? 42 : 30) * (v.santa ? 1.7 : 1) * (WORLDS.find((world) => world.id === bank.activeWorld)?.patienceMultiplier || 1)) * (hasPet("pet_himalayan_pup") ? 0.92 : 1); if (v.mood <= 0) { v.leaving = true; v.tx = v.tapri ? -520 : 1300; G.footprints.push({ x: v.x, y: 665, age: 0, vx: v.tapri ? -26 : 26 }); G.combo = 0; tone(220, 0.4); drop(v); } }
        });
        G.queue = G.queue.filter((v) => !(v.leaving && v.sit == null && v.x === v.tx));
        if (G.active === null) choose(G.queue.find((v) => !v.leaving && !v.served && v.x === v.tx));
        if (G.time <= 0) { G.time = 0; G.phase = "end"; const goal = goalFor(bank.day); if (G[goal.key] >= goal.need) { G.chest = 30; earn(30); } bells(); sync(); }
        tick += dt; if (tick >= 0.2) { tick = 0; sync(); }
      }
      if (G.phase !== "play") G.gold = 0;
      const renderT = paused ? visualT : t;
      const hour = clamp((64 - G.time) / 8) + clamp((34 - G.time) / 8);
      if (bank.activeWorld === "station" || bank.activeWorld === "dallake" || bank.activeWorld === "houseboat") {
        c.drawImage(bg, 0, 0, W, H);
        drawWorldDynamicBackground(c, W, H, s, ox, oy, hour, renderT, bank);
      } else {
        drawWorldDynamicBackground(c, W, H, s, ox, oy, hour, renderT, bank);
        c.drawImage(bg, 0, 0, W, H);
      }
      if (bank.activeWorld === "station") {
        // The station world art ends above the viewport bottom; cover the exposed canvas with snow.
        const snowline = Math.max(0, oy + 760 * s);
        const snow = c.createLinearGradient(0, snowline, 0, H);
        snow.addColorStop(0, "#f7fbff");
        snow.addColorStop(1, "#dceafb");
        c.fillStyle = snow;
        c.fillRect(0, snowline, W, H - snowline);
      }
      c.fillStyle = hour < 1 ? `rgba(255,170,80,${0.1 * (1 - hour)})` : `rgba(12,16,60,${0.16 * (hour - 1)})`; c.fillRect(0, 0, W, H);
      const left = -ox / s, right = (W - ox) / s;
      c.save(); c.translate(ox, oy); c.scale(s, s);
      c.drawImage(staticTown, 0, 0, W, H);
      if (bank.activeWorld !== "houseboat") drawDecor(c, renderT, bank.equippedDecors);
      if (bank.candy && bank.activeWorld !== "station" && bank.activeWorld !== "dallake" && bank.activeWorld !== "houseboat") drawStallBack(c, true);
      if (bank.snowman && bank.activeWorld !== "houseboat") drawSnowman(c, renderT, G.queue.some((q) => q.santa && !q.leaving), G.juggle > 0);
      if (bank.activeWorld !== "houseboat") {
        const patang = drawPatang(c, renderT, G.kiteSpin > 0 ? 1 - G.kiteSpin : 0);
        c.save(); c.strokeStyle = "rgba(255,245,220,.45)"; c.lineWidth = 1; c.beginPath(); c.moveTo(patang.x, patang.y + 30); c.quadraticCurveTo(-330, 380, -349, 554); c.stroke(); c.restore();
      }
      if (bank.activeWorld !== "station" && bank.activeWorld !== "dallake" && bank.activeWorld !== "houseboat") drawToyTrain(c, renderT, left, right, !!G.parcel, false);
      if (bank.activeWorld !== "station" && bank.activeWorld !== "dallake" && bank.activeWorld !== "houseboat") drawVillageLife(c, renderT, left - 50, right + 50);
      for (let i = 0; i < 80; i++) { const x = left + ((i * 137.5) % (right - left)); drawGlint(c, x, 552 + ((i * 53) % 140), t, x * 0.012 + (i % 3)); }
      c.restore();
      const snow = (num, r, speed, alpha) => {
        c.fillStyle = G.gold > 0 ? `rgba(255,205,70,${Math.min(1, alpha + 0.3)})` : `rgba(255,255,255,${alpha})`;
        c.beginPath();
        for (let i = 0; i < num; i++) { const x = (i * 97.3 + Math.sin(t + i) * 18 + W) % W, y = (i * 61.7 + t * speed) % H; c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
        c.fill();
      };
      snow(bank.day % 3 === 0 ? 80 : 60, 1.5, 22, 0.55);
      c.save(); c.translate(ox, oy); c.scale(s, s);
      if (!still && G.shake > 0) c.translate(Math.sin(t * 70) * G.shake * 14, Math.cos(t * 55) * G.shake * 9);
      G.outfit = bank.outfit; G.outfits = bank.equippedOutfits; G.up = bank.up;
      const shifted = (dx, fn) => { c.save(); c.translate(dx, 0); fn(); c.restore(); };
      drawExpressParcel(c, renderT, G.parcel); G.kandeels.forEach((lantern) => drawKandeel(c, renderT, lantern));
      const houseboat = bank.activeWorld === "houseboat";
      const bakery = (fn) => { c.save(); c.translate(680, 645); c.scale(BK, BK); c.translate(-680, -645); fn(); c.restore(); };
      if (G.frenzy > 0) glow(c, 380, 340, 420, `rgba(255,205,80,${0.45 + 0.15 * Math.sin(t * 8)})`);
      const baker = G.tapri ? { ...G, hold: 0, reach: 0, cook: 0, n: 0 } : G;
      G.sky.forEach((l) => {
        l.y = Math.max(118, l.y - l.v * dt); const x = l.x + Math.sin(t + l.v) * 14;
        glow(c, x, l.y, 55, "rgba(255,150,40,.8)"); poly(c, [[x - 14, l.y - 20], [x + 14, l.y - 20], [x + 19, l.y + 14], [x - 19, l.y + 14]], "#ffa83d"); ell(c, x, l.y + 8, 7, 9, "#ffe9a0");
        for (let i = 1; i < 7; i++) ell(c, x + Math.sin(t * 4 + i) * 6, l.y + 16 + i * 11, 3 - i * 0.35, 3 - i * 0.35, "#ffc857");
      });
      G.sky = G.sky.filter((l) => l.y > 118);
      if (G.panda > 0 && !houseboat) drawPanda(c, renderT, -180, 155 + Math.max(0, 1 - G.panda, G.panda - 5) * 45);
      if (houseboat) {
        const houseboatDidi = { ...G, activeWorld: "houseboat", tapri: false, hold: G.active ? G.hold : 0 };
        drawGirl(c, renderT, houseboatDidi); drawReach(c, renderT, houseboatDidi);
        drawHouseboatForegroundCounter(c, W / s);
      } else {
        shifted(-95, () => { drawTapri(c, renderT, G); if (bank.activeWorld === "station") drawStationStallSign(c, -145, 184, 220, "PAPA'S CHAI & SUKOON"); drawGramophone(c, renderT); });
        drawAlcove(c, renderT); drawMom(c, renderT, G); drawKadhai(c, renderT, G);
        bakery(() => { drawStallBack(c, bank.candy, bank.up); if (bank.activeWorld === "station") drawStationStallSign(c, 304, 183, 220, "DIDI'S WINTER BAKERY"); drawGirl(c, renderT, baker); drawCounter(c, renderT, baker); drawReach(c, renderT, baker); drawHearth(c, renderT); drawRoof(c, renderT); drawIcicles(c, renderT); drawLantern(c, renderT, G.swing); });
      }
      if (G.envelope && G.phase === "play") { const bob = Math.sin(t * 2.4) * 3; glow(c, 245, 493 + bob, 28, "rgba(255,205,100,.55)"); rr(c, 229, 484 + bob, 32, 22, 3, "#fff0d2", "#c99a52"); poly(c, [[230, 486 + bob], [245, 498 + bob], [260, 486 + bob]], "#f1d8aa"); ell(c, 245, 493 + bob, 4, 4, "#b3152f"); for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; ell(c, 245 + Math.cos(a) * 24, 493 + bob + Math.sin(a) * 14, 2.2, 2.2, "#ffe18a"); } }
      if (!houseboat) {
        bank.equippedCompanions.forEach((id, i) => { const spots = { pet_red_panda: [-210, 618], pet_himalayan_pup: [70, 620], pet_snow_owl: [455, 195], pet_arctic_fox: [115, 490] }; const [x,y] = spots[id] || [-210,618]; drawCompanion(c, renderT, id, x + (i ? 24 : 0), y, G.purr > 0); });
        drawCat(c, renderT, G.purr);
      }
      drawMotes(c, renderT); if (!houseboat) { shifted(-95, () => drawFestive(c, renderT)); shifted(-295, () => drawLounge(c, renderT)); }
      drawComboDiyas(c, renderT, G.phase === "play" ? G.combo : 0);
      G.footprints.forEach((fp) => drawFootprint(c, fp));
      if (hour > 1) [[572, 329], [708, 333], [-40, 322]].forEach(([x, y]) => glow(c, x, y, 110, `rgba(255,190,80,${0.35 * (hour - 1)})`));
      const goal = goalFor(bank.day), lit = Math.min(G[goal.key], goal.need);
      if (lit > G.lit) { G.lit = lit; G.pat = 1.4; burst(-382, 600, 14); tone(1175, 0.35, 0, "triangle"); }
      if (!houseboat) {
        shifted(-1080, () => drawFort(c, renderT, G, lit, goal.need));
        drawVillageToys(c, renderT, bank.equippedToys, G.toyFx, G.toyReady, t);
        const chotuX = -395, shelterFootY = 659;
        drawChotuShelter(c, renderT, chotuX, shelterFootY - 145, shelterFootY);
        drawLittleBoy(c, renderT, G);
        if (G.toss > 0.35) { const k = (1.1 - G.toss) / 0.75, x = -382 - k * 28, y = 545 - Math.sin((k * Math.PI) / 2) * 115; glow(c, x, y, 22, "rgba(200,235,255,.9)"); ell(c, x, y, 10, 10, "#fff"); }
      }
      if (G.love) { const k = Math.min(1, G.love.k), tx = G.love.v.x, jalebiX = houseboat ? 216 : KX; drawJalebi(c, jalebiX + (tx - jalebiX) * k, (houseboat ? 480 : 585) - 45 * k - Math.sin(k * Math.PI) * 190, t, G.love.crispy); }
      if (houseboat && G.jal) {
        const k = 1 - G.jal.left / (bank.up.upg_seasoned_kadhai ? 5.5 : 4);
        c.strokeStyle = "#ffd36a"; c.lineWidth = 3; c.beginPath(); c.arc(216, 428, 48, 0, Math.PI * 2 * Math.max(.08, k)); c.stroke();
      }
      if (houseboat && G.plate) { ell(c, 216, 450, 43, 10, "#e4d6bd"); drawJalebi(c, 216, 439, renderT, G.plate === "crispy"); }
      if (G.phase === "play" && G.combo >= 3) for (let i = 0; i < 7; i++) { const k = (t * 0.45 + i / 7) % 1; c.globalAlpha = 1 - k; c.font = "bold 30px serif"; c.textAlign = "center"; c.fillStyle = "#ffd75e"; c.fillText(i % 2 ? "♪" : "♫", 380 + (i % 2 ? 1 : -1) * (105 + i * 6) + Math.sin(k * 7 + i) * 14, 440 - k * 200); c.globalAlpha = 1; }
      if (!houseboat) bakery(() => {
      if (bank.up.lights) for (let i = 0; i < 12; i++) { const x = 140 + i * 44, y = 535 + Math.sin(i * 1.6) * 8; glow(c, x, y, 26 + Math.sin(t * 4 + i) * 5, "rgba(255,215,110,.85)"); ell(c, x, y, 5, 5, ["#fff0b8", "#ff8a8a", "#9fe8ff"][i % 3]); }
      if (G.swirl > 0) for (let i = 0; i < 18; i++) { const k = (t * 0.6 + i / 18) % 1; ell(c, 215 + Math.cos(k * 12 + t * 2) * (10 + k * 45), 420 - k * 170, 6 + k * 10, 6 + k * 10, `rgba(255,236,215,${0.45 * (1 - k) * Math.min(1, G.swirl)})`); }
      });
      c.save(); c.beginPath(); c.rect(-ox / s, (64 - oy) / s, W / s, (H - 64) / s); c.clip();
      G.queue.forEach((v) => {
        const sat = v.sit != null && v.x === v.tx;
        c.save(); if (v.tapri) { const k = sat ? 0.52 : TS; c.translate(v.x, sat ? 648 : 690); c.scale(k, k); c.translate(-v.x, -680); } drawVillager(c, renderT, v); c.restore();
        if (sat) drawFood(c, v.kind, 3, v.x, 620, 0.45);
      });
      G.starTreats.forEach((star) => drawStarTreat(c, star, t));
      if (G.combo >= 3) for (let i = 0; i < 14; i++) {
        let [x, y] = bug(i, t);
        if (G.caught && i < 3) { x = G.caught.v.x + Math.cos(t * 7 + i * 2) * 45; y = 560 + Math.sin(t * 7 + i * 2) * 30; }
        glow(c, x, y, 16 + Math.sin(t * 5 + i) * 4, "rgba(255,220,90,.95)"); ell(c, x, y, 3, 3, "#fff6b0");
      }
      if ((G.tapri || houseboat) && G.kind && !(G.hold > 0) && !G.fly) {
        const foodX = houseboat ? 216 : TX;
        drawFood(c, G.kind, G.n, foodX, 450 - G.pop * 30, 0.9);
        if (G.cook > 0) { c.strokeStyle = "#ffd257"; c.lineWidth = 6; c.beginPath(); c.arc(foodX, 420, 42, -1.57, -1.57 + 6.283 * (1 - G.cook / G.cookMax)); c.stroke(); }
      }
      if (G.frenzy > 0) { c.font = "bold 28px Georgia"; c.textAlign = "center"; c.fillStyle = "#ffe08a"; c.fillText("Festive Frenzy! 2x " + Math.ceil(G.frenzy) + "s", 850, 240); }
      if (G.n >= 3 && (G.magic || G.magicT > 0) && !(G.hold > 0) && !G.fly) drawStars(c, t * (G.magicT > 0 ? 5 : 1), houseboat ? 216 : G.tapri ? TX : BX, 420, 60);
      if (G.magic && G.hold > 0) drawStars(c, renderT, houseboat ? 216 : G.tapri ? TX : BX, 370, 50);
      if (G.fly) { const k = Math.min(1, G.fly.k); const ax = houseboat ? 216 : G.fly.v.tapri ? TX : BX; drawFood(c, G.brass ? "brass" : G.holdKind, 3, ax + (G.fly.v.x - ax) * k, 405 + 125 * k - Math.sin(k * Math.PI) * (G.fly.v.tapri ? 80 : 150)); }
      if (G.letterToast && (G.letterToast.left -= dt) <= 0) { G.letterToast = null; sync(); }
      G.fx = G.fx.filter((p) => (p.life -= dt) > 0);
      G.fx.forEach((p) => {
        p.x += p.vx * dt; p.y = Math.max(118, p.y + p.vy * dt); c.globalAlpha = Math.min(1, p.life * 1.5);
        if (p.shape) {
          p.vy += (p.g || 0) * dt;
          if (p.swirl) p.x += Math.cos(p.life * 11) * 90 * dt;
          if (p.shape === "dust") { glow(c, p.x, p.y, 8, "rgba(255,210,90,.9)"); ell(c, p.x, p.y, 1.8, 1.8, "#fff5cc"); }
          else if (p.shape === "crumb") rr(c, p.x - 4, p.y - 4, 8, 8, 3, p.col);
          else { c.font = "bold 24px serif"; c.textAlign = "center"; c.fillStyle = p.col; c.fillText(p.shape, p.x, p.y); }
        }
        else if (p.text) { c.font = "bold 34px Georgia"; c.textAlign = "center"; c.lineWidth = 7; c.strokeStyle = "#5a1020"; c.strokeText(p.text, p.x, p.y); c.fillStyle = "#ffe08a"; c.fillText(p.text, p.x, p.y); }
        else { p.vy += 220 * dt; poly(c, [[p.x, p.y - p.r * 1.8], [p.x + p.r / 2, p.y], [p.x, p.y + p.r * 1.8], [p.x - p.r / 2, p.y]], "#ffe58c"); poly(c, [[p.x - p.r * 1.8, p.y], [p.x, p.y - p.r / 2], [p.x + p.r * 1.8, p.y], [p.x, p.y + p.r / 2]], "#ffc83d"); }
        c.globalAlpha = 1;
      });
      if (G.letterToast && G.phase === "play") { const toast = G.letterToast, w = Math.min(350, W - 24), x = (W - w) / 2; c.save(); rr(c, x, 112, w, 130, 14, "#fff3dc", toast.stampColor); c.fillStyle = "#5a1b1b"; c.textAlign = "center"; c.font = "bold 13px Georgia"; c.fillText("A letter from " + toast.from, W / 2, 137, w - 24); c.font = "italic 14px Georgia"; const words = toast.text.split(" "); let row = "", y = 164; for (const word of words) { const next = row ? row + " " + word : word; if (c.measureText(next).width > w - 34) { c.fillText(row, W / 2, y); row = word; y += 19; } else row = next; } if (row) c.fillText(row, W / 2, y); c.restore(); }
      c.restore();
      ripples = ripples.filter((r) => (r.age += dt) < 1.2);
      ripples.forEach((r) => {
        const k = r.age / 1.2, flat = r.ground ? 0.35 : 1;
        c.globalAlpha = 1 - k; glow(c, r.x, r.y, 24, "rgba(255,240,180,.8)");
        c.strokeStyle = r.ground ? "#bfe6ff" : "#ffe9a8"; c.lineWidth = 2; c.beginPath(); c.ellipse(r.x, r.y, 8 + k * 44, (8 + k * 44) * flat, 0, 0, 7); c.stroke();
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + k, d = 10 + k * 34; drawGlint(c, r.x + Math.cos(a) * d, r.y + Math.sin(a) * d * flat, 0, -1.57); }
        c.globalAlpha = 1;
      });
      snow(20, 3.5, 55, 0.7);
      if (G.gold > 0) { c.save(); c.globalCompositeOperation = "screen"; ["90,255,180", "190,130,255", "255,210,90"].forEach((rgb, i) => { c.strokeStyle = `rgba(${rgb},.2)`; c.lineWidth = 34; c.beginPath(); for (let x = 0; x <= W + 30; x += 30) c.lineTo(x, H * (0.1 + i * 0.06) + Math.sin(x * 0.01 + t + i * 2) * 26); c.stroke(); }); c.restore(); }
      if (G.card > 0 && G.phase === "play") { const w = Math.min(340, W - 24), x = (W - w) / 2; c.globalAlpha = Math.min(1, G.card); rr(c, x, 125, w, 76, 12, "#fff3dc", "#c3193a"); c.fillStyle = "#5a1b1b"; c.textAlign = "center"; c.font = "italic 15px Georgia"; c.fillText("From the valley below:", W / 2, 155); c.fillText("Thank you for keeping the hearth warm!", W / 2, 180, w - 20); c.globalAlpha = 1; }
      if (G.flurry > 0) { c.globalAlpha = Math.min(1, G.flurry, 10 - G.flurry); for (let i = 0; i < 130; i++) { const x = (i * 97 + t * 240 + Math.sin(t * 3 + i) * 30) % W, y = (i * 61 + t * 150) % H; line(c, [x, y, x + 9, y + 5], "rgba(255,255,255,.75)", 2 + (i % 3)); } c.globalAlpha = 1; }
      if (G.phase === "play" && G.time <= 20) {
        for (let i = 0; i < 36; i++) { const k = (t * (0.08 + (i % 5) * 0.015) + i / 36) % 1, x = (i * 113 + Math.sin(t + i) * 30 + W) % W; c.globalAlpha = 1 - k; glow(c, x, H * (1 - k), 9, "rgba(255,170,50,.9)"); ell(c, x, H * (1 - k), 2, 2, "#ffe08a"); }
        c.globalAlpha = 1; c.font = "bold 26px Georgia"; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = "#5a1020"; c.strokeText("Village Rush!", W / 2, 112); c.fillStyle = "#ffcf5a"; c.fillText("Village Rush!", W / 2, 112);
      }
      if (G.frenzy > 0) for (let i = 0; i < 50; i++) ell(c, (i * 131 + Math.sin(t * 2 + i) * 25 + W) % W, (i * 77 + t * 110) % H, 3.5, 3.5, "#ffd75e");
      if (G.star > 0) { const k = 1 - G.star / 1.2, x = W * (0.85 - k * 0.7), y = H * (0.08 + k * 0.22); line(c, [x + 110, y - 35, x, y], "rgba(255,240,180,.7)", 4); glow(c, x, y, 26, "rgba(255,245,190,1)"); ell(c, x, y, 5, 5, "#fff"); }
      c.restore();
    };
    sync();
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", swirlMove); canvas.removeEventListener("lostpointercapture", swirlUp); window.removeEventListener("pointerup", swirlUp); window.removeEventListener("pointercancel", swirlUp); audioEngine.dispose(); };
  }, []);
  return { ui, api };
}
