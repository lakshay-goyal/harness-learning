import type { DiagramInput, DiagramSpec } from "../types";
import { baseGround, link, short, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Branching tree — one root idea forks into branches and then into leaves.
 * Two children per row, so the shape reads as a tree instead of a queue.
 */
export function treeLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);

  // root, first row, second row, plus one spare leaf for a sixth step
  const spots = [
    { x: 3.0, y: 0.2, w: 1.6, d: 1.3, h: 1.2 },
    { x: 0.7, y: 2.3, w: 1.3, d: 1.15, h: 0.72 },
    { x: 4.4, y: 2.3, w: 1.3, d: 1.15, h: 0.72 },
    { x: 0.2, y: 4.4, w: 1.3, d: 1.15, h: 0.72 },
    { x: 4.0, y: 4.4, w: 1.3, d: 1.15, h: 0.72 },
    { x: 2.2, y: 4.4, w: 1.3, d: 1.15, h: 0.72 }
  ];

  const nodes = stepInputs(input, n).map((step, i) => {
    const spot = spots[Math.min(i, spots.length - 1)];
    return {
      id: `s${i}`,
      type: "box" as const,
      x: spot.x,
      y: spot.y,
      z: 0.1,
      w: spot.w,
      d: spot.d,
      h: spot.h,
      color: stepColor(input, i),
      label: short(step.title, 22),
      sub: step.body,
      href: step.href,
      kind: "concept" as const,
      revealAt: i,
      draggable: true
    };
  });

  /** A pad that hugs only the row's nodes that actually exist. */
  function rowPad(
    spots: { x: number; y: number; w: number; d: number; h: number }[],
    ids: number[],
    n: number,
    id: string,
    color: string,
    revealAt: number
  ) {
    const live = ids.filter((i) => i < n).map((i) => spots[i]);
    if (!live.length) return [];
    const x0 = Math.min(...live.map((s) => s.x)) - 0.35;
    const y0 = Math.min(...live.map((s) => s.y)) - 0.3;
    const x1 = Math.max(...live.map((s) => s.x + s.w)) + 0.35;
    const y1 = Math.max(...live.map((s) => s.y + s.d)) + 0.3;
    return [
      {
        id,
        type: "pad" as const,
        x: x0,
        y: y0,
        z: 0,
        w: x1 - x0,
        d: y1 - y0,
        h: 0.1,
        color,
        layer: -1,
        draggable: false,
        revealAt
      }
    ];
  }

  const items = [
    {
      id: "rootpad",
      type: "pad" as const,
      x: 2.65,
      y: -0.1,
      z: 0,
      w: 2.3,
      d: 1.9,
      h: 0.1,
      color: "#d5d0c4",
      layer: -1,
      draggable: false,
      revealAt: 0
    },
    // one island while the row has one node, a shelf once it forks
    ...rowPad(spots, [1, 2], n, "row1", "#cdc8bc", 1),
    ...rowPad(spots, [3, 4, 5], n, "row2", "#c7c2b6", 3),
    ...nodes
  ];

  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [1, 5]
  ];

  const links = edges
    .filter(([, to]) => to < n)
    .map(([from, to]) =>
      link(`s${from}`, `s${to}`, { revealAt: to, style: "pipe" as const, curve: 16 })
    );

  const steps = stepList(input, (i) => [`s${i}`]);

  return spec(
    input,
    60,
    items,
    links,
    steps,
    baseGround(6.6, 6.2, -0.2, -0.1),
    "One root idea forks into branches, and every leaf is a consequence of it."
  );
}
