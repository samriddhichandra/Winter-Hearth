import { DECOR } from "../game/constants.js";

const UPGRADES = [["turbo", "Turbo Griddle & Oven", "Instant prep, faster cooking", 60], ["lights", "Festive Fairy Lights", "+5 coins on every order", 90], ["whip", "Peppermint Whip", "Customers wait longer", 70]];

export default function ShopModal({ ui, onBuy, onDecor }) {
  return <>
    {UPGRADES.map(([id, name, description, cost]) => <button key={id} disabled={ui.up[id] || ui.coins < cost} onClick={() => onBuy(id, cost)} className="flex w-full justify-between items-center text-left rounded-2xl px-3 py-2 mb-2" style={{ border: "2px solid #e6b654", background: ui.up[id] ? "#d9f2df" : "#fff", opacity: !ui.up[id] && ui.coins < cost ? 0.55 : 1 }}>
      <span><b className="block text-sm">{name}</b><span className="text-xs">{description}</span></span><b className="text-sm">{ui.up[id] ? "Owned" : "🪙 " + cost}</b>
    </button>)}
    <div className="font-bold text-sm mb-1">Wardrobe &amp; Decor</div>
    <div className="grid grid-cols-2 gap-2 mb-3">{DECOR.map(([id, name, cost]) => {
      const owned = ui.own[id], equipped = id === "candy" || id === "snowman" ? ui[id] : ui.outfit === id;
      return <button key={id} disabled={!owned && ui.coins < cost} onClick={() => onDecor(id, cost)} className="rounded-2xl p-2 text-xs" style={{ border: "2px solid #e6b654", background: equipped ? "#d9f2df" : "#fff", opacity: !owned && ui.coins < cost ? 0.55 : 1 }}>
        <b className="block">{name}</b>{equipped ? "Equipped" : owned ? "Equip" : "🪙 " + cost}
      </button>;
    })}</div>
  </>;
}
