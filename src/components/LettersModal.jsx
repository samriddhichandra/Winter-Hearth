import { useEffect } from "react";
import { LETTERS } from "../game/constants.js";

const CSS = `
.fl{font-family:Georgia,"Playfair Display",serif;color:#54372b;background:radial-gradient(ellipse at 50% 30%,#fbf3e4 55%,#ecdcbd);border:1px solid rgba(139,94,43,.45);box-shadow:inset 0 0 0 6px #fbf3e4,inset 0 0 0 7px rgba(139,94,43,.28),0 26px 70px rgba(8,8,23,.6)}
.fl :focus-visible{outline:2px solid #8d2f27;outline-offset:3px}
.fl-note{position:relative;padding:16px 18px;background:repeating-linear-gradient(transparent 0 25px,rgba(139,94,43,.14) 25px 26px),#fffaee;border:1px solid rgba(139,94,43,.28);box-shadow:0 8px 14px -8px rgba(70,40,15,.5);transform:rotate(-.6deg)}
.fl-note:nth-child(even){transform:rotate(.6deg)}
.fl-env{position:relative;overflow:hidden;min-height:136px;background:#e9d9b9;border:1px solid rgba(139,94,43,.35);box-shadow:0 6px 10px -7px rgba(70,40,15,.5)}
`;

export default function LettersModal({ letters: collected = [], onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const count = LETTERS.filter((l) => collected?.includes(l.id)).length;

  return <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#171327]/70 p-3" onClick={onClose}>
    <style>{CSS}</style>
    <section role="dialog" aria-modal="true" aria-label="Family letters" className="fl flex max-h-[86vh] w-full max-w-md flex-col rounded-md p-6" onClick={(e) => e.stopPropagation()}>
      <header className="relative border-b border-dashed pb-4 text-center" style={{ borderColor: "#b89258" }}>
        <button aria-label="Close letters" className="absolute -right-1 -top-2 text-3xl" onClick={onClose}>×</button>
        <h2 className="text-3xl">Family Letters</h2>
        <p className="mt-1 text-sm italic">{count} of {LETTERS.length} letters have arrived</p>
        <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
          {LETTERS.map((l) => <span key={l.id} className="h-3 w-3 rounded-full" style={collected?.includes(l.id) ? { background: l.stampColor, boxShadow: "inset -2px -2px 3px rgba(0,0,0,.3)" } : { border: "1px dashed #b89258" }} />)}
        </div>
      </header>
      <div className="mt-2 min-h-0 space-y-4 overflow-y-auto px-2 py-3">
        {LETTERS.map((letter) => collected?.includes(letter.id) ? <article key={letter.id} className="fl-note">
          <svg className="float-right ml-3" width="40" height="48" viewBox="0 0 40 48" aria-hidden="true">
            <rect x="2" y="2" width="36" height="44" fill="#fffaf0" stroke="#d9c39a" strokeWidth="3" strokeDasharray="0 5.5" strokeLinecap="round" />
            <rect x="6" y="6" width="28" height="36" fill={letter.stampColor} />
            <path d="M20 14v20M11 19l18 10M29 19L11 29" stroke="#fffaf0" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h3 className="text-base font-bold">{letter.tag}</h3>
          <p className="mt-1 text-sm italic leading-[26px]">{letter.text}</p>
          <p className="mt-1 text-right text-sm">— {letter.from}</p>
        </article> : <article key={letter.id} className="fl-env">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 100L42 48M100 100L58 48" stroke="#b89258" strokeWidth=".4" fill="none" />
            <path d="M0 0L50 56L100 0Z" fill="#f4e7ca" stroke="#b89258" strokeWidth=".5" />
          </svg>
          <svg className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <circle cx="17" cy="17" r="15" fill="#8d2f27" stroke="#6b1a1c" strokeWidth="3" />
            <circle cx="17" cy="17" r="8" fill="none" stroke="#e5a19a" strokeOpacity=".7" />
          </svg>
          <h3 className="absolute inset-x-0 top-2 text-center text-sm italic">A letter yet to arrive</h3>
          <p className="absolute inset-x-3 bottom-2 text-center text-xs">Serve a happy villager and keep an eye on the counter.</p>
        </article>)}
      </div>
    </section>
  </div>;
}