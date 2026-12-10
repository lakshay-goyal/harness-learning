import type { DiagramKind } from "../types";
import type { DiagramInput, DiagramSpec } from "../types";
import { pipelineLayout } from "./pipeline";
import { cycleLayout } from "./cycle";
import { layersLayout } from "./layers";
import { gateLayout } from "./gate";
import { treeLayout } from "./tree";
import { timelineLayout } from "./timeline";
import { fanoutLayout } from "./fanout";
import { binsLayout } from "./bins";
import { splitLayout } from "./split";
import { tankLayout } from "./tank";
import { matrixLayout } from "./matrix";
import { sandboxLayout } from "./sandbox";
import { socketLayout } from "./socket";
import { workbenchLayout } from "./workbench";

export type LayoutFn = (input: DiagramInput) => DiagramSpec;

export const LAYOUTS: Record<DiagramKind, LayoutFn> = {
  pipeline: pipelineLayout,
  cycle: cycleLayout,
  layers: layersLayout,
  gate: gateLayout,
  tree: treeLayout,
  timeline: timelineLayout,
  fanout: fanoutLayout,
  bins: binsLayout,
  split: splitLayout,
  tank: tankLayout,
  matrix: matrixLayout,
  sandbox: sandboxLayout,
  socket: socketLayout,
  workbench: workbenchLayout
};

export function layoutFor(kind: DiagramKind): LayoutFn {
  return LAYOUTS[kind] || pipelineLayout;
}
