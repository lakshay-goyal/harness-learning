/* What an illustration can be made of. Used by src/content/types.ts and scripts/check-content.mjs. */

export type PropKind =
  | "user" | "agent" | "harness" | "model" | "provider" | "helper" | "router" | "server" | "screen"
  | "terminal" | "tool" | "editor" | "search" | "network" | "plugin" | "file" | "folder" | "database"
  | "log" | "queue" | "message" | "prompt" | "book" | "checklist" | "context" | "compressor" | "cache"
  | "budget" | "clock" | "shield" | "gate" | "lock" | "sandbox" | "key" | "alarm" | "branch" | "camera" | "trash";

export type FlowKind = "request" | "result" | "data" | "error" | "control";
export type ActorState = "idle" | "busy" | "ok" | "bad" | "off" | "open" | "closed";
