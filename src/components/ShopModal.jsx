import { useEffect, useState } from "react";
import { ITEMS } from "../game/cosmeticsData.js";
import { KITCHEN_UPGRADES } from "../game/constants.js";
import WorldSelector from "./WorldSelector.jsx";

const UPGRADES = [["turbo", "Turbo Griddle & Oven", "Instant prep, faster cooking", 60], ["lights", "Festive Fairy Lights", "+5 coins on every order", 90], ["whip", "Peppermint Whip", "Customers wait longer", 70], ...KITCHEN_UPGRADES.map(({ id, name, effect, cost, station }) => [id, name, effect, cost, station])];
const WHO = { papa: "Papa", maa: "Maa", didi: "Didi", chotu: "Chotu", decor: "Village Decor", companion: "Companions", toy: "Village Toys" };
export default function ShopModal({ ui, onBuy, onDecor, onUnlockWorld, onSelectWorld }) {
  const [filter, setFilter] = useState("all");
  useEffect(() => { const key = (e) => { if (e.key === "Escape") document.activeElement?.blur?.(); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, []);
  const shown = ITEMS.filter((item) => filter === "all" || filter === (item.character || item.type || "decor"));
  return <>
    <WorldSelector ui={ui} onUnlock={onUnlockWorld} onSelect={onSelectWorld} />
    <div className="my-3 border-t border-amber-700/20" />
    {UPGRADES.map(([id, name, description, cost, station]) => <button key={id} disabled={ui.up[id] || ui.coins < cost} onClick={() => onBuy(id, cost)} className="flex w-full justify-between items-center text-left rounded-2xl px-3 py-2 mb-2" style={{ border: "2px solid #e6b654", background: ui.up[id] ? "#d9f2df" : "#fff", opacity: !ui.up[id] && ui.coins < cost ? 0.55 : 1 }}><span><b className="block text-sm">{name}</b>{station && <span className="inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#fff0c7", color: "#704313" }}>{station}</span>}<span className="block text-xs">{description}</span></span><b className="text-sm">{ui.up[id] ? "Owned" : `🪙 ${cost}`}</b></button>)}
    <div className="font-bold text-sm mb-1">Wardrobe, Companions &amp; Village Toys</div>
    <div className="flex flex-wrap gap-1 mb-2" role="group" aria-label="Filter shop items">{[["all", "All"], ...Object.entries(WHO)].map(([id, label]) => <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className="rounded-full px-2 py-1 text-xs" style={{ border: "2px solid #e6b654", background: filter === id ? "#ffe3a3" : "#fff" }}>{label}</button>)}</div>
    <div className="grid grid-cols-2 gap-2 mb-3 max-h-64 overflow-y-auto" aria-live="polite">{shown.map(({ id, name, cost, character, type, flavor, perk }) => {
      const owned = !!ui.own[id], equipped = character ? ui.equippedOutfits?.[character] === id : type === "companion" ? ui.equippedCompanions?.includes(id) : type === "toy" ? ui.equippedToys?.includes(id) : ui.equippedDecors?.includes(id);
      const full = type === "companion" && !equipped && (ui.equippedCompanions?.length || 0) >= 2;
      return <button key={id} disabled={(!owned && ui.coins < cost) || full} aria-pressed={!!equipped} onClick={() => onDecor(id)} className="rounded-2xl p-2 text-xs" style={{ border: "2px solid #e6b654", background: equipped ? "#d9f2df" : "#fff", opacity: ((!owned && ui.coins < cost) || full) ? 0.55 : 1 }}><span className="block">{WHO[character || type || "decor"]}</span><b className="block">{name}</b>{flavor && <span className="block mt-1">{flavor}</span>}{perk && <span className="block mt-1 font-semibold">{perk}</span>}<span className="block mt-1">{equipped ? "Equipped" : owned ? "Owned · Equip" : `🪙 ${cost}`}</span></button>;
    })}</div>
  </>;
}
