import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { baseGround, link, short, spec, stepColor, stepCount, stepList, stepInputs } from "./_shared";

/** Where the tools sit on the bench, back row first. */
const SPOTS: [number, number][] = [
  [1.35, 1.75],
  [2.85, 1.75],
  [4.35, 1.75],
  [1.7, 2.85],
  [3.4, 2.85]
];

const TOP_Z = 1.15;
const TOP_H = 0.2;
const LEG = 0.13;

/**
 * Workbench — a table with one tool per step and the job waiting in front.
 * Reads as "a set of instruments laid out for a piece of work".
 */
export function workbenchLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepsIn = stepInputs(input, n);
  const accent = input.accent;

  const legs: DiagramItem[] = [
    [0.9, 1.5],
    [5.9 - LEG, 1.5],
    [0.9, 4.1 - LEG],
    [5.9 - LEG, 4.1 - LEG]
  ].map(([x, y], i) => ({
    id: `leg${i}`,
    type: "box",
    x,
    y,
    z: 0,
    w: LEG,
    d: LEG,
    h: TOP_Z,
    color: "#7c7263",
    layer: -2,
    draggable: false,
    revealAt: 0
  }));

  const table: DiagramItem = {
    id: "table",
    type: "slab",
    x: 0.9,
    y: 1.5,
    z: TOP_Z,
    w: 5.0,
    d: 2.6,
    h: TOP_H,
    color: "#9a8f7c",
    layer: -1,
    draggable: false,
    revealAt: 0
  };

  const tools: DiagramItem[] = stepsIn.map((step, i) => {
    const [x, y] = SPOTS[i] ?? SPOTS[SPOTS.length - 1];
    return {
      id: `tool${i}`,
      type: "slab",
      x,
      y,
      z: TOP_Z + TOP_H,
      w: 1.15,
      d: 0.85,
      h: 0.18 + ((i * 3) % 2) * 0.05,
      color: stepColor(input, i),
      label: short(step.title, 16),
      sub: step.body,
      href: step.href,
      kind: "concept",
      draggable: true,
      revealAt: i
    };
  });

  const job: DiagramItem = {
    id: "job",
    type: "box",
    x: 2.4,
    y: 4.75,
    z: 0,
    w: 1.8,
    d: 1.0,
    h: 0.8,
    color: accent,
    label: short(input.title, 20),
    kind: "concept",
    draggable: true,
    revealAt: 0
  };

  const items: DiagramItem[] = [...legs, table, ...tools, job];

  const links: DiagramLink[] = [
    link("job", "tool0", { style: "pipe", curve: 34, revealAt: 0 }),
    ...Array.from({ length: Math.max(0, n - 1) }, (_, i) =>
      link(`tool${i}`, `tool${i + 1}`, { style: "dashed", curve: 58, revealAt: i + 1 })
    )
  ];

  const steps = stepList(input, (i) => [`tool${i}`]);

  return spec(
    input,
    58,
    items,
    links,
    steps,
    baseGround(7.4, 6.4, 0.2, 1.1),
    "The job waits on the floor while a tool for each step sits on the bench."
  );
}
