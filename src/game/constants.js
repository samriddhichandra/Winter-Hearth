export const RECIPES = {
  cocoa: { stall: "bakery", name: "Peppermint cocoa", steps: ["Pick a mug", "Pour cocoa", "Marshmallows"] },
  waffle: { stall: "bakery", name: "Snowberry waffle", steps: ["Pour batter", "Cook golden", "Add berries"] },
  ginger: { stall: "bakery", name: "Cinnamon gingerbread", steps: ["Cut the dough", "Bake", "Ice it"] },
  chestnut: { stall: "bakery", name: "Roasted chestnuts", steps: ["Score shells", "Roast", "Paper cone"] },
  mulled: { stall: "bakery", name: "Spiced apple cider", steps: ["Pick a glass", "Simmer cider", "Add cinnamon"] },
  chai: { stall: "tapri", name: "Adrak Masala Chai", steps: ["Crush ginger", "Boil chai", "Pour in kulhad"] },
  bunmaska: { stall: "tapri", name: "Warm Bun Maska", steps: ["Slice soft bun", "Toast golden", "Slather maska"] },
  halwa: { stall: "tapri", name: "Gajar Ka Halwa", steps: ["Grate carrots", "Simmer in ghee", "Top with nuts"] },
  kahwa: { stall: "tapri", name: "Kashmiri Kesar Kahwa", base: 18, steps: ["Infuse saffron & green tea", "Steep in samovar", "Top with almond slivers"] },
  tilgud: { stall: "tapri", name: "Roasted Til-Gud Ladoo", base: 16, steps: ["Toast white sesame", "Melt organic jaggery", "Roll warm ladoos"] },
  plum_juice: { stall: "bakery", name: "Hot Mulled Plum Juice", base: 17, steps: ["Crush winter plums", "Simmer with cloves", "Garnish with orange peel"] },
  fig_tart: { stall: "bakery", name: "Spiced Fig & Walnut Tart", base: 20, steps: ["Press butter crust", "Bake golden", "Drizzle wild honey"] },
  badam_doodh: { stall: "chai", name: "Kesari Badam Doodh", base: 20, steps: ["Crush almonds & cardamom", "Simmer saffron milk", "Top with rose petals"] },
  shakarkandi: { stall: "chai", name: "Shakarkandi Chaat", base: 18, steps: ["Dice roasted sweet potato", "Toss on hot tawa", "Squeeze lime & chaat masala"] },
  tulsi_kadha: { stall: "chai", name: "Gur-Adrak Kadha", base: 17, steps: ["Grate organic jaggery", "Boil tulsi & black pepper", "Strain into clay cup"] },
  malai_toast: { stall: "chai", name: "Malai Makhan Toast", base: 19, steps: ["Slice milk bread", "Toast on iron tawa", "Dollop saffron malai"] },
  pahadi_tea: { stall: "chai", name: "Pahadi Ginger-Lemon Tea", base: 18, steps: ["Slice fresh ginger", "Steep mountain tea", "Swirl wildflower honey"] },
  brioche_knot: { stall: "bakery", name: "Cardamom & Orange Brioche Knot", base: 22, steps: ["Twist spiced dough", "Bake golden brown", "Brush citrus glaze"] },
  chai_tart: { stall: "bakery", name: "Warm Gingerbread & Chai Tart", base: 21, steps: ["Press spiced crust", "Bake crisp shell", "Pipe vanilla star"] },
  palmiers: { stall: "bakery", name: "Snow-Dusted Cinnamon Palmiers", base: 19, steps: ["Fold puff pastry", "Caramelize sugar crust", "Dust powdered snow"] },
  pear_galette: { stall: "bakery", name: "Spiced Pear & Clove Galette", base: 22, steps: ["Fan sliced pears", "Bake rustic crust", "Drizzle warm caramel"] },
  berry_pie: { stall: "bakery", name: "Blackberry & Star-Anise Hand Pie", base: 20, steps: ["Spoon berry filling", "Crimp lattice crust", "Brush egg-wash shine"] },
};
export const KITCHEN_UPGRADES = [
  { id: "upg_copper_samovar", name: "Hammered Copper Chai Kettle", station: "Chai Tapri", cost: 75, effect: "Wider perfect steep window; +3 coins per Chai Tapri order." },
  { id: "upg_kulhad_warmer", name: "Terracotta Kulhad Warmer", station: "Chai Tapri", cost: 95, effect: "Automatically completes Step 1 on Chai Tapri orders." },
  { id: "upg_seasoned_kadhai", name: "Seasoned Brass Jalebi Kadhai", station: "Mithai Hearth", cost: 85, effect: "5.5s swirl timer; +8 coins for crispy Jalebi batches." },
  { id: "upg_saffron_syrup", name: "Kesar-Cardamom Chashni Pot", station: "Mithai Hearth", cost: 115, effect: "Crispy Jalebi restores 15% mood to waiting guests." },
  { id: "upg_stone_hearth_oven", name: "Artisan Brick Bakery Oven", station: "Winter Bakery", cost: 90, effect: "Wider perfect bake window; +4 coins per Bakery order." },
  { id: "upg_gold_star_shaker", name: "Starlight Cinnamon & Magic Shaker", station: "All Stalls", cost: 135, effect: "+6 coins on Sprinkle Magic; better Family Letter chance." },
];
export const KITCHEN_UPGRADE_IDS = KITCHEN_UPGRADES.map(({ id }) => id);
export const KINDS = Object.keys(RECIPES).filter((kind) => RECIPES[kind].stall === "bakery");
export const TAPRI = Object.keys(RECIPES).filter((kind) => RECIPES[kind].stall === "tapri" || RECIPES[kind].stall === "chai");
export const SEASONAL_KINDS = ["kahwa", "tilgud", "plum_juice", "fig_tart", "badam_doodh", "shakarkandi", "tulsi_kadha", "malai_toast", "pahadi_tea", "brioche_knot", "chai_tart", "palmiers", "pear_galette", "berry_pie"];
// Spread customers across the bakery frontage and leave a clear snowman spot.
export const SLOTS = [755, 900, 1045, -235, -110];
export const TS = 0.68, TX = -120, BX = 420, BK = 520 / 600;
import { ITEMS, upgradeBank } from "./cosmeticsData.js";
export { ITEMS };
export const OUTFITS = { santa: ["#df2945", "#a30f2c", "#c71b38", "#fff8ee"] };
for (const item of ITEMS) if (item.type === "outfit") OUTFITS[item.id] = item.pal;
export const DECOR = ITEMS.filter(({ type }) => type === "outfit" || type === "decor").map(({ id, name, cost }) => [id, name, cost]);
export const goalFor = (day) => day % 2 ? { key: "served", need: Math.min(6 + (day - 1) / 2, 9), label: (n) => `Serve ${n} guests` } : { key: "best", need: Math.min(3 + day / 2, 5), label: (n) => `Hit a ${n}x combo` };
export const SKIES = [["#5f78ad", "#a890b4", "#e3a18f", "#f5b374", "#ffe0a8"], ["#131b42", "#3b3c72", "#7a5980", "#d98a6c", "#f8cfa0"], ["#040716", "#0d1438", "#1b2554", "#343566", "#5a4a75"]];
export const lerp = (arr, p) => { const i = Math.min(1, Math.floor(p)); return arr[i] + (arr[i + 1] - arr[i]) * (p - i); };
export const mix = (i, p) => `rgb(${[1, 3, 5].map((at) => lerp(SKIES.map((row) => parseInt(row[i].slice(at, at + 2), 16)), p))})`;
export const clamp = (n) => Math.max(0, Math.min(1, n));
export const SEATS = [-607, -559];
export const CAT_PATH = [[0, 524, 490], [5, 524, 490], [6, 524, 490], [8, -150, 446], [10, -150, 446], [11, -203, 446], [13.5, -203, 446], [15, 524, 490]];
export const KX = 95, KY = 440, BATCH = 22;
export const PERCH = [[-120, 250], [-580, 560], [420, 150], [-240, 330], [620, 190], [360, 120], [-460, 430]];
export const TUNE = [659, 784, 988, 880, 784, 659, 587, 0, 659, 880, 1047, 988, 880, 784, 659, 0];
export const SAVE_KEY = "winter-hearth-save-v1";
export const SAVE_VERSION = 1;
export const BADGES = [["combo", "Combo Master", "Reach a 5x combo"], ["santa", "Santa's Favorite", "Finish 3 Santa orders"], ["cat", "Purr-fect Host", "Pet the cat 5 times"], ["rush", "Rush Hour Hero", "Serve 4 guests in one rush"]];
export const LETTERS = [
  { id: "warm-journey", from: "A traveler passing through", tag: "A warm welcome", text: "To Papa & Didi ❤️ Your adrak chai and warm cocoa felt like coming home after a long journey.", stampColor: "#b83b45" },
  { id: "snow-smile", from: "Little Tara", tag: "Snow day joy", text: "For Chotu ❤️ Thank you for the biggest smile in the snow! I will remember it all winter.", stampColor: "#d47b35" },
  { id: "jalebi-winter", from: "Mrs. Mehra", tag: "A taste of home", text: "To Maa ❤️ That crispy jalebi tasted just like my childhood winters. My heart feels full.", stampColor: "#c45163" },
  { id: "night-watch", from: "The night watchman", tag: "After a long shift", text: "To Papa ❤️ Your little cup kept my hands warm and my spirits warmer on the coldest watch.", stampColor: "#6e6ab1" },
  { id: "cocoa-song", from: "The school children", tag: "Sweet memories", text: "To Didi ❤️ Your cocoa made our songs sound brighter on the walk home through the snow.", stampColor: "#9d5a91" },
  { id: "maa-kindness", from: "Old Bina Aunty", tag: "Kindness remembered", text: "To Maa ❤️ You always save me the warmest seat. This village is lucky to have you.", stampColor: "#b88338" },
  { id: "chotu-bells", from: "A shy little visitor", tag: "A brave hello", text: "For Chotu ❤️ I was nervous to come in, but you waved first. Your kindness made me brave.", stampColor: "#4d9a83" },
  { id: "hearth-family", from: "The whole valley", tag: "With love", text: "To Papa, Maa, Didi & Chotu ❤️ Your hearth makes every traveler feel they belong. Thank you.", stampColor: "#b83b45" },
];export const SHAYARI_NOTES = ["A warm cup, a winter night, and a little kindness.", "Where the hearth glows, the valley feels like home."];
export const rankFor = (n) => (n >= 1500 ? "Winter Legend" : n >= 500 ? "Hearth Keeper" : "Novice Baker");
export const DEFAULT_BANK = { coins: 0, day: 1, up: {}, own: {}, outfit: "santa", candy: false, snowman: false, badges: {}, life: { coins: 0, santas: 0, cats: 0, served: {} }, letters: [] };
export const blankBank = () => upgradeBank({ ...DEFAULT_BANK, up: {}, own: {}, badges: {}, letters: [], life: { ...DEFAULT_BANK.life, served: {} }, equippedOutfits: {}, equippedDecors: [] });
export function migrateBank(saved) {
  const fallback = blankBank();
  if (!saved || typeof saved !== "object" || (saved.version && saved.version > SAVE_VERSION)) return fallback;
  const { ended, version: _version, ...data } = saved;
  const up = { ...fallback.up, ...data.up };
  for (const id of KITCHEN_UPGRADE_IDS) up[id] = !!data.up?.[id];
  const served = { ...fallback.life.served, ...data.life?.served };
  for (const kind of SEASONAL_KINDS) if (!Number.isFinite(served[kind])) served[kind] = 0;
  return upgradeBank({ ...fallback, ...data, day: (data.day || 1) + (ended ? 1 : 0), up, own: { ...fallback.own, ...data.own }, badges: { ...fallback.badges, ...data.badges }, letters: Array.isArray(data.letters) ? data.letters.filter((id) => LETTERS.some((letter) => letter.id === id)) : [], life: { ...fallback.life, ...data.life, served } }, data);
}

export function loadBank(storage) {
  const fallback = blankBank();
  try {
    const store = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
    const parsed = store?.getItem(SAVE_KEY);
    if (!parsed) return fallback;
    return migrateBank(JSON.parse(parsed));
  } catch { return fallback; }
}
