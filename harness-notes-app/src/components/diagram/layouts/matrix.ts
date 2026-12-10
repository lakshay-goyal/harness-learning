import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, short, spec, stepColor, stepCount, stepList, stepInputs } from "./_shared";

const COLS = 5;
const CELL = 0.92;
const GAP = 0.08;
const ORIGIN_X = 0.5;
const ORIGIN_Y = 0.4;

/**
 * Matrix — one row per rule, five field cells per row.
 * Reads as "a table you can walk through", each row lit in turn.
 */
export function matrixLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepsIn = stepInputs(input, n);
  const accent = input.accent;

  const cells: DiagramItem[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < COLS; c++) {
      cells.push({
        id: `c${r}-${c}`,
        type: "slab",
        x: ORIGIN_X + c * (CELL + GAP) + r * 0.08,
        y: ORIGIN_Y + r * 1.0,
        z: 0,
        w: CELL,
        d: CELL,
        h: 0.09,
        color: shade(stepColor(input, r), 0.35),
        revealAt: r,
        draggable: false,
        layer: -1
      });
    }
  }

  const markers: DiagramItem[] = stepsIn.map((_, r) => ({
    id: `r${r}`,
    type: "token",
    x: -0.25,
    y: 0.75 + r * 1.0,
    z: 0.02,
    w: 0.58,
    d: 0.58,
    h: 0.16,
    color: stepColor(input, r),
    label: String(r + 1),
    draggable: false,
    revealAt: r
  }));

  const rowTags: DiagramItem[] = stepsIn.map((step, r) => ({
    id: `row${r}`,
    type: "box",
    x: 5.62 + r * 0.08,
    y: 0.4 + r * 1.0,
    z: 0.02,
    w: 0.9,
    d: 0.92,
    h: 0.3,
    color: stepColor(input, r),
    label: short(step.title, 22),
    sub: step.body,
    href: step.href,
    kind: "concept",
    draggable: true,
    revealAt: r
  }));

  const items: DiagramItem[] = [
    ...cells,
    ...markers,
    ...rowTags,
    {
      id: "title",
      type: "sign",
      x: 2.9,
      y: -0.75,
      z: 0.2,
      h: 1.2,
      color: accent,
      label: short(input.title, 22),
      revealAt: 0,
      draggable: false
    }
  ];

  const links: DiagramLink[] = [];

  const steps = stepList(input, (i) => Array.from({ length: COLS }, (_, c) => `c${i}-${c}`));

  return spec(
    input,
    60,
    items,
    links,
    steps,
    baseGround(6.6, n * 1.0 + 1.4, -0.1, 0.1),
    "One row per rule, five fields per row — the grid is the idea."
  );
}
