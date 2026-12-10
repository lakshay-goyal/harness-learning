import type { DiagramInput, DiagramItem, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, link, marker, spec, stepColor, stepCount, stepInputs, stepList, tiny } from "./_shared";

/**
 * Timeline — a long low ribbon of events, numbered along its front edge and
 * bracketed by a "Start" drum and a "Now" drum.
 */
export function timelineLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const accent = input.accent;

  const items: DiagramItem[] = [
    {
      id: "ribbon",
      type: "slab",
      x: -0.1,
      y: 2.55,
      z: 0,
      w: 9.2,
      d: 1.35,
      h: 0.12,
      color: "#8f887c",
      draggable: false,
      revealAt: 0,
      layer: -2
    },
    {
      id: "start",
      type: "disc",
      x: -1.05,
      y: 2.9,
      z: 0,
      w: 0.8,
      d: 0.8,
      h: 1.0,
      color: shade(accent, -0.08),
      label: "Start",
      draggable: false,
      revealAt: 0,
      layer: -1
    },
    {
      id: "now",
      type: "disc",
      x: 9.2,
      y: 2.9,
      z: 0,
      w: 0.8,
      d: 0.8,
      h: 1.0,
      color: shade(accent, 0.06),
      label: "Now",
      draggable: false,
      revealAt: 0,
      layer: -1
    },
    ...stepInputs(input, n).map((step, i) => ({
      id: `ev${i}`,
      type: "box" as const,
      x: 0.5 + i * 1.8,
      y: 2.7 + (i % 2) * 0.12,
      z: 0.12,
      w: 1.05,
      d: 1.0,
      h: 0.5 + ((i * 7) % 3) * 0.12,
      color: stepColor(input, i),
      label: tiny(step.title, 3),
      sub: step.body,
      href: step.href,
      kind: "concept" as const,
      revealAt: i,
      draggable: true
    })),
    ...Array.from({ length: n }, (_, i) =>
      marker(`mk${i}`, 0.75 + i * 1.8, 4.15, i + 1, stepColor(input, i), i)
    )
  ];

  const links = Array.from({ length: Math.max(0, n - 1) }, (_, i) =>
    link(`ev${i}`, `ev${i + 1}`, { style: "dashed", curve: 10, revealAt: i + 1 })
  );

  const steps = stepList(input, (i) => [`ev${i}`, `mk${i}`]);

  return spec(
    input,
    56,
    items,
    links,
    steps,
    baseGround(11.0, 5.4, -1.0, 1.0),
    "Events in the order they happened, ending at now."
  );
}
