import type { DiagramInput, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, link, short, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Checkpoint road — a request drives down a road and every gate has to let it through.
 * Gates span the road, so the eye reads a journey with stops, not a row of cubes.
 */
export function gateLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const roadX = -0.2;
  const roadW = 9.0;
  const roadY = 1.7;
  const roadD = 2.3;
  const gateX = (i: number) => 0.9 + i * 1.85;
  const mid = Math.floor((n - 1) / 2);

  const gates = stepInputs(input, n).map((step, i) => ({
    id: `s${i}`,
    type: "gate" as const,
    x: gateX(i),
    y: roadY,
    z: 0,
    w: 0.26,
    d: roadD,
    h: 1.9,
    color: stepColor(input, i),
    label: String(i + 1),
    sub: `${step.title} — ${step.body}`,
    href: step.href,
    kind: "concept" as const,
    revealAt: i,
    draggable: true
  }));

  // Boards stand behind the road, each one naming the gate it belongs to.
  const signs = stepInputs(input, n).map((step, i) => ({
    id: `sign${i}`,
    type: "sign" as const,
    x: gateX(i) + 0.1,
    y: 0.55,
    z: 0.35,
    h: 1.15 + (i % 2) * 0.5,
    label: short(step.title, 14),
    color: stepColor(input, i),
    draggable: false,
    revealAt: i
  }));

  const items = [
    {
      id: "road",
      type: "slab" as const,
      x: roadX,
      y: roadY,
      z: 0,
      w: roadW,
      d: roadD,
      h: 0.12,
      color: "#8f887c",
      layer: -2,
      draggable: false,
      revealAt: 0
    },
    {
      id: "curb-near",
      type: "box" as const,
      x: roadX,
      y: roadY - 0.1,
      z: 0,
      w: roadW,
      d: 0.1,
      h: 0.18,
      color: shade("#8f887c", -0.16),
      layer: -1,
      draggable: false,
      revealAt: 0
    },
    {
      id: "curb-far",
      type: "box" as const,
      x: roadX,
      y: roadY + roadD,
      z: 0,
      w: roadW,
      d: 0.1,
      h: 0.18,
      color: shade("#8f887c", -0.28),
      layer: -1,
      draggable: false,
      revealAt: 0
    },
    {
      id: "request",
      type: "box" as const,
      x: -1.15,
      y: 2.15,
      z: 0,
      w: 1.0,
      d: 1.0,
      h: 0.75,
      color: "#7b8494",
      label: "Request",
      revealAt: 0,
      draggable: true
    },
    {
      id: "human",
      type: "slab" as const,
      x: 3.0,
      y: 4.9,
      z: 0,
      w: 2.2,
      d: 1.1,
      h: 0.16,
      color: "#d98324",
      label: "Ask a human",
      revealAt: 1,
      draggable: false
    },
    ...gates,
    ...signs
  ];

  const links = [
    link("request", "s0", { revealAt: 0, style: "dashed" as const, curve: 10 }),
    link(`s${mid}`, "human", {
      revealAt: 1,
      style: "dashed" as const,
      curve: 18,
      color: "#d98324"
    })
  ];

  const steps = stepList(input, (i) => (i === 1 ? [`s${i}`, "human"] : [`s${i}`]));

  return spec(
    input,
    56,
    items,
    links,
    steps,
    baseGround(10.4, 6.2, -1.2, 1.0),
    "A request drives a road of checkpoints, and any gate can pull in a human."
  );
}
