/* ------------------------------------------------------------------ */
/* Isometric maths, shared by every diagram primitive                  */
/* ------------------------------------------------------------------ */

export const COS30 = Math.cos(Math.PI / 6);

export interface Pt {
  x: number;
  y: number;
}

export function project(x: number, y: number, z = 0, unit = 60): Pt {
  return {
    x: (x - y) * COS30 * unit,
    y: (x + y) * 0.5 * unit - z * unit
  };
}

export function unproject(sx: number, sy: number, unit = 60): Pt {
  const a = sx / (COS30 * unit);
  const b = (sy * 2) / unit;
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

export function shade(hex: string, amount: number) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  if (amount >= 0) {
    r = Math.round(r + (255 - r) * amount);
    g = Math.round(g + (255 - g) * amount);
    b = Math.round(b + (255 - b) * amount);
  } else {
    const a = 1 + amount;
    r = Math.round(r * a);
    g = Math.round(g * a);
    b = Math.round(b * a);
  }
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function readableOn(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 155 ? "#1d1e20" : "#ffffff";
}

export interface Box {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
}

export function faces(b: Box, unit: number) {
  const { x, y, z, w, d, h } = b;
  const top = [
    project(x, y, z + h, unit),
    project(x + w, y, z + h, unit),
    project(x + w, y + d, z + h, unit),
    project(x, y + d, z + h, unit)
  ];
  const left = [
    project(x, y + d, z + h, unit),
    project(x + w, y + d, z + h, unit),
    project(x + w, y + d, z, unit),
    project(x, y + d, z, unit)
  ];
  const right = [
    project(x + w, y, z + h, unit),
    project(x + w, y + d, z + h, unit),
    project(x + w, y + d, z, unit),
    project(x + w, y, z, unit)
  ];
  const floor = [
    project(x, y, z, unit),
    project(x + w, y, z, unit),
    project(x + w, y + d, z, unit),
    project(x, y + d, z, unit)
  ];
  return {
    top,
    left,
    right,
    floor,
    center: project(x + w / 2, y + d / 2, z + h, unit),
    baseCenter: project(x + w / 2, y + d / 2, z, unit)
  };
}

export const points = (arr: Pt[]) => arr.map((p) => `${p.x},${p.y}`).join(" ");

/** Wrap a label to at most `max` characters and `lines` lines. */
export function wrap(text: string, max = 16, lines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let line = "";
  for (const word of words) {
    if (!line) line = word;
    else if ((line + " " + word).length <= max) line += " " + word;
    else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    const rest = out.slice(lines).join(" ");
    kept[lines - 1] = `${kept[lines - 1].replace(/\s+\S*$/, "")}…`;
    if (!kept[lines - 1].trim()) kept[lines - 1] = `${rest.slice(0, max)}…`;
    return kept;
  }
  return out;
}

/** Tiny deterministic hash -> 0..1 */
export function hash01(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}
