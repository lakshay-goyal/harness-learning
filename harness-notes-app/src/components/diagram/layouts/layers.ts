import type { DiagramInput, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, short, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Layer stack — a vertical rack of slices with a column of callout labels on
 * the left, so every layer stays readable even when the stack is five deep.
 */
export function layersLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepZ = 0.74;
  const h = 0.42;
  const x = 0.85;
  const y = 0.85;
  const w = 3.9;
  const d = 1.6;

  const layers = stepInputs(input, n).map((step, i) => ({
    id: `s${i}`,
    type: "slab" as const,
    x,
    y,
    z: 0.45 + i * stepZ,
    w,
    d,
    h,
    color: shade(input.accent, i % 2 === 0 ? 0.3 : -0.14),
    sub: step.body,
    href: step.href,
    kind: "concept" as const,
    revealAt: i,
    draggable: true
  }));

  const labels = stepInputs(input, n).map((step, i) => ({
    id: `lbl${i}`,
    type: "sign" as const,
    x: x - 0.04,
    y: y + d - 0.04,
    z: 0.45 + i * stepZ + h / 2,
    h: 0.16,
    signAnchor: "left" as const,
    explodeWith: `s${i}`,
    label: short(step.title, 28),
    color: stepColor(input, i),
    sub: step.body,
    href: step.href,
    kind: "concept" as const,
    draggable: false,
    revealAt: i
  }));

  const tokens = stepInputs(input, n).map((_, i) => ({
    id: `t${i}`,
    type: "token" as const,
    x: x + 0.14,
    y: y + 1.2,
    z: 0.45 + i * stepZ + h + 0.02,
    w: 0.4,
    d: 0.4,
    h: 0.14,
    color: stepColor(input, i),
    label: String(i + 1),
    explodeWith: `s${i}`,
    layer: 4,
    draggable: false,
    revealAt: i
  }));

  const totalH = 0.45 + (n - 1) * stepZ + h;

  const items = [
    {
      id: "pad",
      type: "pad" as const,
      x: x - 0.25,
      y: y - 0.25,
      z: -0.14,
      w: w + 0.5,
      d: d + 0.5,
      h: 0.14,
      color: "#cdc8bc",
      layer: -2,
      draggable: false,
      revealAt: 0
    },
    ...[0, 1].map((k) => ({
      id: `rail${k}`,
      type: "box" as const,
      x: k === 0 ? x - 0.1 : x + w - 0.02,
      y: y + 0.06,
      z: 0,
      w: 0.08,
      d: 0.08,
      h: totalH + 0.05,
      color: "#9a9386",
      layer: -1,
      draggable: false,
      revealAt: 0
    })),
    ...layers,
    ...labels,
    ...tokens
  ];

  const steps = stepList(input, (i) => [`s${i}`, `lbl${i}`, `t${i}`]);

  return spec(
    input,
    58,
    items,
    [],
    steps,
    baseGround(5.4, 3.1, 0.3, 0.3),
    "Every step is a slab: the whole only makes sense read bottom to top."
  );
}
