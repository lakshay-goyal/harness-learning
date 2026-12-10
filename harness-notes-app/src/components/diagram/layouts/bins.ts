import type { DiagramInput, DiagramItem, DiagramSpec } from "../types";
import { shade } from "../geometry";
import { baseGround, link, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Sorting bins — work arrives and drops into open crates, one per destination.
 * The crates are built from four walls so the opening reads from above.
 */
export function binsLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const accent = input.accent;
  const binX = (i: number) => 0.9 + i * 2.15;
  const binW = 1.55;
  const binD = 1.35;
  const by = 2.0;
  const wallH = 0.72;

  const right = binX(n - 1) + binW;

  const items: DiagramItem[] = [
    {
      id: "in",
      type: "disc",
      x: -1.1,
      y: 2.15,
      z: 0,
      w: 0.95,
      d: 0.95,
      h: 1.15,
      color: shade(accent, -0.06),
      label: "New",
      draggable: false,
      revealAt: 0,
      layer: -1
    }
  ];

  stepInputs(input, n).forEach((step, i) => {
    const x = binX(i);
    const color = stepColor(input, i);
    const wall = shade(color, -0.16);

    // floor
    items.push({
      id: `bin${i}f`,
      type: "slab",
      x,
      y: by,
      z: 0,
      w: binW,
      d: binD,
      h: 0.12,
      color: shade(color, -0.08),
      draggable: false,
      revealAt: i,
      layer: 0
    });
    // back + two sides + a low front lip
    items.push(
      {
        id: `bin${i}back`,
        type: "box",
        x,
        y: by,
        z: 0.12,
        w: binW,
        d: 0.12,
        h: wallH,
        color: wall,
        draggable: false,
        revealAt: i,
        layer: 1
      },
      {
        id: `bin${i}left`,
        type: "box",
        x,
        y: by + 0.12,
        z: 0.12,
        w: 0.12,
        d: binD - 0.12,
        h: wallH,
        color: shade(color, -0.24),
        draggable: false,
        revealAt: i,
        layer: 1
      },
      {
        id: `bin${i}right`,
        type: "box",
        x: x + binW - 0.12,
        y: by + 0.12,
        z: 0.12,
        w: 0.12,
        d: binD - 0.12,
        h: wallH,
        color: shade(color, -0.34),
        draggable: false,
        revealAt: i,
        layer: 1
      },
      {
        id: `bin${i}front`,
        type: "box",
        x: x + 0.12,
        y: by + binD - 0.12,
        z: 0.12,
        w: binW - 0.24,
        d: 0.12,
        h: 0.36,
        color: shade(color, -0.06),
        draggable: false,
        revealAt: i,
        layer: 1
      }
    );
    // contents peeking above the lip
    items.push(
      {
        id: `bin${i}t1`,
        type: "token",
        x: x + 0.3,
        y: by + 0.45,
        z: 0.2,
        w: 0.46,
        d: 0.36,
        h: 0.16,
        color: shade(color, 0.28),
        draggable: false,
        revealAt: i,
        layer: 2
      },
      {
        id: `bin${i}t2`,
        type: "token",
        x: x + 0.82,
        y: by + 0.62,
        z: 0.34,
        w: 0.42,
        d: 0.34,
        h: 0.14,
        color: shade(color, 0.14),
        draggable: false,
        revealAt: i,
        layer: 2
      }
    );
    // a floating name tab above the crate
    items.push({
      id: `bin${i}s`,
      type: "sign",
      x: x + binW / 2,
      y: by + 0.45,
      z: 0.1,
      h: 1.3 + (i % 2) * 0.75,
      color,
      label: step.title,
      sub: step.body,
      href: step.href,
      kind: "concept",
      draggable: false,
      revealAt: i
    });
  });

  const links = Array.from({ length: n }, (_, i) =>
    link("in", `bin${i}f`, { style: "pipe", curve: 26, revealAt: i })
  );

  const steps = stepList(input, (i) => [`bin${i}f`, `bin${i}s`]);

  return spec(
    input,
    58,
    items,
    links,
    steps,
    baseGround(Math.max(9.0, right + 1.6), 5.6, -1.6, 0.9),
    "New work arrives and drops into the crate it belongs in."
  );
}
