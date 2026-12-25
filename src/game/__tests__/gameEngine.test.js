import { describe, expect, it } from "vitest";
import { blankBank, loadBank, migrateBank, SAVE_KEY } from "../constants.js";
import { advanceRecipeStep, comboCoins, dailyGoalProgress, resetActiveOrder } from "../engineMath.js";
import { wrapDedication } from "../postcardExport.js";
import { LETTERS } from "../constants.js";

describe("recipe progression", () => {
  it("advances steps and starts cooking with timing bonus state", () => {
    const initial = { phase: "play", kind: "chai", n: 0, cook: 0, perfect: false, busy: false };
    const afterFirst = advanceRecipeStep(initial);
    expect(afterFirst.n).toBe(1);
    const cooking = advanceRecipeStep(afterFirst, { perfect: true, now: 12 });
    expect(cooking).toMatchObject({ n: 1, cook: 1.6, perfect: true, cookStartedAt: 12 });
    const completed = { ...cooking, cook: 0, n: 2 };
    expect(advanceRecipeStep(completed).n).toBe(3);
  });
  it("cleans all active order state", () => {
    expect(resetActiveOrder({ active: 3, kind: "chai", n: 2, cook: 1, hold: 1, fly: {}, perfect: true, magic: true, magicT: 1, jal: {}, flip: 1 })).toMatchObject({ active: null, kind: null, n: 0, cook: 0, hold: 0, fly: null, perfect: false, magic: false, magicT: 0, jal: null, flip: 0 });
  });
});

describe("score and goal math", () => {
  it("caps combo multiplier at five", () => { expect(comboCoins(15, 1)).toBe(15); expect(comboCoins(15, 4)).toBe(30); expect(comboCoins(15, 9)).toBe(35); });
  it("caps daily goal progress", () => { expect(dailyGoalProgress({ served: 8 }, { key: "served", need: 7 })).toBe(7); expect(dailyGoalProgress({}, { key: "best", need: 4 })).toBe(0); });
});

describe("save migration", () => {
  it("loads missing and malformed records safely", () => {
    expect(loadBank({ getItem: () => null })).toEqual(blankBank());
    expect(loadBank({ getItem: () => "{bad" })).toEqual(blankBank());
    expect(loadBank({ getItem: () => { throw new Error("blocked"); } })).toEqual(blankBank());
  });
  it("migrates legacy records and filters unknown letters", () => {
    const migrated = migrateBank({ coins: 12, day: 2, ended: true, letters: [LETTERS[0].id, "unknown"] });
    expect(migrated.day).toBe(3); expect(migrated.coins).toBe(12); expect(migrated.letters).toEqual([LETTERS[0].id]);
  });
  it("reads the configured key", () => { let requested; loadBank({ getItem(key) { requested = key; return null; } }); expect(requested).toBe(SAVE_KEY); });
});

describe("postcard text and memories", () => {
  it("wraps dedication text into readable rows", () => {
    const ctx = { measureText: (text) => ({ width: text.length }) };
    expect(wrapDedication(ctx, "warm winter night", 8)).toEqual(["warm", "winter", "night"]);
  });
  it("filters letters to unlocked items only", () => {
    const unlockedIds = new Set([LETTERS[1].id, "missing"]);
    expect(LETTERS.filter((letter) => unlockedIds.has(letter.id)).map((letter) => letter.id)).toEqual([LETTERS[1].id]);
  });
});
