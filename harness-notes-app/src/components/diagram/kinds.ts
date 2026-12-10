import type { DiagramKind } from "./types";

export const KIND_LABEL: Record<DiagramKind, string> = {
  pipeline: "Assembly line",
  cycle: "Loop",
  layers: "Layered stack",
  gate: "Checkpoints",
  tree: "Tree",
  timeline: "Timeline",
  fanout: "Fan-out",
  bins: "Sorting bins",
  split: "Two islands",
  tank: "Filling tank",
  matrix: "Grid",
  sandbox: "Containment",
  socket: "Socket & plug",
  workbench: "Workbench"
};

export const KIND_HINT: Record<DiagramKind, string> = {
  pipeline: "Work moves along a line, one stage at a time.",
  cycle: "The same stations repeat, round and round.",
  layers: "Ideas stacked in order, each one resting on the last.",
  gate: "A path with checkpoints that can stop or admit work.",
  tree: "One parent, many children, each with its own branch.",
  timeline: "Events laid out in the order they happened.",
  fanout: "One job splits into many, then results come back.",
  bins: "Work is sorted into separate containers.",
  split: "Two machines, one wire between them.",
  tank: "Capacity fills up, then overflows.",
  matrix: "Rows and columns of rules or fields.",
  sandbox: "A walled area where work is allowed to happen.",
  socket: "A plug meets a port and they agree how to talk.",
  workbench: "A surface with the tools laid out on it."
};
