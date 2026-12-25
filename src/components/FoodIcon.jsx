import { useEffect, useRef } from "react";
import { drawFood } from "../game/canvasPrimitives.js";

export default function FoodIcon({ kind, n }) {
  const ref = useRef(null);
  useEffect(() => { const context = ref.current?.getContext("2d"); if (context) { context.clearRect(0, 0, 120, 110); drawFood(context, kind, n, 58, 98); } }, [kind, n]);
  return <canvas ref={ref} width="120" height="110" className="w-14 h-12 mx-auto" />;
}
