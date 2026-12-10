/* ------------------------------------------------------------------ */
/* Diagram spec — the small language every illustration variant speaks  */
/* ------------------------------------------------------------------ */

export type DiagramKind =
  | "pipeline"
  | "cycle"
  | "layers"
  | "gate"
  | "tree"
  | "timeline"
  | "fanout"
  | "bins"
  | "split"
  | "tank"
  | "matrix"
  | "sandbox"
  | "socket"
  | "workbench";

export type DiagramItemType =
  | "box"
  | "slab"
  | "token"
  | "disc"
  | "gate"
  | "tank"
  | "sign"
  | "belt"
  | "ring"
  | "cage"
  | "pad";

export interface DiagramStep {
  title: string;
  body: string;
  href?: string;
  color?: string;
  /** 0..1 fill level for tank / meter layouts */
  level?: number;
  /** item ids that should glow on this step */
  active?: string[];
}

export interface DiagramItem {
  id: string;
  type: DiagramItemType;
  label?: string;
  sub?: string;
  value?: string;
  x: number;
  y: number;
  z?: number;
  w?: number;
  d?: number;
  h?: number;
  color?: string;
  href?: string;
  kind?: "concept" | "stage" | "failure" | "harness";
  draggable?: boolean;
  opacity?: number;
  /** hide until this step index (0 based) */
  revealAt?: number;
  /** explicit paint order, lower paints first */
  layer?: number;
  /** tank fill 0..1 */
  level?: number;
  /** gate: render the barrier open */
  open?: boolean;
  /** where the text sits on a box or slab */
  labelFace?: "top" | "front";
  /** nudge the label, in SVG units */
  labelShift?: { x: number; y: number };
  /** sign boards can hang left of their pole */
  signAnchor?: "center" | "left";
  /** decorations explode together with this item */
  explodeWith?: string;
}

export interface DiagramLink {
  id?: string;
  from: string;
  to: string;
  style?: "pipe" | "wire" | "dashed";
  label?: string;
  color?: string;
  revealAt?: number;
  curve?: number;
  both?: boolean;
}

export interface DiagramGround {
  x: number;
  y: number;
  w: number;
  d: number;
  color?: string;
}

export interface DiagramSpec {
  kind: DiagramKind;
  unit: number;
  items: DiagramItem[];
  links: DiagramLink[];
  steps: DiagramStep[];
  ground?: DiagramGround | null;
  /** short line shown under the toolbar */
  note?: string;
}

/* ------------------------------------------------------------------ */
/* The input every layout receives                                     */
/* ------------------------------------------------------------------ */

export interface DiagramStepInput {
  title: string;
  body: string;
  href?: string;
  color?: string;
}

export interface DiagramRelatedInput {
  label: string;
  href: string;
  color: string;
}

export interface DiagramInput {
  key: string;
  title: string;
  subtitle: string;
  accent: string;
  stage: string;
  kind: DiagramKind;
  /** 0..2 — cheap way to vary geometry inside one archetype */
  variant: number;
  steps: DiagramStepInput[];
  harnesses: string[];
  related: DiagramRelatedInput[];
}
