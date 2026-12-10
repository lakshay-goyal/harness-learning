import type { DiagramInput, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, link, short, spec, stepColor, stepCount, stepInputs } from "./_shared";

/**
 * Assembly line — a conveyor carries a request from station to station.
 * Used for anything that is a straight sequence of transformations.
 */
export function pipelineLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const gap = 2.5;
  const startX = 0.7;
  const beltY = 0.8;
  const lastX = startX + (n - 1) * gap;
  const endX = lastX + 1.35;
  const outX = endX + 0.45;
  const accent = input.accent;

  const items = [
    {
      id: "belt",
      type: "belt" as const,
      x: 0.28,
      y: beltY,
      z: 0,
      w: endX - 0.28 + 0.25,
      d: 1.75,
      h: 0.22,
      color: "#7b7264",
      draggable: false,
      revealAt: 0,
      layer: -2
    },
    {
      id: "feed",
      type: "disc" as const,
      x: -1.15,
      y: 1.35,
      z: 0,
      w: 0.92,
      d: 0.92,
      h: 1.35,
      color: shade(accent, -0.04),
      label: "Request",
      draggable: false,
      revealAt: 0,
      layer: -1
    },
    ...stepInputs(input, n).map((step, i) => ({
      id: `s${i}`,
      type: "box" as const,
      x: startX + i * gap,
      y: beltY + 0.2 + (i % 2) * 0.22,
      z: 0.22,
      w: 1.32,
      d: 1.32,
      h: 0.62 + ((i * 5) % 4) * 0.13,
      color: stepColor(input, i),
      label: short(step.title, 22),
      sub: step.body,
      href: step.href,
      kind: "concept" as const,
      revealAt: i,
      draggable: true
    })),
    {
      id: "out",
      type: "slab" as const,
      x: outX,
      y: beltY + 0.28,
      z: 0.22,
      w: 1.2,
      d: 1.2,
      h: 0.24,
      color: "#3f8f5f",
      label: "Done",
      sub: "The request has become a finished piece of work.",
      revealAt: n - 1,
      draggable: true
    }
  ];

  const links = [
    link("feed", "s0", { revealAt: 0 }),
    ...Array.from({ length: Math.max(0, n - 1) }, (_, i) => link(`s${i}`, `s${i + 1}`, { revealAt: i + 1 })),
    link(`s${n - 1}`, "out", { revealAt: n - 1, style: "dashed" })
  ];

  const steps = stepInputs(input, n).map((step, i) => ({
    title: step.title,
    body: step.body,
    href: step.href,
    color: stepColor(input, i),
    active: i === n - 1 ? [`s${i}`, "out"] : [`s${i}`]
  }));

  return spec(
    input,
    58,
    items,
    links,
    steps,
    baseGround(outX + 1.6, 3.3, -1.15, 0.1),
    "One request, a line of stations, one finished result."
  );
}
