export function advanceRecipeStep(state, { perfect = false, now = 0 } = {}) {
  if (!state || state.phase !== "play" || !state.kind || state.busy) return { ...state };
  const next = { ...state };
  if (next.n >= 3) return { ...next, busy: true };
  if (next.n === 1) { next.perfect = !!perfect; next.cook = next.turbo ? 0.6 : 1.6; next.cookStartedAt = now; }
  else next.n += 1;
  return next;
}

export function resetActiveOrder(state) {
  return { ...state, active: null, kind: null, n: 0, cook: 0, hold: 0, fly: null, perfect: false, magic: false, magicT: 0, jal: null, flip: 0 };
}

export function comboCoins(base, combo) { return base + (Math.min(combo, 5) - 1) * 5; }
export function dailyGoalProgress(state, goal) { return Math.min(state?.[goal.key] || 0, goal.need); }

export function perfectHoldWindow(kind, tapri, upgrades = {}) {
  if (tapri && upgrades.upg_copper_samovar) return [0.55, 1.05];
  if (!tapri && upgrades.upg_stone_hearth_oven) return [0.45, 0.8];
  return [0.65, 0.95];
}

export function isPerfectHold(elapsed, kind, tapri, upgrades = {}) {
  const [min, max] = perfectHoldWindow(kind, tapri, upgrades);
  return elapsed >= min && elapsed <= max;
}
