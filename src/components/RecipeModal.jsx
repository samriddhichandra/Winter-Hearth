import { RECIPES } from "../game/constants.js";
import FoodIcon from "./FoodIcon.jsx";

export default function RecipeModal({ open, onClose, served = {} }) {
  if (!open) return null;
  return <div className="absolute inset-0 z-20 flex items-center justify-center p-4" style={{ background: "rgba(8,12,34,.6)" }}>
    <div role="dialog" aria-label="Recipe book" className="rounded-2xl p-5 max-w-sm w-full max-h-full overflow-y-auto shadow-2xl" style={{ background: "#fff7e8", border: "8px double #8a5030", color: "#5a1b1b" }}>
      <h2 className="text-2xl font-bold text-center mb-2">Recipe book</h2>
      {Object.entries(RECIPES).map(([id, recipe]) => <div key={id} className="flex items-center gap-2 border-b border-yellow-600/40 py-1">
        <FoodIcon kind={id} n={3} /><div className="flex-1"><b className="block text-sm">{recipe.name}</b><span className="text-xs">{recipe.steps.join(", ")}</span></div><b className="text-sm">×{served[id] || 0}</b>
      </div>)}
      <button onClick={onClose} className="block mx-auto mt-3 px-6 py-2 rounded-full font-bold text-white" style={{ background: "#b3152f" }}>Close book</button>
    </div>
  </div>;
}
export const ScrapbookModal = RecipeModal;
