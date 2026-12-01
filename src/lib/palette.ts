/** Shared colors for SVG illustrations. Keep in sync with @theme in globals.css. */
export const C = {
  ink: "#151515",
  red: "#E63B2E",
  green: "#1F9D55",
  yellow: "#FFC72C",
  blue: "#2F7FE0",
  orange: "#FF7A1F",
  purple: "#A97FE3",
  honey: "#D99A5B",
  cream: "#F6D3A6",
  pink: "#F59AA8",
  brown: "#8A5A34",
  tan: "#E8B877",
  tanDark: "#D39A55",
  bread: "#E39B4B",
  window: "#BFE3FF",
  snow: "#EEF3F8",
  white: "#FFFFFF",
} as const;

/** Thick cartoon outline used across every illustration. */
export const line = {
  stroke: C.ink,
  strokeWidth: 6,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

export const thinLine = { ...line, strokeWidth: 4 } as const;

/** Five-pointed star path centred on (cx, cy). */
export function starPath(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  const step = Math.PI / points;
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = i * step - Math.PI / 2;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)} `;
  }
  return `${d}Z`;
}
