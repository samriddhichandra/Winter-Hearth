import { WORLDS } from "../game/worldsData.js";

function WorldBadge({ id, accentColor }) {
  return <div aria-hidden="true" className="relative h-20 overflow-hidden rounded-xl" style={{ background: id === "station" ? "linear-gradient(#152542,#326075 68%,#85969c 69%,#66727a)" : id === "dallake" ? "linear-gradient(#121a36,#24717a 62%,#85b6b5 63%,#694539 64%,#9b6749)" : id === "houseboat" ? "linear-gradient(#392319,#805238 62%,#b27a48 63%,#38241d)" : "linear-gradient(#60486f,#bb7481 65%,#e5d5c4 66%,#a3aec8)" }}>
    {id === "station" ? <><div className="absolute bottom-5 left-0 right-0 h-1 bg-slate-800" /><div className="absolute bottom-2 left-0 right-0 h-1 bg-slate-800" /><div className="absolute left-5 top-2 h-12 w-1 bg-amber-200" /><div className="absolute left-3 top-4 h-5 w-5 rounded-full border-2 border-amber-200 bg-yellow-100 shadow-[0_0_16px_#fbbf24]" /><div className="absolute right-4 top-2 rounded border border-amber-300 bg-slate-800/90 px-2 py-1 text-[9px] tracking-wider text-amber-100">KALKAâ€“SHIMLA</div><div className="absolute bottom-3 left-1/2 h-5 w-12 -translate-x-1/2 rounded-t-xl bg-slate-800" /></> : id !== "houseboat" ? <><div className="absolute bottom-3 left-5 h-9 w-12 rounded-t-lg border-2 border-amber-200 bg-rose-900" /><div className="absolute bottom-7 left-9 h-4 w-3 bg-yellow-200 shadow-[0_0_12px_#fbbf24]" /><div className="absolute right-7 top-2 text-2xl">âœ¦</div></> : null}
    {id === "dallake" && <><div className="absolute bottom-3 left-5 right-5 h-1 bg-amber-200/80" /><div className="absolute bottom-4 left-9 h-7 w-14 rounded-t-[50%] border-2 border-amber-200 bg-rose-900" /><div className="absolute bottom-6 left-12 h-3 w-7 rounded-t-lg bg-amber-100 shadow-[0_0_12px_#fbbf24]" /><div className="absolute bottom-3 right-8 h-1 w-12 rotate-[-8deg] bg-amber-100" /><div className="absolute right-9 top-3 text-xl text-amber-100">☾</div></>}
    {id === "houseboat" && <><div className="absolute left-1/2 top-2 h-10 w-12 -translate-x-1/2 rounded-t-full border-2 border-amber-300 bg-slate-800/80" /><div className="absolute left-[calc(50%-3px)] top-5 h-7 w-1 bg-amber-300/80" /><div className="absolute left-[calc(50%-15px)] top-5 h-1 w-7 bg-amber-300/80" /><div className="absolute bottom-3 left-4 right-4 h-1 bg-rose-200/70" /><div className="absolute right-5 top-2 text-xl text-amber-100">✦</div></>}
    <div className="absolute bottom-1 right-1 h-2 w-2 rounded-full" style={{ background: accentColor }} />
  </div>;
}

export default function WorldSelector({ ui, onUnlock, onSelect }) {
  const locked = ui.phase === "play";
  return <div>
    <h3 className="mb-1 text-lg font-bold">Choose a location</h3>
    <p className="mb-3 text-xs opacity-75">{locked ? "Switch locations between shifts." : "Your upgrades, outfits, decor, companions, toys and recipes travel with you."}</p>
    <div className="grid gap-3 sm:grid-cols-3">
      {WORLDS.map((world) => {
        const unlocked = ui.unlockedWorlds?.includes(world.id) || world.id === "village";
        const current = ui.activeWorld === world.id;
        const action = () => unlocked ? onSelect(world.id) : onUnlock(world.id);
        const label = current ? "Current Location" : unlocked ? "Travel Here" : `Unlock for ${world.cost.toLocaleString()} coins`;
        return <article key={world.id} className="rounded-2xl p-2" style={{ border: `2px solid ${world.accentColor}`, background: current ? "#fff2cf" : "#fff" }}>
          <WorldBadge id={world.id} accentColor={world.accentColor} />
          <h4 className="mt-2 text-sm font-bold leading-tight">{world.name}</h4>
          <p className="mt-1 text-xs opacity-75">{world.subtitle}</p>
          <span className="mt-2 inline-block rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: `${world.accentColor}22`, color: "#264351" }}>{world.bonusLabel}</span>
          <button type="button" disabled={current || locked || (!unlocked && ui.coins < world.cost)} onClick={action} className="mt-2 w-full rounded-full px-2 py-2 text-xs font-bold disabled:cursor-not-allowed" style={{ background: current ? "#d9f2df" : "#ffe3a3", border: "1px solid #bb8e43", opacity: locked || (!unlocked && ui.coins < world.cost) ? 0.58 : 1 }}>{label}</button>
        </article>;
      })}
    </div>
  </div>;
}
