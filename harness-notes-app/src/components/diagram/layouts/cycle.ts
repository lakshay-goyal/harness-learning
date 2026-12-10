import type { DiagramInput, DiagramSpec } from "../types";
import { baseGround, link, short, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Loop ring — the work goes out, comes back, and starts again.
 * Stations sit on a circle so the shape reads as a cycle, never as a queue.
 */
export function cycleLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const cx = 3.4;
  const cy = 3.4;
  const radius = 2.6;
  const size = 1.2;
  // variant 1 walks the loop the other way round
  const dir = input.variant % 2 === 0 ? 1 : -1;

  const stations = stepInputs(input, n).map((step, i) => {
    const angle = -Math.PI / 2 + (dir * (i * Math.PI * 2)) / n;
    return {
      id: `s${i}`,
      type: "box" as const,
      x: cx + Math.cos(angle) * radius - size / 2,
      y: cy + Math.sin(angle) * radius - size / 2,
      z: 0,
      w: size,
      d: size,
      h: 0.62 + ((i * 3) % 3) * 0.12,
      color: stepColor(input, i),
      label: short(step.title, 22),
      sub: step.body,
      href: step.href,
      kind: "concept" as const,
      revealAt: i,
      draggable: true
    };
  });

  const items = [
    {
      id: "loop",
      type: "ring" as const,
      x: cx - radius,
      y: cy - radius,
      w: radius * 2,
      d: radius * 2,
      color: input.accent,
      layer: -1,
      draggable: false,
      revealAt: 0
    },
    {
      id: "hub",
      type: "sign" as const,
      x: cx,
      y: cy,
      z: 0.1,
      h: 2.5,
      label: short(input.title, 22),
      color: input.accent,
      draggable: false,
      revealAt: 0
    },
    ...stations
  ];

  const links = [
    ...Array.from({ length: Math.max(0, n - 1) }, (_, i) =>
      link(`s${i}`, `s${i + 1}`, { revealAt: i + 1, style: "dashed" as const, curve: 6 })
    ),
    // n = 2 would draw this exactly on top of the link above, so only close real loops
    ...(n > 2
      ? [link(`s${n - 1}`, "s0", { revealAt: n - 1, style: "dashed" as const, curve: 6 })]
      : [])
  ];

  const steps = stepList(input, (i) => [`s${i}`]);

  return spec(
    input,
    60,
    items,
    links,
    steps,
    baseGround(7.4, 7.4, -0.3, -0.3),
    "One idea, a ring of stations, and the work keeps coming back around."
  );
}
