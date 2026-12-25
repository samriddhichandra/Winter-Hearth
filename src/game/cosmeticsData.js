const O = (id, character, name, cost, pal) => ({ id, type: "outfit", character, name, cost, pal });
const D = (id, name, cost) => ({ id, type: "decor", name, cost });
const P = (id, name, cost, flavor, perk) => ({ id, type: "companion", name, cost, flavor, perk });
const T = (id, name, cost, flavor, perk) => ({ id, type: "toy", name, cost, flavor, perk });
export const ITEMS = [
  P("pet_red_panda", "Snowy Red Panda", 110, "Naps near Chotu’s snow-fort and climbs the cedar tree.", "+2 coins whenever you complete a daily goal."),
  P("pet_himalayan_pup", "Fluffy Pahadi Pup", 95, "Trots happily between Papa and Didi’s stalls.", "Customer patience decays 8% more slowly."),
  P("pet_snow_owl", "Lantern Barn Owl", 125, "Perches on the bakery roof and hoots on perfect cooks.", "Happy guests are more likely to leave a Family Letter."),
  P("pet_arctic_fox", "Cinnamon Arctic Fox", 140, "Curls up beside Maa’s Mithai hearth.", "+3 coins for every crispy Jalebi batch."),
  T("toy_chai_samovar", "Glowing Brass Samovar", 85, "Sits on Papa’s counter.", "Tap during a shift to lift waiting guests’ moods. 15s cooldown."),
  T("toy_wind_chimes", "Himalayan Temple Wind Chimes", 70, "Hangs by the archway.", "Tap to chime softly and make nearby villagers smile."),
  T("toy_snow_cannon", "Chotu’s Mini Snowball Launcher", 100, "Placed by the snow-fort.", "Tap to puff harmless snow at the snowman and make Chotu cheer."),
  T("toy_sky_lanterns", "Festival Wish Lantern Basket", 130, "Placed near the campfire.", "Tap to launch a glowing lantern with floating embers."),
  O("berry", "didi", "Berry coat & beret", 40, ["#9d1f55", "#5c0d36", "#82164a", "#f2c14e"]),
  O("princess", "didi", "Snow princess coat", 75, ["#d8eeff", "#86b3e2", "#a9ccf0", "#ffffff"]),
  D("candy", "Candy-cane pillars", 50), D("snowman", "Frosty helper", 85),
  O("papa_tweed_nehru", "papa", "Himalayan Tweed Nehru Jacket", 55, ["#76533a", "#4d3424", "#f0dcae", "#c9b08a"]),
  O("papa_kashmiri_pheran", "papa", "Embroidered Kashmiri Pheran", 85, ["#741f36", "#4c1022", "#741f36", "#e2b657"]),
  O("papa_conductor_coat", "papa", "Vintage Mountain Overcoat", 110, ["#24365e", "#151f3a", "#24365e", "#e6b654"]),
  O("maa_pashmina_saree", "maa", "Saffron Pashmina & Silk", 60, ["#eca51f", "#b86f0c", "#eca51f", "#f6ead0"]),
  O("maa_velvet_cardigan", "maa", "Plum Velvet Cardigan", 85, ["#652350", "#421434", "#652350", "#e8a5a0"]),
  O("maa_royal_banarasi", "maa", "Winter Banarasi & Stole", 115, ["#12684c", "#08422f", "#12684c", "#e8bd4c"]),
  O("didi_gingerbread_apron", "didi", "Gingerbread Baker Dress", 50, ["#94552e", "#663518", "#f4e4c6", "#fff8ee"]),
  O("didi_nordic_sweater", "didi", "Snowflake Nordic Sweater", 80, ["#227c80", "#145359", "#227c80", "#fff1d6"]),
  O("didi_starlight_cape", "didi", "Starlight Velvet Capelet", 105, ["#202d68", "#111942", "#2c3b7d", "#f5cb55"]),
  O("chotu_red_panda", "chotu", "Red Panda Pom-Pom Hoodie", 45, ["#c95a26", "#8d3517", "#c95a26", "#fff1e0"]),
  O("chotu_aviator_parka", "chotu", "Little Aviator Parka", 75, ["#667044", "#454d2c", "#667044", "#ead9b5"]),
  O("chotu_snow_knight", "chotu", "Snow-Fort Knit Tunic", 95, ["#2859b8", "#193b80", "#2859b8", "#d3243c"]),
  D("decor_brass_diyas", "Hanging Brass Diyas", 55), D("decor_marigold_pine", "Marigold & Pine Festoons", 65),
  D("decor_paper_stars", "Moravian Paper Star Lanterns", 75), D("decor_ice_sculptures", "Carved Ice Deer & Swan", 90),
  D("decor_gramophone_stand", "Brass Horn Gramophone", 80), D("decor_log_stack", "Birch Log & Lantern Nook", 50),
  D("decor_wishing_tree", "Ribbon Wishing Cedar", 100), D("decor_aurora_arch", "Twinkling Fairy-Light Archway", 120),
];
export const ITEM = Object.fromEntries(ITEMS.map((item) => [item.id, item]));
const ALIAS = { berry_coat: "berry", snow_princess: "princess", candy_pillars: "candy", frosty_helper: "snowman" };
const fixId = (id) => ALIAS[id] || id;
const mirror = (bank) => Object.assign(bank, { outfit: bank.equippedOutfits.didi || "santa", candy: bank.equippedDecors.includes("candy"), snowman: bank.equippedDecors.includes("snowman") });
export function upgradeBank(bank, raw = bank) {
  const own = {};
  for (const [id, value] of Object.entries(bank.own || {})) if (value) own[fixId(id)] = true;
  const worn = raw.equippedOutfits || { didi: raw.outfit };
  const equippedOutfits = {};
  for (const who of ["papa", "maa", "didi", "chotu"]) { const id = fixId(worn?.[who]); equippedOutfits[who] = ITEM[id]?.character === who ? id : null; }
  const oldDecors = raw.equippedDecors || [raw.candy && "candy", raw.snowman && "snowman"];
  const equippedDecors = [...new Set((Array.isArray(oldDecors) ? oldDecors : []).map(fixId))].filter((id) => ITEM[id]?.type === "decor");
  const equippedCompanions = [...new Set((Array.isArray(raw.equippedCompanions) ? raw.equippedCompanions : []).filter((id) => own[id] && ITEM[id]?.type === "companion"))].slice(0, 2);
  const equippedToys = [...new Set((Array.isArray(raw.equippedToys) ? raw.equippedToys : []).filter((id) => own[id] && ITEM[id]?.type === "toy"))];
  return mirror({ ...bank, own, equippedOutfits, equippedDecors, equippedCompanions, equippedToys });
}
export function toggleItem(bank, id) {
  const item = ITEM[id]; if (!item) return false;
  if (item.type === "companion" && !bank.equippedCompanions.includes(id) && bank.equippedCompanions.length >= 2) return false;
  if (!bank.own[id]) { if (bank.coins < item.cost) return false; bank.coins -= item.cost; bank.own[id] = true; }
  else if (item.type === "outfit" && bank.equippedOutfits[item.character] === id) { bank.equippedOutfits[item.character] = null; mirror(bank); return true; }
  else if (item.type === "decor" && bank.equippedDecors.includes(id)) { bank.equippedDecors = bank.equippedDecors.filter((x) => x !== id); mirror(bank); return true; }
  else if (item.type === "companion" && bank.equippedCompanions.includes(id)) { bank.equippedCompanions = bank.equippedCompanions.filter((x) => x !== id); mirror(bank); return true; }
  else if (item.type === "toy" && bank.equippedToys.includes(id)) { bank.equippedToys = bank.equippedToys.filter((x) => x !== id); mirror(bank); return true; }
  if (item.type === "companion" && !bank.equippedCompanions.includes(id)) bank.equippedCompanions = [...bank.equippedCompanions, id];
  else if (item.type === "toy") bank.equippedToys = [...bank.equippedToys, id];
  else if (item.type === "outfit") bank.equippedOutfits[item.character] = id;
  else if (item.type === "decor") bank.equippedDecors = [...bank.equippedDecors, id];
  mirror(bank); return true;
}
