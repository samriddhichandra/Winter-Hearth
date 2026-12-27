export const WORLDS = [
  { id: "village", name: "Snowy Twilight Village", subtitle: "Cozy hearth & snow-fort valley", cost: 0, coinBonus: 0, bonusLabel: "Classic Village Experience", accentColor: "#f59e0b" },
  { id: "station", name: "Himalayan Heritage Railway Station", subtitle: "Moonlit Kalka–Shimla platform & steam express", cost: 500, coinBonus: 3, bonusLabel: "+3 coins per served guest", accentColor: "#38bdf8" },
  { id: "dallake", name: "Frozen Dal Lake Shikara Market", subtitle: "Carved cedar houseboat & glowing shikara waters", cost: 1500, coinBonus: 5, letterMultiplier: 1.5, bonusLabel: "+5 coins per order · 1.5x Family Letter chance", accentColor: "#2dd4bf" },
  { id: "houseboat", name: "Royal Kashmiri Houseboat Interior", subtitle: "A walnut salon on moonlit Dal Lake", cost: 3500, coinBonus: 8, patienceMultiplier: 1.15, singleStallPov: true, bonusLabel: "+8 coins · +15% guest patience", accentColor: "#fb7185" },
];

export function getWorldById(id) {
  return WORLDS.find((world) => world.id === id) || WORLDS[0];
}

export function normalizeWorldSave(rawSave) {
  const unlocked = Array.isArray(rawSave?.unlockedWorlds) ? rawSave.unlockedWorlds : [];
  const unlockedWorlds = [...new Set(["village", ...unlocked.filter((id) => WORLDS.some((world) => world.id === id))])];
  const requested = getWorldById(rawSave?.activeWorld).id;
  return { unlockedWorlds, activeWorld: unlockedWorlds.includes(requested) ? requested : "village" };
}

export function getWorldCoinBonus(activeWorldId) {
  return getWorldById(activeWorldId).coinBonus;
}
