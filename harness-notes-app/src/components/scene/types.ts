/* Scene schema — mirrors SCENE_GUIDE.md */

export type PropKind =
  | "user" | "agent" | "harness" | "model" | "provider" | "helper" | "router" | "server" | "screen"
  | "terminal" | "tool" | "editor" | "search" | "network" | "plugin" | "file" | "folder" | "database"
  | "log" | "queue" | "message" | "prompt" | "book" | "checklist" | "context" | "compressor" | "cache"
  | "budget" | "clock" | "shield" | "gate" | "lock" | "sandbox" | "key" | "alarm" | "branch" | "camera" | "trash";

export type FlowKind = "request" | "result" | "data" | "error" | "control";
export type ActorState = "idle" | "busy" | "ok" | "bad" | "off" | "open" | "closed";
export type ZoneTone = "local" | "cloud" | "safe" | "danger" | "neutral";

export interface SceneActor {
  id: string;
  prop: PropKind;
  label: string;
  at: [number, number];
  note: string;
  level?: number;
}

export interface SceneFlow {
  id: string;
  from: string;
  to: string;
  label?: string;
  kind: FlowKind;
}

export interface SceneZone {
  id: string;
  label: string;
  from: [number, number];
  to: [number, number];
  tone: ZoneTone;
}

export interface SceneStep {
  title: string;
  text: string;
  show?: string[];
  focus?: string[];
  flows?: string[];
  states?: Record<string, ActorState>;
  levels?: Record<string, number>;
  say?: { actor: string; text: string };
}

export interface SceneScenario {
  id: string;
  title: string;
  kind: "normal" | "failure" | "compare";
  steps: SceneStep[];
}

export interface SceneLens {
  note: string;
  highlight?: string[];
  missing?: string[];
}

export interface SceneNumber {
  label: string;
  unit?: string;
  values: Partial<Record<"pi" | "opencode" | "codex", number | null>>;
  note?: string;
}

export interface SceneSimple {
  oneLiner: string;
  eli5: string;
  plain: string;
  terms: { term: string; meaning: string }[];
}

export interface Scene {
  simple?: SceneSimple;
  zones?: SceneZone[];
  actors: SceneActor[];
  flows?: SceneFlow[];
  scenarios: SceneScenario[];
  lens?: Partial<Record<"pi" | "opencode" | "codex", SceneLens>>;
  numbers?: SceneNumber[];
}
