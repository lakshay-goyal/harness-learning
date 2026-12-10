import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { baseGround, link, spec, stepColor, stepCount, stepList, stepInputs } from "./_shared";

/**
 * Socket — a plug crossing a cable into a port on the model.
 * Reads as "a request physically meeting the thing that answers it".
 */
export function socketLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const stepsIn = stepInputs(input, n);
  const accent = input.accent;
  const last = n - 1;

  const message2At = Math.min(2, last);
  const answerAt = Math.min(3, last);

  const items: DiagramItem[] = [
    {
      id: "endpoint",
      type: "box",
      x: 5.3,
      y: 1.1,
      z: 0,
      w: 1.7,
      d: 1.45,
      h: 1.75,
      color: accent,
      label: "Model",
      sub: stepsIn[4]?.body,
      href: stepsIn[4]?.href,
      kind: "concept",
      draggable: true,
      revealAt: 0
    },
    {
      id: "portRing",
      type: "ring",
      x: 3.35,
      y: 1.6,
      z: 0.02,
      w: 1.9,
      color: accent,
      layer: -2,
      draggable: false,
      revealAt: 0
    },
    {
      id: "port",
      type: "disc",
      x: 3.55,
      y: 1.8,
      z: 0,
      w: 1.5,
      h: 0.35,
      color: accent,
      label: "Port",
      sub: stepsIn[3]?.body,
      href: stepsIn[3]?.href,
      kind: "concept",
      draggable: true,
      layer: -1,
      revealAt: 0
    },
    {
      id: "plug",
      type: "box",
      x: 0.5,
      y: 2.0,
      z: 0,
      w: 1.1,
      d: 0.95,
      h: 0.7,
      color: "#7b8494",
      label: "Request",
      sub: stepsIn[0]?.body,
      href: stepsIn[0]?.href,
      kind: "concept",
      draggable: true,
      revealAt: 0
    },
    {
      id: "m1",
      type: "token",
      x: 1.9,
      y: 2.15,
      z: 0.25,
      w: 0.55,
      d: 0.4,
      h: 0.16,
      color: stepColor(input, 1),
      sub: stepsIn[1]?.body,
      href: stepsIn[1]?.href,
      kind: "concept",
      draggable: true,
      revealAt: Math.min(1, last)
    },
    {
      id: "m2",
      type: "token",
      x: 2.65,
      y: 2.15,
      z: 0.25,
      w: 0.55,
      d: 0.4,
      h: 0.16,
      color: stepColor(input, 2),
      sub: stepsIn[2]?.body,
      href: stepsIn[2]?.href,
      kind: "concept",
      draggable: true,
      revealAt: message2At
    }
  ];

  const links: DiagramLink[] = [
    link("plug", "m1", { style: "wire", revealAt: 1 }),
    link("m1", "m2", { style: "wire", revealAt: message2At }),
    link("m2", "port", { style: "pipe", revealAt: message2At }),
    link("port", "endpoint", { style: "pipe", revealAt: answerAt })
  ];

  const order = ["plug", "m1", "m2", "port", "endpoint"];
  const steps = stepList(input, (i) => {
    const id = order[i] ?? "endpoint";
    // the last step always ends on the model that answers
    return i === last && id !== "endpoint" ? [id, "endpoint"] : [id];
  });

  return spec(
    input,
    58,
    items,
    links,
    steps,
    baseGround(7.8, 4.8, -0.1, 0.5),
    "A request leaves the plug, crosses the cable, and docks in the port."
  );
}
