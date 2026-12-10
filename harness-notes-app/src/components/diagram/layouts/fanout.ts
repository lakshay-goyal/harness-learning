import type { DiagramInput, DiagramItem, DiagramSpec } from "../types";
import { baseGround, link, short, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Fan-out — one job at the back splits into parallel workers along the front,
 * and their results merge on a single slab.
 */
export function fanoutLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const workers = Math.max(1, n - 1);
  const sourceStep = stepInputs(input, n)[0];

  // Keep the source and the merge on the same screen axis: in isometric
  // projection that means source.x - source.y === merge.x - merge.y.
  const workerX = (i: number) => 4.1 + (i - (workers - 1) / 2) * 2.15;
  const workerY = (i: number) => 2.25 + (i % 2) * 0.32;

  const items: DiagramItem[] = [
    {
      id: "source",
      type: "box",
      x: 2.1,
      y: 0.2,
      z: 0,
      w: 1.6,
      d: 1.25,
      h: 1.15,
      color: stepColor(input, 0),
      label: short(sourceStep.title, 20),
      sub: sourceStep.body,
      href: sourceStep.href,
      kind: "concept",
      revealAt: 0,
      draggable: true
    },
    ...stepInputs(input, n)
      .slice(1)
      .map((step, i) => ({
        id: `w${i}`,
        type: "box" as const,
        x: workerX(i),
        y: workerY(i),
        z: 0,
        w: 1.2,
        d: 1.05,
        h: 0.68,
        color: stepColor(input, i + 1),
        label: short(step.title, 20),
        sub: step.body,
        href: step.href,
        kind: "concept" as const,
        revealAt: i + 1,
        draggable: true
      })),
    {
      id: "merge",
      type: "slab",
      x: 7.0,
      y: 5.1,
      z: 0,
      w: 1.7,
      d: 1.0,
      h: 0.28,
      color: "#3f8f5f",
      label: "Results",
      sub: "The workers' answers come back together as one result.",
      revealAt: n - 1,
      draggable: false
    }
  ];

  const links = [
    ...Array.from({ length: workers }, (_, i) =>
      link("source", `w${i}`, { style: "pipe", curve: 26, revealAt: i + 1 })
    ),
    ...Array.from({ length: workers }, (_, i) =>
      link(`w${i}`, "merge", { style: "dashed", curve: 22, revealAt: n - 1 })
    )
  ];

  const steps = stepList(input, (i) => {
    if (i === 0) return ["source"];
    const active = [`w${i - 1}`];
    if (i === n - 1) active.push("merge");
    return active;
  });

  return spec(
    input,
    56,
    items,
    links,
    steps,
    baseGround(9.2, 6.4, 0, 0),
    "One job fans out to parallel workers, then the results merge."
  );
}
