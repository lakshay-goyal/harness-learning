import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { baseGround, link, short, spec, stepColor, stepCount, stepList, stepInputs } from "./_shared";

/**
 * Capacity tank — a glass vessel that fills step by step, with a spillway.
 * Reads as "how much of the job is in there, and what happens when it is full".
 */
export function tankLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepsIn = stepInputs(input, n);
  const accent = input.accent;

  const items: DiagramItem[] = [
    {
      id: "tank",
      type: "tank",
      x: 0.9,
      y: 1.3,
      z: 0,
      w: 2.65,
      d: 2.2,
      h: 2.95,
      color: accent,
      label: short(input.title, 20),
      level: 0.3,
      kind: "concept",
      draggable: true,
      revealAt: 0
    },
    {
      id: "feedpad",
      type: "pad",
      x: -1.95,
      y: 0.2,
      z: -0.06,
      w: 1.5,
      d: n * 0.78 + 0.55,
      h: 0.08,
      color: "#cdc8bc",
      layer: -2,
      draggable: false,
      revealAt: 0
    },
    ...stepsIn.map<DiagramItem>((step, i) => ({
      id: `t${i}`,
      type: "token",
      x: -1.55,
      y: 0.55 + i * 0.78,
      z: 0.1,
      w: 0.72,
      d: 0.56,
      h: 0.2,
      color: stepColor(input, i),
      label: String(i + 1),
      sub: step.body,
      href: step.href,
      kind: "concept",
      draggable: true,
      revealAt: i
    })),
    {
      id: "overflow",
      type: "tank",
      x: 4.9,
      y: 3.0,
      z: 0,
      w: 1.25,
      d: 1.0,
      h: 1.0,
      color: "#c24a4a",
      label: "Overflow",
      level: 0.5,
      draggable: false,
      revealAt: n - 1
    }
  ];

  const links: DiagramLink[] = [
    link("t0", "tank", { style: "dashed", curve: 20, revealAt: 0 }),
    link("tank", "overflow", { style: "dashed", color: "#c24a4a", curve: 20, revealAt: n - 1 })
  ];

  const steps = stepList(
    input,
    (i) => ["tank", `t${i}`],
    (i, count) => 0.3 + ((i + 1) / count) * 0.7
  );

  return spec(
    input,
    58,
    items,
    links,
    steps,
    baseGround(8.8, 5.8, -2.1, 0.8),
    "Each step adds a token; the tank fills, and the last one spills over."
  );
}
