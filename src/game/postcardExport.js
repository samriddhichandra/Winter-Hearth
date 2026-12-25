export function wrapDedication(context, text, maxWidth = 2050) {
  const words = String(text || "").split(/\s+/);
  const rows = []; let row = "";
  for (const word of words) { const next = row ? `${row} ${word}` : word; if (context.measureText(next).width > maxWidth && row) { rows.push(row); row = word; } else row = next; }
  if (row) rows.push(row);
  return rows.slice(0, 3);
}

// Saves the postcard front exactly as PostcardStudio is showing it.
export async function exportPostcard({ audioEngine }) {
  const front = document.querySelector("svg[data-postcard-front]");
  if (!front) throw new Error("Postcard preview not found");
  audioEngine?.playCameraShutter();

  const copy = front.cloneNode(true);
  copy.setAttribute("width", "2400");
  copy.setAttribute("height", "1600");
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();

  const out = document.createElement("canvas");
  out.width = 2400; out.height = 1600;
  const context = out.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.drawImage(image, 0, 0, 2400, 1600);
  // Safari can paint the embedded scene late, so draw a second time.
  await new Promise((resolve) => setTimeout(resolve, 150));
  context.drawImage(image, 0, 0, 2400, 1600);

  const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create the PNG");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "winter-hearth-postcard.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}