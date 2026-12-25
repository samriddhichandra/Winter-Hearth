import { useEffect, useId, useRef, useState } from "react";
import { LETTERS } from "../game/constants.js";

const SERIF = 'Georgia, "Playfair Display", serif';
const THEMES = [
  { name: "Golden Hour", foil: "#b7852f", tint: "#f9e7bd", ink: "#5a3a1c", sky: "#db9b4b" },
  { name: "Snowfall Memories", foil: "#6f95a8", tint: "#e8f1f1", ink: "#2f4652", sky: "#a6c9d6" },
  { name: "Little Diya Wishes", foil: "#a4472f", tint: "#f8e0cb", ink: "#5b2a1e", sky: "#b65b43" },
  { name: "Moonlit Winter", foil: "#c5a55a", tint: "#e6e4ee", ink: "#222d52", sky: "#26375f" },
];
const RECIPIENTS = ["My Family", "A Best Friend", "Someone I Miss", "Myself ♥", "Custom name"];
const COMFORTS = ["☕ Adrak Masala Chai", "🍯 Crispy Jalebi", "🍫 Warm Cocoa", "✨ Snowy Stargazing"];

// Display only: state and export keep the original values.
const plain = (value = "") => value.replace(/^[^\p{L}\p{N}]+|\s*♥$/gu, "");

function wrap(text, width, maxLines) {
  const lines = [""];
  const words = text.trim().split(/\s+/).flatMap((w) => w.match(new RegExp(`.{1,${width}}`, "gu")) || []);
  words.forEach((word) => {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (next.length <= width) lines[lines.length - 1] = next;
    else lines.push(word);
  });
  const cut = lines.length > maxLines;
  const out = lines.slice(0, maxLines);
  if (cut) out[maxLines - 1] = `${out[maxLines - 1].slice(0, width - 1)}…`;
  return { lines: out, cut };
}

function Marigold({ x, y, color }) {
  return <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth="1">
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-5C-7-12-4-19 0-17C4-19 7-12 0-5" transform={`rotate(${i * 30})`} />)}
    <circle r="5" /><circle r="2" fill={color} />
  </g>;
}

function Snowflake({ x, y, color }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none">
    {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 0V-18M0-11L-5-15M0-11L5-15" transform={`rotate(${a})`} />)}
  </g>;
}

function Seal({ x, y, id }) {
  return <g transform={`translate(${x} ${y})`}>
    <defs><radialGradient id={id} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#d9555a" /><stop offset=".55" stopColor="#9d1f2c" /><stop offset="1" stopColor="#560c17" /></radialGradient></defs>
    <path d="M-1-34C12-37 17-27 27-23C37-15 30-5 34 6C34 19 22 20 15 29C5 38-5 30-17 31C-29 27-27 15-33 6C-37-7-27-13-24-24C-16-33-10-30-1-34Z" fill={`url(#${id})`} style={{ filter: "drop-shadow(1px 3px 2px rgba(60,15,10,.45))" }} />
    <circle r="22" fill="none" stroke="#5d0e18" strokeWidth="3" /><circle r="20" fill="none" stroke="#e58a85" strokeOpacity=".5" />
    {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0-3C-7-10-3-16 0-16C3-16 7-10 0-3" fill="#7b1420" stroke="#e58a85" strokeOpacity=".6" transform={`rotate(${a})`} />)}
  </g>;
}

function Card({ back, look, uid, scene, day, recipient, comfort, sender, text }) {
  const long = text.length > 100;
  const body = wrap(text || "Your wish will appear here.", back ? (long ? 34 : 28) : (long ? 64 : 52), back ? 9 : 4);
  const { foil, ink, tint, sky } = look;
  return <svg data-postcard-front={back ? undefined : ""} viewBox="0 0 600 400" className="block h-full w-full" role="img" aria-label={back ? "Back of postcard" : `Postcard to ${recipient} from ${sender}: ${text}`} fontFamily={SERIF} fill={ink}>
    <rect width="600" height="400" fill={tint} />
    <rect x="10" y="10" width="580" height="380" fill="none" stroke={foil} strokeWidth="4" />
    <rect x="18" y="18" width="564" height="364" fill="none" stroke={foil} />
    {back ? <>
      <path d="M335 55V345" stroke={foil} />
      {body.lines.map((line, i) => <text key={i} x="45" y={90 + i * 25} fontSize={long ? 14 : 17} fontStyle="italic">{line}</text>)}
      <text x="360" y="205" fontSize="13">To</text>
      <text x="360" y="235" fontSize={recipient.length > 22 ? 13 : 19}>{recipient}</text>
      {[245, 285, 325].map((y) => <path key={y} d={`M360 ${y}H555`} stroke={foil} strokeDasharray="2 4" />)}
      <text x="45" y="345" fontSize="15">{sender}</text>
      <Snowflake x={530} y={80} color={foil} /><Marigold x={470} y={80} color={foil} />
    </> : <>
      <clipPath id={`${uid}c`}><rect x="34" y="34" width="532" height="208" /></clipPath>
      <g clipPath={`url(#${uid}c)`}>
        <rect x="34" y="34" width="532" height="208" fill={sky} />
        {scene ? <image href={scene} x="34" y="34" width="532" height="208" preserveAspectRatio="xMidYMid slice" /> : <><circle cx="150" cy="100" r="26" fill="#fff2cc" /><path d="M34 210Q180 140 330 205T566 185V242H34Z" fill="#fff8ea" /></>}
      </g>
      <rect x="34" y="34" width="532" height="208" fill="none" stroke={foil} strokeWidth="2" />
      <g transform="translate(472 44) rotate(3)">
        <rect width="82" height="100" fill="#fff9e9" />
        <rect width="82" height="100" fill="none" stroke={tint} strokeWidth="6" strokeDasharray="0 10" strokeLinecap="round" />
        <rect x="8" y="8" width="66" height="84" fill={sky} stroke={foil} />
        <Snowflake x={41} y={38} color="#fff9e9" />
        <rect x="9" y="62" width="64" height="29" fill="#fff9e9" />
        <g textAnchor="middle" fontSize="7" letterSpacing=".6" fill="#54372b"><text x="41" y="73">WINTER HEARTH</text><text x="41" y="85">• DAY {day} •</text></g>
      </g>
      <g stroke="#4a342b" fill="none" opacity=".75">
        <circle cx="440" cy="120" r="34" strokeWidth="1.5" /><circle cx="440" cy="120" r="29" />
        {[108, 118, 128, 138].map((y) => <path key={y} d={`M466 ${y}q14-7 28 0t28 0t28 0`} />)}
        <text x="440" y="123" textAnchor="middle" fontSize="11" fill="#4a342b" stroke="none">♥</text>
      </g>
      {body.lines.map((line, i) => <text key={i} x="62" y={272 + i * 20} fontSize={long ? 14 : 17} fontStyle="italic">{line}</text>)}
      <text x="556" y="170" textAnchor="end" fontSize="13" fontStyle="italic" stroke={tint} strokeWidth="4" paintOrder="stroke">♥ {comfort}</text>
      <text x="482" y="362" textAnchor="end" fontSize="18" fontStyle="italic">{sender}</text>
      <Seal x={530} y={338} id={`${uid}s`} />
      <Marigold x={38} y={362} color={foil} /><Snowflake x={38} y={38} color={foil} />
      <Marigold x={38} y={242} color={foil} /><Snowflake x={566} y={242} color={foil} />
    </>}
  </svg>;
}

const noise = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/></filter><rect width="160" height="160" filter="url(#n)" opacity=".09"/></svg>')}")`;

const CSS = `
.pc{font-family:${SERIF};color:#54372b;background:${noise},radial-gradient(ellipse at 50% 35%,#fbf3e4 55%,#ecdcbd);border:1px solid rgba(139,94,43,.45);box-shadow:inset 0 0 0 6px #fbf3e4,inset 0 0 0 7px rgba(139,94,43,.28),0 30px 90px rgba(8,8,23,.65)}
.pc h3{font-size:10px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:10px}
.pc-line{display:block;width:100%;background:transparent;border:0;border-bottom:1.5px dashed #b89258;padding:6px 2px;font:italic 17px ${SERIF};outline:none}
.pc-line:focus{border-bottom-style:solid;border-bottom-color:#8d2f27}
.pc :focus-visible{outline:2px solid #8d2f27;outline-offset:3px}
.pc-pick{padding:3px 0;margin-right:16px;font-size:14px;border-bottom:2px solid transparent}
.pc-pick[aria-pressed=true]{border-color:#8d2f27;font-style:italic}
.pc-tilt{transform:perspective(1000px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d;transition:transform .18s ease-out}
.pc-flip{position:relative;aspect-ratio:3/2;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.3,.7,.2,1)}
.pc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 2px 2px rgba(70,40,15,.2),0 18px 34px -12px rgba(70,40,15,.5)}
.pc-stamp{padding:6px;background:#fffaf0;border:3px dotted #d9c39a;transition:transform .2s}
.pc-stamp[aria-pressed=true]{transform:translateY(-4px) rotate(-2deg);box-shadow:0 7px 12px -5px rgba(70,40,15,.45)}
.pc-note{position:relative;display:block;width:100%;text-align:left;background:#fffaee;padding:18px 14px 10px;border:1px solid rgba(139,94,43,.28);box-shadow:0 5px 9px -5px rgba(70,40,15,.4);transform:rotate(-.6deg)}
.pc-note:nth-child(even){transform:rotate(.6deg)}
.pc-pulse{animation:pc-pulse 1.1s ease-out 2}
@keyframes pc-pulse{40%{transform:scale(1.18)}}
@media (prefers-reduced-motion:reduce){.pc-tilt,.pc-flip,.pc-stamp{transition:none}.pc-pulse{animation:none}}
@media (max-width:640px){.pc h3{margin-bottom:6px}.pc-line{font-size:16px}.pc-pick{display:inline-block;margin:0 10px 8px 0;font-size:13px}.pc-mobile-title{padding-right:24px}}
`;

export default function PostcardStudio({ ui, api, sender, setSender, recipient, setRecipient, customRecipient, setCustomRecipient, comfort, setComfort, theme, setTheme, dedication, setDedication, onClose }) {
  const uid = useId().replace(/:/g, "");
  const tilt = useRef(null);
  const [scene, setScene] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [status, setStatus] = useState(null); // { key, ok }

  useEffect(() => {
    try { setScene(document.querySelector("canvas.absolute")?.toDataURL() ?? null); } catch { setScene(null); }
  }, []);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const recipientText = recipient === "Custom name" ? customRecipient || "Someone dear" : recipient;
  const look = THEMES.find((t) => t.name === theme) || THEMES[0];
  const unlocked = LETTERS.filter((l) => ui.letters?.includes(l.id)).reverse();
  const key = JSON.stringify([sender, recipientText, comfort, theme, dedication]);
  const current = status?.key === key ? status : null;
  const card = { look, scene, day: ui.day, recipient: plain(recipientText), comfort: plain(comfort), sender, text: dedication };
  const shortened = wrap(dedication, dedication.length > 100 ? 64 : 52, 4).cut;

  const makeWish = () => {
    const to = plain(recipientText), treat = plain(comfort);
    const wishes = [
      `Dear ${to}, may ${treat} find its way to you this winter. With all my warmth, ${sender}.`,
      `For ${to}: may the glow of ${treat} stay close through every snowy evening. Always, ${sender}.`,
      `May this winter bring ${to} a little ${treat}, a softer night, and a bright new morning. With love, ${sender}.`,
      `To ${to}, a small wish for warm hands, kind company, and ${treat} beneath the winter stars. From ${sender}.`,
    ];
    setDedication(wishes[Math.floor(Math.random() * wishes.length)]);
  };

  const download = async () => {
    try {
      await api.current.exportPostcard({ recipient: recipientText, dedicationText: dedication, sender, comfortTag: comfort, theme, day: ui.day });
      setStatus({ key, ok: true });
    } catch (error) {
      console.error(error);
      setStatus({ key, ok: false });
    }
  };

  const move = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    tilt.current.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 12}deg`);
    tilt.current.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 10}deg`);
  };
  const rest = () => { tilt.current.style.setProperty("--rx", "0deg"); tilt.current.style.setProperty("--ry", "0deg"); };

  return <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#171327]/75 p-2 sm:p-5" onClick={onClose}>
    <style>{CSS}</style>
    <section role="dialog" aria-modal="true" aria-label="Postcard studio" className="pc relative max-h-[96vh] w-full max-w-6xl overflow-y-auto rounded-md p-3 sm:p-9" onClick={(e) => e.stopPropagation()}>
      <button aria-label="Close postcard studio" onClick={onClose} className="absolute right-4 top-3 text-3xl">×</button>
      <header className="pc-mobile-title mb-4 text-center sm:mb-7">
        <h2 className="text-2xl sm:text-4xl">Craft Your Winter Postcard</h2>
        <p className="mt-2 italic opacity-80">Some moments deserve to stay a little longer.</p>
      </header>
      <div className="grid gap-5 sm:gap-9 lg:grid-cols-[1.15fr_.85fr]">
        <div className="min-w-0">
          <div onPointerMove={move} onPointerLeave={rest} className="p-2">
            <div ref={tilt} className="pc-tilt">
              <div className="pc-flip" style={{ transform: flipped ? "rotateY(180deg)" : "none" }}>
                <div className="pc-face" aria-hidden={flipped}><Card {...card} uid={`${uid}f`} /></div>
                <div className="pc-face" aria-hidden={!flipped} style={{ transform: "rotateY(180deg)" }}><Card {...card} back uid={`${uid}b`} /></div>
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-sm italic">
            <span>{shortened && !flipped ? "Long wish: the front shows the opening lines." : ""}</span>
            <button className="underline underline-offset-4" onClick={() => setFlipped(!flipped)}>{flipped ? "Turn to the front" : "Flip to the back"}</button>
          </div>
          <h3 className="mt-7">Choose a stamp</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{THEMES.map((t) => <button key={t.name} aria-pressed={theme === t.name} onClick={() => setTheme(t.name)} className="pc-stamp">
            <svg viewBox="0 0 80 56" className="w-full" style={{ border: `2px solid ${t.foil}` }} aria-hidden="true">
              <rect width="80" height="56" fill={t.sky} />
              <circle cx="60" cy="15" r="7" fill={t.tint} />
              <path d="M0 42Q22 27 44 41T80 36V56H0Z" fill={t.tint} />
              {t.name === "Little Diya Wishes" ? <path d="M27 39q13 13 26 0zM40 37q-8-8 0-17q8 9 0 17" fill="#ffd56b" stroke={t.ink} /> : <Snowflake x={22} y={21} color="#fffaf0" />}
            </svg>
            <span className="mt-1 block text-xs">{t.name}</span>
          </button>)}</div>
        </div>
        <div className="space-y-6">
          <label className="block"><h3>Signed with warmth by</h3><input className="pc-line" maxLength={28} value={sender} onChange={(e) => setSender(e.target.value.slice(0, 28))} /></label>
          <div>
            <h3>Recipient</h3>
            {RECIPIENTS.map((item) => <button key={item} className="pc-pick" aria-pressed={recipient === item} onClick={() => setRecipient(item)}>{plain(item)}</button>)}
            {recipient === "Custom name" && <input className="pc-line mt-2" aria-label="Custom recipient" placeholder="A name close to your heart" value={customRecipient} onChange={(e) => setCustomRecipient(e.target.value.slice(0, 36))} />}
          </div>
          <div><h3>Comfort</h3>{COMFORTS.map((item) => <button key={item} className="pc-pick" aria-pressed={comfort === item} onClick={() => setComfort(item)}>{plain(item)}</button>)}</div>
          <div>
            <label><h3>Your dedication</h3><textarea className="pc-line resize-y" rows={3} value={dedication} onChange={(e) => setDedication(e.target.value)} /></label>
            <button onClick={makeWish} className="mt-2 text-sm underline underline-offset-4">Write a little wish for me</button>
          </div>
          <div>
            <h3>Best visitor notes</h3>
            {unlocked.length ? <div className="max-h-48 space-y-3 overflow-y-auto p-2">{unlocked.map((letter, index) => <button key={letter.id} className="pc-note" onClick={() => setDedication(letter.text)}>
              <svg className="absolute left-3 top-0" width="12" height="28" viewBox="0 0 12 28" fill="none" stroke="#8d8a84" strokeWidth="1.5" aria-hidden="true"><path d="M3 7V22a3 3 0 006 0V5a4 4 0 00-8 0v17" /></svg>
              {index === 0 && <span className="absolute right-0 top-0 px-3 py-0.5 text-[10px] tracking-[0.14em]" style={{ background: "linear-gradient(100deg,#b98a2e,#f7df94,#b98a2e)" }}>TOP MEMORY</span>}
              <span className="block text-xs font-bold">{letter.tag}</span>
              <span className="block text-sm italic leading-relaxed">“{letter.text}”</span>
              <span className="block text-right text-xs">{letter.from}</span>
            </button>)}</div> : <p className="text-sm italic">Your collected visitor notes will appear here.</p>}
          </div>
          <button onClick={download} className="w-full rounded-sm px-4 py-3 text-lg shadow-lg" style={{ background: "#8d2f27", color: "#fff5df" }}>Download Keepsake Postcard</button>
          <div aria-live="polite">
            {current?.ok && <div className="flex items-center justify-center gap-3 italic">
              <svg className="pc-pulse" width="44" height="44" viewBox="-40 -40 80 80" aria-hidden="true"><Seal x={0} y={0} id={`${uid}d`} /></svg>
              Your little piece of winter is ready. ♥
            </div>}
            {current && !current.ok && <p className="text-center text-sm">The postcard didn’t download. Please try the button again.</p>}
          </div>
        </div>
      </div>
    </section>
  </div>;
}
