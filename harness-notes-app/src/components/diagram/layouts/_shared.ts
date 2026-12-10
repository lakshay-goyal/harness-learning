import { shade } from "../geometry";
import type { DiagramGround, DiagramInput, DiagramItem, DiagramLink, DiagramSpec, DiagramStep } from "../types";

/* Small helpers every layout uses. Keep layouts pure: no React here. */

export const MAX_STEPS = 5;

export function stepInputs(input: DiagramInput, max = MAX_STEPS) {
  return input.steps.slice(0, max);
}

export function stepCount(input: DiagramInput, max = MAX_STEPS) {
  return Math.max(2, Math.min(max, input.steps.length || 2));
}

/** Shorten a phrase so it can live on a block face. */
export function short(text: string, max = 24) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/[\s,;:.-]+$/, "")}…`;
}

/** Two or three words, used where a block is very small. */
export function tiny(text: string, words = 2) {
  return text.replace(/[.,;:]/g, "").split(/\s+/).slice(0, words).join(" ");
}

export function tint(input: DiagramInput, i: number) {
  return shade(input.accent, i % 2 === 0 ? 0.16 : -0.1);
}

export function stepColor(input: DiagramInput, i: number) {
  return input.steps[i]?.color || tint(input, i);
}

export function baseGround(w: number, d: number, x = 0, y = 0, color = "#c9c4b8"): DiagramGround {
  return { x: x - 0.35, y: y - 0.35, w: w + 0.7, d: d + 0.7, color };
}

export function stepList(
  input: DiagramInput,
  active: (i: number) => string[],
  levels?: (i: number, n: number) => number,
  max = MAX_STEPS
): DiagramStep[] {
  const n = stepCount(input, max);
  return stepInputs(input, n).map((s, i) => ({
    title: s.title,
    body: s.body,
    href: s.href,
    color: s.color || stepColor(input, i),
    active: active(i),
    level: levels ? levels(i, n) : undefined
  }));
}

export function link(from: string, to: string, extra: Partial<DiagramLink> = {}): DiagramLink {
  return { from, to, ...extra };
}

export function item(partial: DiagramItem & { id: string; type: DiagramItem["type"]; x: number; y: number }): DiagramItem {
  return { draggable: true, ...partial };
}

/** Most layouts want a small numbered marker next to a station. */
export function marker(id: string, x: number, y: number, n: number, color: string, revealAt = 0): DiagramItem {
  return {
    id,
    type: "token",
    x,
    y,
    z: 0.02,
    w: 0.46,
    d: 0.46,
    h: 0.14,
    color,
    label: String(n),
    draggable: false,
    revealAt
  };
}

/** How layouts should end. */
export function spec(
  input: DiagramInput,
  unit: number,
  items: DiagramItem[],
  links: DiagramLink[],
  steps: DiagramStep[],
  ground: DiagramGround | null,
  note?: string
): DiagramSpec {
  return {
    kind: input.kind,
    unit,
    items,
    links,
    steps,
    ground,
    note
  };
}
