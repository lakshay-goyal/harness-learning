import vaultData from "../data/vault.json";
import type { Concept, Failure, Harness, HarnessId, Stage, Tradeoff, Absence, Vault } from "../types";

export const vault = vaultData as unknown as Vault;

export const concepts = vault.concepts;
export const failures = vault.failures;
export const tradeoffs = vault.tradeoffs;
export const absences = vault.absences;
export const stages = vault.stages;

const HARNESS_DISPLAY_ORDER = ["pi", "opencode", "codex"];
export const harnesses = [...vault.harnesses].sort(
  (a, b) => HARNESS_DISPLAY_ORDER.indexOf(a.slug) - HARNESS_DISPLAY_ORDER.indexOf(b.slug)
);

export const conceptBySlug = new Map<string, Concept>(concepts.map((c) => [c.slug, c]));
export const failureBySlug = new Map<string, Failure>(failures.map((f) => [f.slug, f]));
export const tradeoffBySlug = new Map<string, Tradeoff>(tradeoffs.map((t) => [t.slug, t]));
export const absenceBySlug = new Map<string, Absence>(absences.map((a) => [a.slug, a]));
export const stageBySlug = new Map<string, Stage>(stages.map((s) => [s.slug, s]));
export const harnessBySlug = new Map<string, Harness>(harnesses.map((h) => [h.slug, h]));

export const HARNESS_ORDER: HarnessId[] = ["pi", "opencode", "codex"];

export const HARNESS_META: Record<
  HarnessId,
  { name: string; full: string; color: string; blurb: string; language: string }
> = {
  pi: {
    name: "pi",
    full: "Pi",
    color: "#d97706",
    blurb: "A deliberately small, minimal-core harness. Few built-in tools, strong extension points.",
    language: "TypeScript"
  },
  opencode: {
    name: "opencode",
    full: "OpenCode",
    color: "#2563eb",
    blurb: "Batteries-included, provider-agnostic, and built around a database-backed server.",
    language: "TypeScript"
  },
  codex: {
    name: "codex",
    full: "Codex",
    color: "#0f766e",
    blurb: "A Rust harness with deep sandboxing, durable state and a single protocol for every surface.",
    language: "Rust"
  }
};

export const STAGE_COLORS: Record<string, string> = {
  loop: "#e0564a",
  "model-interface": "#7c5cff",
  tools: "#d98324",
  prompting: "#2f9e6e",
  context: "#2f6fed",
  caching: "#0e9aa7",
  safety: "#d13b6b",
  state: "#a16a3a",
  subagents: "#6b8e23",
  platform: "#5b6b82"
};

export const stageColor = (slug: string) => STAGE_COLORS[slug] || "#2f6fed";

export const stageConcepts = (stage: string) => concepts.filter((c) => c.stage === stage);
export const stageFailures = (stage: string) => failures.filter((f) => f.stage === stage);
export const stageTradeoffs = (stage: string) =>
  tradeoffs.filter((t) => t.concepts.some((c) => conceptBySlug.get(c)?.stage === stage));

export const conceptName = (slug: string) => conceptBySlug.get(slug)?.name || slug.replace(/-/g, " ");
const ACRONYMS: Record<string, string> = {
  ai: "AI",
  ansi: "ANSI",
  api: "API",
  cli: "CLI",
  crlf: "CRLF",
  css: "CSS",
  csv: "CSV",
  gpt: "GPT",
  graphql: "GraphQL",
  html: "HTML",
  http: "HTTP",
  id: "ID",
  ids: "IDs",
  json: "JSON",
  jsonl: "JSONL",
  js: "JS",
  llm: "LLM",
  lsp: "LSP",
  macos: "macOS",
  mcp: "MCP",
  oauth: "OAuth",
  os: "OS",
  pdf: "PDF",
  pid: "PID",
  posix: "POSIX",
  pty: "PTY",
  rpc: "RPC",
  sdk: "SDK",
  sqlite: "SQLite",
  sse: "SSE",
  ts: "TS",
  tui: "TUI",
  ui: "UI",
  unix: "Unix",
  url: "URL",
  utf: "UTF",
  wasm: "Wasm",
  webrtc: "WebRTC",
  xml: "XML"
};

export const titleCase = (s: string) =>
  s
    .split(/[\s-]+/)
    .map((w) => {
      if (!w) return w;
      const lower = w.toLowerCase();
      if (ACRONYMS[lower]) return ACRONYMS[lower];
      return w[0].toUpperCase() + w.slice(1);
    })
    .join(" ");

export const conceptPath = (slug: string) => `/concept/${slug}`;
export const stagePath = (slug: string) => `/stage/${slug}`;
export const harnessPath = (slug: string) => `/harness/${slug}`;

export function searchAll(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { type: string; slug: string; title: string; sub: string; score: number }[] = [];
  const add = (type: string, slug: string, title: string, sub: string, haystack: string, base: number) => {
    const hay = haystack.toLowerCase();
    const idx = hay.indexOf(q);
    if (idx === -1) return;
    let score = base;
    if (title.toLowerCase().startsWith(q)) score += 40;
    else if (title.toLowerCase().includes(q)) score += 20;
    if (idx < 40) score += 8;
    scored.push({ type, slug, title, sub, score });
  };
  for (const c of concepts)
    add(
      "concept",
      c.slug,
      titleCase(c.name),
      stageBySlug.get(c.stage)?.title || c.stage,
      [c.slug, c.name, c.summary, c.aliases.join(" "), c.copy.oneLiner, c.copy.plain].join(" "),
      100
    );
  for (const f of failures)
    add("failure", f.slug, titleCase(f.name), "Failure pattern", [f.slug, f.symptom, f.rootCause, f.lesson].join(" "), 70);
  for (const t of tradeoffs)
    add("tradeoff", t.slug, titleCase(t.name), "Tradeoff", [t.slug, t.summary, t.body.slice(0, 500)].join(" "), 55);
  for (const a of absences)
    add("absence", a.slug, titleCase(a.name), "Deliberate absence", [a.slug, a.missing].join(" "), 45);
  for (const s of stages)
    add("stage", s.slug, s.title, s.kicker, [s.slug, s.blurb, s.question].join(" "), 85);
  return scored.sort((a, b) => b.score - a.score).slice(0, 24);
}
