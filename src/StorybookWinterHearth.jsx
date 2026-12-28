import { lazy, Suspense, useEffect, useRef, useState } from "react";
import HearthErrorBoundary from "./components/HearthErrorBoundary.jsx";
import { useGameEngine } from "./game/useGameEngine.js";
import FoodIcon from "./components/FoodIcon.jsx";
const RecipeModal = lazy(() => import("./components/RecipeModal.jsx"));
const ShopModal = lazy(() => import("./components/ShopModal.jsx"));
const PostcardStudio = lazy(() => import("./components/PostcardStudio.jsx"));
const LettersModal = lazy(() => import("./components/LettersModal.jsx"));
import { RECIPES, goalFor, BADGES, rankFor } from "./game/constants.js";
import { getWorldById } from "./game/worldsData.js";
function StorybookWinterHearthContent() {
  const cv = useRef(null);
  const [muted, setMuted] = useState(false);
  const { ui, api } = useGameEngine(cv, setMuted);
  const [book, setBook] = useState(false), [lettersOpen, setLettersOpen] = useState(false), [shopOpen, setShopOpen] = useState(false), [sure, setSure] = useState(false);
  const [postcard, setPostcard] = useState(false), [sender, setSender] = useState("Hearth Keeper"), [recipient, setRecipient] = useState("My Family"), [customRecipient, setCustomRecipient] = useState(""), [comfort, setComfort] = useState("☕ Adrak Masala Chai"), [theme, setTheme] = useState("Golden Hour"), [dedication, setDedication] = useState("May our little hearth keep every winter night warm.");
  const pauseBeforePostcard = useRef(false);
  const pauseBeforeShop = useRef(false);
  const startCardRef = useRef(null);
  const dragOffset = useRef(null);
  const resizeOffset = useRef(null);
  const [startCardPosition, setStartCardPosition] = useState(null);
  const [startCardSize, setStartCardSize] = useState(null);
  const [startCardHidden, setStartCardHidden] = useState(false);
  const openBook = (on) => { t0.current = 0; setPress(false); setBook(on); api.current.pause(on); };
  const openShop = () => { pauseBeforeShop.current = api.current.isPaused?.() || false; api.current.pause(true); setShopOpen(true); };
  const closeShop = () => { setShopOpen(false); api.current.pause(pauseBeforeShop.current); };
  const openPostcard = () => { pauseBeforePostcard.current = api.current.isPaused?.() || false; api.current.pause(true); setPostcard(true); };
  const closePostcard = () => { setPostcard(false); api.current.pause(pauseBeforePostcard.current); };
  useEffect(() => { if (!postcard) return; const onKey = (event) => { if (event.key === "Escape") closePostcard(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [postcard]);
  const [press, setPress] = useState(false), t0 = useRef(0);
  useEffect(() => { t0.current = 0; setPress(false); }, [ui.n, ui.kind, ui.id]);
  const release = () => {
    if (!t0.current) return;
    const held = (performance.now() - t0.current) / 1000; t0.current = 0; setPress(false);
    api.current.step(held >= 0.65 && held <= 0.95);
  };
  const beginCardDrag = (event) => {
    if (event.button !== 0) return;
    const card = startCardRef.current;
    const parent = card?.parentElement;
    if (!card || !parent) return;
    const cardRect = card.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    dragOffset.current = { x: event.clientX - cardRect.left, y: event.clientY - cardRect.top, parentRect };
    setStartCardPosition({ x: cardRect.left - parentRect.left, y: cardRect.top - parentRect.top });
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const moveCardDrag = (event) => {
    if (!dragOffset.current) return;
    const { x, y, parentRect } = dragOffset.current;
    const card = startCardRef.current;
    if (!card) return;
    setStartCardPosition({
      x: Math.max(0, Math.min(event.clientX - parentRect.left - x, parentRect.width - card.offsetWidth)),
      y: Math.max(0, Math.min(event.clientY - parentRect.top - y, parentRect.height - card.offsetHeight)),
    });
  };
  const endCardDrag = () => { dragOffset.current = null; };
  const beginCardResize = (event) => {
    if (event.button !== 0) return;
    const card = startCardRef.current;
    if (!card) return;
    resizeOffset.current = { x: event.clientX, y: event.clientY, width: card.offsetWidth, height: card.offsetHeight };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
  };
  const moveCardResize = (event) => {
    if (!resizeOffset.current) return;
    const { x, y, width, height } = resizeOffset.current;
    const parent = startCardRef.current?.parentElement;
    if (!parent) return;
    setStartCardSize({
      width: Math.max(240, Math.min(width + event.clientX - x, parent.clientWidth)),
      height: Math.max(170, Math.min(height + event.clientY - y, parent.clientHeight)),
    });
  };
  const endCardResize = () => { resizeOffset.current = null; };



  const pill = "backdrop-blur-md rounded-full px-3 py-2 font-bold shadow-lg border";
  const frost = { background: "rgba(255,240,205,.18)", borderColor: "#f3cd7a", color: "#fff3d6" };
  const recipe = RECIPES[ui.kind];
  const goal = goalFor(ui.day), progress = Math.min(ui[goal.key] || 0, goal.need);
  const stars = ui.score >= 250 ? 3 : ui.score >= 130 ? 2 : ui.score >= 45 ? 1 : 0;
  const world = getWorldById(ui.activeWorld);

  return (
    <div className="winter-hearth relative w-full overflow-hidden select-none" style={{ height: "100vh", minHeight: "100dvh", fontFamily: "Georgia, serif" }}>
      <canvas ref={cv} className="absolute inset-0 w-full h-full" style={{ touchAction: "none" }} />
      <div className="game-hud absolute top-2 left-2 right-2 flex justify-between gap-1 text-sm">
        <div className="game-stats flex gap-1">
          <div className={pill} style={frost}>🪙 {ui.coins}</div>
          <div className={pill} style={{ background: "rgba(30,18,36,.85)", borderColor: "#f3cd7a", color: "#fff3d6", ...(ui.combo >= 3 && { borderColor: "#ffb12b", animation: "flame .5s ease-in-out infinite alternate" }) }}>🔔 Combo x{Math.min(ui.combo, 5)}</div>
        </div>
        <div className="game-actions flex gap-1">
          <button title="Choose a location" className={pill} style={{ ...frost, borderColor: world.accentColor }} onClick={openShop}>{ui.activeWorld === "station" ? "🚂 Station" : ui.activeWorld === "dallake" ? "Dal Lake" : ui.activeWorld === "houseboat" ? "Royal Salon" : "❄️ Village"}</button>
          <button aria-label="Recipe book" className={pill} style={frost} onClick={() => openBook(true)}>📖</button>
          <button aria-label="Go to shop" title="Browse wardrobe and upgrades" className={pill} style={frost} onClick={openShop}>Shop</button>
          <button aria-label="Family Letters" className={pill + " relative"} style={frost} onClick={() => setLettersOpen(true)}>💌{ui.newLetter && <span className="absolute right-0 top-0 h-2 w-2 rounded-full" style={{ background: "#ffd257" }} />}</button>
          <div className={pill} style={frost}>⏱ {Math.ceil(ui.time)}s</div>
          <button title="Capture a Winter Memory" aria-label="Capture a Winter Memory" className={pill} style={frost} onClick={openPostcard}>📷</button>
          <button aria-label="Toggle sound" className={pill} style={frost} onClick={() => api.current.mute()}>{muted ? "🔇" : "🔊"}</button>
        </div>
      </div>
      <style>{"@keyframes flame{from{box-shadow:0 -2px 8px 2px #ff7a18,0 0 3px #ffd257}to{box-shadow:0 -6px 16px 4px #ff3d0a,0 0 8px #ffd257}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}"}</style>
      {ui.phase === "play" && (
        <div className="game-goal absolute top-14 left-2 right-2 mx-auto max-w-xs rounded-2xl px-3 py-1 text-xs text-center pointer-events-none" style={{ background: "rgba(30,18,36,.82)", color: "#fff3d6" }}>
          <b>Day {ui.day} goal: {goal.label(goal.need)}</b> ({progress}/{goal.need}){progress >= goal.need && " ✓ +30 chest"}
          <div className="h-1 rounded-full mt-1" style={{ background: "rgba(255,255,255,.2)" }}><div className="h-1 rounded-full" style={{ width: (progress / goal.need) * 100 + "%", background: "#ffd257" }} /></div>
        </div>
      )}
      {ui.phase === "play" && <div className="game-music absolute top-[6.25rem] left-1/2 -translate-x-1/2 rounded-full px-2 py-1 text-[10px] font-bold pointer-events-none" style={{ background: "rgba(30,18,36,.72)", border: "1px solid rgba(243,205,122,.65)", color: "rgba(255,243,214,.88)" }}>♫ {[["Pahadi Santoor", "Santoor"], ["Rain & Fireplace", "Fireplace"], ["Sleigh & Tabla", "Sleigh & Tabla"]][ui.station || 0][1]}</div>}
      {ui.phase === "play" && (
        <div className="cook-panel absolute bottom-2 left-2 right-2 mx-auto max-w-md rounded-3xl px-3 pb-2 pt-3 text-center backdrop-blur-md shadow-2xl" style={{ height: 198, background: "rgba(255,247,232,.93)", border: "3px solid #e6b654", color: "#5a1b1b" }}>
          {recipe && <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 text-xs font-bold" style={{ background: ui.tapri ? "#ffcf7a" : "#f6d5dc", border: "2px solid #e6b654" }}>{ui.activeWorld === "houseboat" ? "ROYAL HEARTH SALON" : ui.tapri ? "☕ Chai Tapri" : "🥐 Winter Bakery"}</div>}
          {!recipe ? <div className="pt-14 text-lg">A villager is on the way…</div> : ui.n >= 3 ? (
            <>
              <div className="font-bold pb-1 border-b border-yellow-600">{recipe.name} is ready</div>
              <div className="flex gap-2 mt-4 items-stretch"><button disabled={ui.busy || ui.sprinkling} onClick={() => api.current.step()} className="flex-1 py-4 rounded-full text-2xl font-bold text-white animate-pulse" style={{ background: "#1f9d55", boxShadow: "0 0 24px #45e08c" }}>Serve</button>
              <button disabled={ui.busy || ui.sprinkling || ui.magic} onClick={() => api.current.sprinkle()} className="rounded-full px-3 text-sm font-bold" style={{ background: "#f7cd68", border: "2px solid #c99a2e" }}>{ui.magic ? "✨ Sprinkled" : ui.sprinkling ? "Sprinkling…" : "✨ Sprinkle Magic"}</button></div>
            </>
          ) : (
            <>
              <style>{"@keyframes nudge{50%{transform:translateY(-4px)}}@keyframes fill{from{stroke-dashoffset:120}to{stroke-dashoffset:0}}"}</style>
              <div className="font-bold leading-6 pb-1 border-b border-yellow-600">{recipe.name}</div>
              <div className="flex gap-2 mt-3">
                {recipe.steps.map((label, i) => (
                  <button key={label} disabled={i !== ui.n || ui.cook > 0} onClick={(e) => { if (i !== 1 || e.detail === 0) api.current.step(); }}
                    onPointerDown={(e) => { if (i !== 1) return; e.currentTarget.setPointerCapture(e.pointerId); t0.current = performance.now(); setPress(true); }}
                    onPointerUp={release} onPointerCancel={() => { t0.current = 0; setPress(false); }} onContextMenu={(e) => e.preventDefault()}
                    className="relative flex-1 rounded-2xl py-1"
                    style={{ border: i === ui.n ? "4px solid #f5b82e" : "4px solid #eadfca", background: i < ui.n ? "#d9f2df" : "#fff", boxShadow: i === ui.n ? "0 0 18px #ffc94d" : "none", opacity: i > ui.n ? 0.55 : 1, touchAction: "none", animation: i === ui.n && !ui.cook && !press ? "nudge .9s infinite" : "none" }}>
                    <FoodIcon kind={ui.kind} n={i + 1} />
                    {i === 1 && press && (
                      <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: "rotate(-90deg)" }}>
                        <circle cx="32" cy="32" r="28" fill="none" stroke="#35c46a" strokeWidth="8" pathLength="120" strokeDasharray="30 90" strokeDashoffset="-65" />
                        <circle cx="32" cy="32" r="28" fill="none" stroke="#f5b82e" strokeWidth="4" pathLength="120" strokeDasharray="120" style={{ animation: "fill 1.2s linear forwards" }} />
                      </svg>
                    )}
                    <div className="text-xs font-bold">{i < ui.n ? "✓" : i + 1 + "."} {i === 1 && ui.cook > 0 ? "Cooking…" : label}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {ui.phase !== "play" && (
        <div className={"absolute inset-0 flex justify-center " + (ui.phase === "start" ? "items-end p-2 pb-5 pointer-events-none" : "items-center p-4")} style={{ background: ui.phase === "start" ? "transparent" : "rgba(8,12,34,.45)" }}>
          {ui.phase === "start" && startCardHidden && <button onClick={() => setStartCardHidden(false)} className="pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 font-bold shadow-lg" style={{ background: "#fff7e8", border: "3px solid #e6b654", color: "#5a1b1b" }}>Open Winter Hearth</button>}
          {!(ui.phase === "start" && startCardHidden) && <>
          <div ref={ui.phase === "start" ? startCardRef : null} className={(ui.phase === "start" ? "px-3 py-2" : "p-6") + " pointer-events-auto rounded-3xl text-center max-w-sm w-full shadow-2xl max-h-full overflow-y-auto"} style={{ background: "#fff7e8", border: "4px solid #e6b654", color: "#5a1b1b", ...(ui.phase === "start" ? { position: startCardPosition ? "absolute" : "relative", width: startCardSize?.width, height: startCardSize?.height, maxWidth: "calc(100vw - 1rem)", maxHeight: "calc(100dvh - 1rem)", boxSizing: "border-box", ...(startCardPosition ? { left: startCardPosition.x, top: startCardPosition.y } : {}) } : {}) }}>
            {ui.phase === "start" && <div className="mb-1 flex items-center justify-between gap-2">
              <div onPointerDown={beginCardDrag} onPointerMove={moveCardDrag} onPointerUp={endCardDrag} onPointerCancel={endCardDrag} className="flex-1 cursor-grab touch-none select-none text-[10px] font-bold uppercase tracking-widest opacity-55 active:cursor-grabbing" title="Drag to move this panel">Drag panel</div>
              <button onClick={() => setStartCardHidden(true)} aria-label="Close Winter Hearth panel" title="Close panel" className="rounded-full px-2 text-lg leading-6" style={{ background: "#f1dfc1" }}>×</button>
            </div>}
            <h1 className="text-3xl font-bold mb-2">{ui.phase === "start" ? "Winter Hearth" : "Day " + ui.day + " done"}</h1>
            {ui.phase === "start" ? <p className="mb-2 text-sm">Tap the glowing step, then serve. Tap a villager to cook their order first.<br />Rank: <b>{rankFor(ui.life?.coins || 0)}</b> ({ui.life?.coins || 0} lifetime coins)<br />Day {ui.day} goal: {goal.label(goal.need)}</p> : (
              <><div className="text-4xl" style={{ color: "#e0a526" }}>{"★".repeat(stars) + "☆".repeat(3 - stars)}</div><p className="my-2">{ui.served} orders served. {ui.chest ? "Goal met, chest opened!" : "Goal missed: " + goal.label(goal.need) + "."}</p>
                <dl className="text-sm mb-3 text-left">
                  {[['Coins earned', ui.score - ui.tips - ui.perf], ['Tips', ui.tips], ['Perfect bonuses', ui.perf], ['Goal chest', ui.chest], ['Total today', ui.score + ui.chest], ['Best combo', 'x' + ui.best], ['In your purse', '🪙 ' + ui.coins]].map(([label, value]) => <div key={label} className="flex justify-between border-b border-yellow-600/30"><dt>{label}</dt><dd className="font-bold">{value}</dd></div>)}
                </dl>
                <div className="grid grid-cols-2 gap-1 mb-3">
                  {BADGES.map(([id, name, how]) => <div key={id} className="rounded-xl p-1 text-xs" style={{ border: "2px solid #e6b654", background: ui.badges?.[id] ? "#ffe9a8" : "#fff", opacity: ui.badges?.[id] ? 1 : 0.55 }}><b className="block">{ui.badges?.[id] ? "🏅" : "🔒"} {name}</b>{how}</div>)}
                </div>
                <button onClick={openShop} className="px-5 py-2 mb-3 rounded-full font-bold" style={{ background: "#ffe3a3", border: "2px solid #e6b654" }}>Visit the Shop</button>
                </>
            )}
            <button onClick={() => api.current.start()} className="px-8 py-3 rounded-full text-lg font-bold text-white" style={{ background: "#b3152f" }}>{ui.phase === "start" ? "Start Shift" : "Start Next Day"}</button>
            {ui.phase === "start" && <button className="block mx-auto mt-2 text-xs underline opacity-70" onClick={() => { if (sure) api.current.reset(); setSure(!sure); }}>{sure ? "Tap again to erase all progress" : "Reset progress"}</button>}
            {ui.phase === "start" && <div onPointerDown={beginCardResize} onPointerMove={moveCardResize} onPointerUp={endCardResize} onPointerCancel={endCardResize} aria-label="Resize panel" title="Drag to resize" className="absolute bottom-1 right-1 h-5 w-5 cursor-nwse-resize touch-none" style={{ background: "linear-gradient(135deg, transparent 48%, #c99a2e 49%, #c99a2e 57%, transparent 58%, transparent 68%, #c99a2e 69%, #c99a2e 77%, transparent 78%)" }} />}
          </div>
          </>}
        </div>
      )}
      {shopOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-3" style={{ background: "rgba(8,12,34,.65)" }}>
          <section role="dialog" aria-modal="true" aria-label="Wardrobe and shop" className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-3xl p-4 shadow-2xl" style={{ background: "#fff7e8", border: "4px solid #e6b654", color: "#5a1b1b" }}>
            <button autoFocus onClick={closeShop} aria-label="Close shop" className="sticky top-0 float-right rounded-full px-3 py-1 font-bold" style={{ background: "#f1dfc1" }}>Close ×</button>
            <h2 className="mb-3 pr-16 text-2xl font-bold">Wardrobe &amp; Shop</h2>
            <Suspense fallback={<p>Loading shop…</p>}><ShopModal ui={ui} onBuy={(id, cost) => api.current.buy(id, cost)} onDecor={(id, cost) => api.current.decor(id, cost)} onUnlockWorld={(id) => api.current.unlockWorld(id)} onSelectWorld={(id) => api.current.selectWorld(id)} /></Suspense>
          </section>
        </div>
      )}
      {book && <Suspense fallback={null}><RecipeModal open={book} onClose={() => openBook(false)} served={ui.life?.served} /></Suspense>}
      {postcard && <Suspense fallback={null}><PostcardStudio ui={ui} api={api} sender={sender} setSender={setSender} recipient={recipient} setRecipient={setRecipient} customRecipient={customRecipient} setCustomRecipient={setCustomRecipient} comfort={comfort} setComfort={setComfort} theme={theme} setTheme={setTheme} dedication={dedication} setDedication={setDedication} onClose={closePostcard} /></Suspense>}
      {lettersOpen && <Suspense fallback={null}><LettersModal letters={ui.letters} onClose={() => setLettersOpen(false)} /></Suspense>}
    </div>
  );
}

export default function StorybookWinterHearth() {
  return <HearthErrorBoundary><StorybookWinterHearthContent /></HearthErrorBoundary>;
}
