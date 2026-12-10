import type { Concept } from "../types";
import { conceptBySlug, conceptName, stageColor, stages } from "./data";
import type { SceneEdge, SceneNode } from "../components/iso/Iso";
import { shade } from "../components/iso/Iso";

export interface SceneConfig {
  nodes: SceneNode[];
  edges: SceneEdge[];
  base: { x: number; y: number; w: number; d: number; color: string };
  unit: number;
}

type Slot = "center" | "e" | "w" | "n" | "s" | "se";

const SLOT_POS: Record<Slot, [number, number]> = {
  center: [3.1, 3.1],
  e: [6.1, 3.1],
  w: [0.1, 3.1],
  n: [3.1, 0.1],
  s: [3.1, 6.1],
  se: [5.3, 5.3]
};

export function dioramaScene(): SceneConfig {
  const nodes: SceneNode[] = stages.map((s, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = 0.2 + col * 2.55;
    const y = 0.25 + row * 2.9 + (col % 2) * 0.45;
    return {
      id: s.slug,
      label: s.title,
      sub: s.blurb,
      value: `${s.conceptCount} concepts · ${s.failureCount} documented failures`,
      x,
      y,
      w: 1.85,
      d: 1.85,
      h: 0.75 + s.conceptCount / 22,
      color: stageColor(s.slug),
      href: `/stage/${s.slug}`,
      kind: "stage"
    };
  });
  const edges: SceneEdge[] = [];
  for (let i = 0; i < stages.length - 1; i++) {
    edges.push({ from: stages[i].slug, to: stages[i + 1].slug, faint: true, dashed: true });
  }
  return {
    nodes,
    edges,
    base: { x: -0.4, y: -0.35, w: 13.4, d: 6.9, color: "#c9c4b8" },
    unit: 58
  };
}

export function anatomyScene(): SceneConfig {
  const nodes: SceneNode[] = [
    {
      id: "user",
      label: "You",
      sub: "You type a request. Everything downstream exists to turn that request into safe, checked work.",
      x: 0.3,
      y: 3.2,
      w: 1.35,
      d: 1.35,
      h: 0.7,
      color: "#7b8494",
      kind: "concept"
    },
    {
      id: "loop",
      label: "Turn loop",
      sub: "The harness asks the model, runs what it asks for, and repeats until the job is done.",
      x: 2.75,
      y: 2.8,
      w: 1.85,
      d: 1.85,
      h: 1.7,
      color: stageColor("loop"),
      href: "/concept/turn-loop",
      kind: "concept"
    },
    {
      id: "model",
      label: "Model",
      sub: "The language model reads the current context and streams back text or a tool request.",
      x: 2.95,
      y: 0.5,
      w: 1.5,
      d: 1.5,
      h: 1.15,
      color: stageColor("model-interface"),
      kind: "concept"
    },
    {
      id: "tools",
      label: "Tools",
      sub: "Read, search, edit, shell and web tools are how words become changes in the real world.",
      x: 5.5,
      y: 2.65,
      w: 1.55,
      d: 1.55,
      h: 1.0,
      color: stageColor("tools"),
      href: "/concept/shell-execution",
      kind: "concept"
    },
    {
      id: "safety",
      label: "Guardrails",
      sub: "Permissions, approvals and sandboxes decide what the agent may touch without asking.",
      x: 5.25,
      y: 0.3,
      w: 1.3,
      d: 1.3,
      h: 0.75,
      color: stageColor("safety"),
      href: "/stage/safety",
      kind: "stage"
    },
    {
      id: "workspace",
      label: "Your files",
      sub: "The workspace is the agent's desk. Reads, edits and commands all land here.",
      x: 4.9,
      y: 4.85,
      w: 1.5,
      d: 1.5,
      h: 0.55,
      color: stageColor("prompting"),
      kind: "concept"
    },
    {
      id: "store",
      label: "Session log",
      sub: "Every message and tool result is written down so a run can survive a crash or resume later.",
      x: 2.3,
      y: 5.25,
      w: 1.5,
      d: 1.5,
      h: 0.6,
      color: stageColor("state"),
      href: "/concept/event-sourced-session-store",
      kind: "concept"
    }
  ];
  const edges: SceneEdge[] = [
    { from: "user", to: "loop" },
    { from: "loop", to: "model", dashed: true },
    { from: "loop", to: "tools" },
    { from: "tools", to: "workspace" },
    { from: "loop", to: "store", dashed: true },
    { from: "model", to: "safety", faint: true }
  ];
  return {
    nodes,
    edges,
    base: { x: 0, y: 0, w: 7.4, d: 7.1, color: "#c9c4b8" },
    unit: 74
  };
}

export function neighborhoodScene(concept: Concept): SceneConfig {
  const accent = stageColor(concept.stage);
  const satellites: SceneNode[] = [];
  const edges: SceneEdge[] = [];

  const relatedSlugs = concept.related.slice(0, 5);
  const slots: Slot[] = ["e", "w", "n", "s", "se"];

  relatedSlugs.forEach((slug, i) => {
    const c = conceptBySlug.get(slug);
    if (!c) return;
    const slot = slots[i];
    const [x, y] = SLOT_POS[slot];
    satellites.push({
      id: slug,
      label: shortLabel(c.name),
      sub: c.copy.oneLiner || c.summary,
      value: c.tier === "must-have" ? "Must-have concept" : "Variant concept",
      x,
      y,
      w: 1.2,
      d: 1.2,
      h: 0.66,
      color: stageColor(c.stage),
      href: `/concept/${slug}`,
      kind: "concept"
    });
    edges.push({ from: concept.slug, to: slug });
  });

  // If there are fewer than five related concepts, add one failure or harness block.
  if (satellites.length < 5 && concept.failures.length) {
    const f = concept.failures[0];
    const slot = slots[satellites.length];
    const [x, y] = SLOT_POS[slot];
    satellites.push({
      id: `failure-${f}`,
      label: "Failure mode",
      sub: "A documented way this idea goes wrong.",
      value: "Open the failure library",
      x,
      y,
      w: 1.15,
      d: 1.15,
      h: 0.55,
      color: "#b34a4a",
      href: `/failures?focus=${f}`,
      kind: "failure"
    });
    edges.push({ from: concept.slug, to: `failure-${f}`, dashed: true });
  }

  const center: SceneNode = {
    id: concept.slug,
    label: shortLabel(concept.name),
    sub: concept.copy.oneLiner || concept.summary,
    value: `${concept.tier === "must-have" ? "Must-have" : "Variant"} · ${concept.harnesses.length} of 3 harnesses`,
    x: SLOT_POS.center[0],
    y: SLOT_POS.center[1],
    w: 1.85,
    d: 1.85,
    h: 1.8,
    color: accent,
    kind: "concept"
  };

  return {
    nodes: [center, ...satellites],
    edges,
    base: { x: -0.2, y: -0.2, w: 7.8, d: 7.8, color: "#c9c4b8" },
    unit: 78
  };
}

export function shortLabel(name: string) {
  const words = name.replace(/-/g, " ").split(" ");
  if (words.length <= 2 && name.length <= 15) {
    return words.map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
  }
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() + w.slice(1))
    .join(" ");
}

export function conceptExists(slug: string) {
  return conceptBySlug.has(slug);
}

export { conceptName };
