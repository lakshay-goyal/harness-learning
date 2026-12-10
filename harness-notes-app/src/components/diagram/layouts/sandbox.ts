import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, link, short, spec, stepColor, stepCount, stepList, stepInputs } from "./_shared";

/**
 * Sandbox — a fenced enclosure with an airlock and two places you cannot reach.
 * Reads as "work is contained; the boundary is the point".
 */
export function sandboxLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepsIn = stepInputs(input, n);
  const accent = input.accent;
  const last = n - 1;
  // the attempted exits appear once the enclosure is fully shown
  const blockedAt = Math.min(2, last);

  const items: DiagramItem[] = [
    {
      id: "floor",
      type: "pad",
      x: 0.5,
      y: 0.9,
      z: 0,
      w: 4.7,
      d: 3.7,
      h: 0.08,
      color: shade(accent, 0.45),
      layer: -3,
      draggable: false,
      revealAt: 0
    },
    {
      id: "cage",
      type: "cage",
      x: 0.5,
      y: 0.9,
      z: 0,
      w: 4.7,
      d: 3.7,
      h: 2.0,
      color: accent,
      draggable: false,
      revealAt: 0
    },
    {
      id: "in0",
      type: "box",
      x: 1.0,
      y: 1.5,
      z: 0.08,
      w: 1.2,
      d: 1.0,
      h: 0.62,
      color: stepColor(input, 0),
      label: short(stepsIn[0]?.title ?? "Work", 16),
      sub: stepsIn[0]?.body,
      href: stepsIn[0]?.href,
      kind: "concept",
      draggable: true,
      revealAt: 0
    },
    {
      id: "in1",
      type: "box",
      x: 2.6,
      y: 1.55,
      z: 0.08,
      w: 1.2,
      d: 1.0,
      h: 0.72,
      color: stepColor(input, 1),
      label: short(stepsIn[1]?.title ?? "Tool", 16),
      sub: stepsIn[1]?.body,
      href: stepsIn[1]?.href,
      kind: "concept",
      draggable: true,
      revealAt: Math.min(1, last)
    },
    {
      id: "files",
      type: "box",
      x: 1.7,
      y: 2.6,
      z: 0.08,
      w: 1.3,
      d: 1.0,
      h: 0.58,
      color: stepColor(input, 2),
      label: "Files",
      sub: stepsIn[2]?.body,
      href: stepsIn[2]?.href,
      kind: "concept",
      draggable: true,
      revealAt: blockedAt
    },
    {
      id: "gate",
      type: "gate",
      x: 4.9,
      y: 1.2,
      z: 0,
      d: 1.9,
      h: 1.5,
      color: accent,
      label: "Gate",
      sub: stepsIn[3]?.body,
      href: stepsIn[3]?.href,
      kind: "concept",
      draggable: false,
      revealAt: 0
    },
    {
      id: "net",
      type: "disc",
      x: 6.6,
      y: 0.9,
      z: 0,
      w: 1.0,
      d: 1.0,
      h: 0.8,
      color: shade(accent, -0.2),
      label: "Network",
      sub: stepsIn[4]?.body,
      href: stepsIn[4]?.href,
      kind: "concept",
      draggable: true,
      revealAt: 0
    },
    {
      id: "host",
      type: "disc",
      x: 6.7,
      y: 3.2,
      z: 0,
      w: 1.0,
      d: 1.0,
      h: 0.8,
      color: "#c24a4a",
      label: "Host",
      draggable: false,
      revealAt: 0
    }
  ];

  const links: DiagramLink[] = [
    link("in0", "net", { style: "dashed", color: "#c24a4a", curve: 30, revealAt: blockedAt }),
    link("in1", "host", { style: "dashed", color: "#c24a4a", curve: 30, revealAt: blockedAt })
  ];

  const steps = stepList(input, (i) => {
    const active = ["cage", "in0"];
    if (i >= 1) active.push("in1");
    if (i >= 2) active.push("files", "net", "host");
    if (i >= 3) active.push("gate");
    // the finale points at the exits that stay shut
    if (i === last && i < 2) active.push("net", "host");
    return active;
  });

  return spec(
    input,
    56,
    items,
    links,
    steps,
    baseGround(8.8, 5.6, -0.1, 0.2),
    "Everything happens behind the fence; the gate is the only way out."
  );
}
