import type { Concept, Stage } from "../types";
import type { DiagramInput, DiagramKind, DiagramStepInput } from "../components/diagram/types";
import { hash01 } from "../components/diagram/geometry";
import { conceptBySlug, stageColor, titleCase } from "./data";

/* ------------------------------------------------------------------ */
/* Which machine does this idea look like?                             */
/* ------------------------------------------------------------------ */

export const STAGE_KIND: Record<string, DiagramKind> = {
  loop: "cycle",
  "model-interface": "socket",
  tools: "workbench",
  prompting: "layers",
  context: "tank",
  caching: "layers",
  safety: "gate",
  state: "timeline",
  subagents: "tree",
  platform: "split"
};

/**
 * Hand-picked archetypes for ideas whose shape is not obvious from the
 * words alone. Everything not listed here falls through to the keyword
 * rules and then to the stage default.
 */
const OVERRIDES: Record<string, DiagramKind> = {
  /* loop */
  "turn-loop": "cycle",
  "auto-retry-backoff": "cycle",
  "run-settlement": "cycle",
  "abort-propagation": "cycle",
  "elicitation-pause": "cycle",
  "persistent-agent-mode": "cycle",
  "persistent-goal-continuation": "cycle",
  "repeated-tool-call-detection": "cycle",
  "terminal-event-required": "cycle",
  "follow-up-queue": "bins",
  "steering-queue": "bins",
  "single-active-task-slot": "bins",
  "step-budget-limit": "tank",
  "session-token-budget": "tank",
  "truncated-tool-call-guard": "gate",
  "turn-lifecycle-hooks": "timeline",
  "mid-turn-settings-switch": "layers",

  /* model interface */
  "unified-provider-api": "socket",
  "credential-resolution": "socket",
  "custom-provider-registration": "socket",
  "model-catalog": "socket",
  "model-resolution": "pipeline",
  "provider-identity-shim": "socket",
  "subscription-oauth-auth": "socket",
  "http-transport-hardening": "pipeline",
  "errors-as-stream-events": "timeline",
  "signed-reasoning-replay": "timeline",
  "transcript-replay-repair": "timeline",
  "virtual-model-router": "fanout",
  "auxiliary-model-calls": "fanout",
  "cross-provider-handoff": "split",
  "server-side-refusal-fallback": "gate",
  "constrained-tool-sampling": "matrix",
  "sampling-parameter-defaults": "matrix",
  "usage-cost-accounting": "matrix",
  "tool-call-id-normalization": "matrix",
  "tool-schema-lowering": "layers",
  "deferred-responses": "bins",
  "thinking-level-abstraction": "layers",
  "structured-classifier-api": "matrix",
  "streaming-json-repair": "matrix",
  "request-attribution-metadata": "matrix",

  /* tools */
  "shell-execution": "workbench",
  "search-replace-edit": "workbench",
  "patch-envelope-edit": "workbench",
  "file-read-tool": "workbench",
  "search-tools": "workbench",
  "web-tools": "workbench",
  "ask-user-tool": "gate",
  "code-mode": "workbench",
  "crash-safe-tool-replay": "timeline",
  "deferred-tool-loading": "bins",
  "fuzzy-edit-matching": "matrix",
  "lsp-diagnostics-feedback": "cycle",
  "mcp-integration": "socket",
  "minimal-default-toolset": "workbench",
  "model-specific-toolset": "workbench",
  "nested-tool-calls": "fanout",
  "parallel-tool-execution": "fanout",
  "path-normalization": "matrix",
  "per-file-mutation-queue": "bins",
  "pluggable-tool-backends": "socket",
  "post-edit-formatting": "pipeline",
  "shell-command-intent-parsing": "matrix",
  "shell-environment-snapshot": "layers",
  "structured-tool-output": "matrix",
  "task-list-tool": "matrix",
  "tool-argument-repair": "matrix",
  "tool-description-design": "layers",
  "tool-error-as-result": "pipeline",
  "tool-result-rewriting": "pipeline",
  "tool-wire-kinds": "socket",
  "user-shell-escape": "gate",
  "wall-clock-tools": "workbench",

  /* prompting */
  "minimal-system-prompt": "layers",
  "per-model-system-prompt": "layers",
  "system-prompt-override": "layers",
  "message-role-layering": "layers",
  "xml-prompt-boundaries": "layers",
  "ephemeral-reminder-injection": "layers",
  "prompt-template-expansion": "pipeline",
  "skill-progressive-disclosure": "layers",
  "dynamic-tool-guidelines": "layers",
  "guideline-softening": "layers",
  "harness-identity": "layers",
  "harness-diagnostics-channel": "split",
  "personality-variants": "layers",
  "env-vars-as-context": "layers",
  "current-time-reminder": "timeline",
  "mention-expansion": "tree",
  "self-documentation-pointer": "tree",
  "context-file-hierarchy": "tree",

  /* context */
  "auto-compaction": "tank",
  "background-compaction": "tank",
  "structured-compaction-summary": "tank",
  "summary-validation": "gate",
  "iterative-summary-update": "tank",
  "compaction-cut-point": "timeline",
  "branch-summary": "tree",
  "split-turn-summary": "split",
  "tool-output-spill": "bins",
  "tool-output-pruning": "bins",
  "tool-output-truncation": "bins",
  "context-transform-hook": "pipeline",
  "message-conversion-layer": "layers",
  "synthetic-tool-call-injection": "pipeline",
  "out-of-band-message-deferral": "bins",
  "model-requested-context-reset": "cycle",
  "overflow-recovery": "tank",
  "image-normalization": "matrix",
  "file-op-tracking": "timeline",
  "project-references": "tree",
  "transcript-serialization-for-summary": "timeline",
  "world-state-diff-injection": "tank",
  "cross-session-memory": "layers",
  "token-estimation": "tank",
  "context-overflow-detection": "tank",
  "max-tokens-context-clamp": "tank",

  /* caching */
  "cache-breakpoint-placement": "layers",
  "cache-miss-accounting": "matrix",
  "cache-preserving-config-update": "layers",
  "cache-retention-control": "layers",
  "cache-stable-prompt-prefix": "layers",
  "cache-warming": "cycle",
  "session-affinity-cache-routing": "fanout",
  "transcript-carried-system-prompt": "layers",

  /* safety */
  "approval-policy-modes": "gate",
  "approval-key-canonicalization": "gate",
  "command-rule-policy": "matrix",
  "dangerous-command-heuristics": "gate",
  "delegated-authorization-provenance": "gate",
  "egress-policy-proxy": "split",
  "harness-process-hardening": "sandbox",
  "llm-approval-reviewer": "gate",
  "model-requested-permissions": "gate",
  "os-level-sandbox": "sandbox",
  "per-exec-interception": "gate",
  "permission-ruleset": "matrix",
  "permission-state-prompt": "gate",
  "process-tree-kill": "sandbox",
  "project-trust-gate": "gate",
  "protected-workspace-metadata": "sandbox",
  "remote-host-trust": "gate",
  "sandbox-escalation-retry": "sandbox",
  "secret-handling": "sandbox",
  "shell-command-permission-parsing": "gate",
  "supply-chain-pinning": "matrix",
  "tool-call-gate": "gate",
  "tool-only-isolation": "sandbox",
  "tool-safety-annotations": "matrix",
  "workspace-boundary-check": "sandbox",

  /* state */
  "branch-scoped-extension-state": "tree",
  "context-edit-overlay": "layers",
  "context-projection": "layers",
  "durable-execution": "timeline",
  "event-sourced-session-store": "timeline",
  "partial-message-persistence": "timeline",
  "replicated-state": "split",
  "session-fork": "tree",
  "session-migration": "timeline",
  "session-tree": "tree",
  "sqlite-session-index": "matrix",
  "workspace-snapshots": "timeline",

  /* subagents */
  "agent-message-board": "bins",
  "agent-profiles": "tree",
  "cloud-task-delegation": "split",
  "delegate-session-runner": "tree",
  "in-process-subagent-threads": "fanout",
  "plan-mode": "tree",
  "review-subagent": "gate",
  "session-handoff": "split",
  "subagent-as-subprocess": "tree",
  "subagent-concurrency-limits": "fanout",
  "subagent-config-inheritance": "tree",
  "subagent-result-mailbox": "bins",
  "task-owned-subagent": "tree",
  "voice-frontend-delegation": "split",

  /* platform */
  "agent-event-stream": "timeline",
  "ci-agent-integration": "split",
  "client-server-session-split": "split",
  "client-supplied-dynamic-tools": "split",
  "cross-session-prompt-history": "timeline",
  "differential-tui-rendering": "split",
  "extension-event-hooks": "cycle",
  "extension-ui-primitives": "layers",
  "external-agent-import": "pipeline",
  "feature-flag-stages": "gate",
  "git-worktree-isolation": "sandbox",
  "harness-evals": "matrix",
  "harness-package-distribution": "pipeline",
  "headless-rpc-mode": "split",
  "install-telemetry": "timeline",
  "layered-settings": "layers",
  "location-scoped-runtime": "matrix",
  "plugin-tools": "socket",
  "remote-execution-env": "split",
  "replaceable-builtin-extension": "socket",
  "runtime-plugin-loading": "socket",
  "sdk-embedding": "socket",
  "self-update": "pipeline",
  "session-export-share": "pipeline",
  "spec-driven-agentic-development": "layers",
  "terminal-scrollback-tui": "timeline"
};

const RULES: Array<[RegExp, DiagramKind]> = [
  [/sandbox|isolation|process-hardening|process-tree-kill|secret-handling|supply-chain|workspace-boundary/, "sandbox"],
  [/approval|permission|trust|gate|egress|interception|authorization|refusal|dangerous-command/, "gate"],
  [/client-server|client-supplied|remote-execution|headless|ci-agent|differential-tui|replicated-state|cross-provider|session-handoff|voice-frontend|cloud-task|split-turn/, "split"],
  [/parallel|concurren|nested-tool|auxiliary-model|routing|affinity|fan|batch/, "fanout"],
  [/queue|mailbox|message-board|slot|deferr|follow-up|steering|spill|truncat|prun/, "bins"],
  [/credential|oauth|auth|provider|socket|sdk|plugin|mcp|rpc|api|transport|identity-shim|catalog|wire-kinds/, "socket"],
  [/cache|system-prompt|instruction|role-layer|reminder|guideline|personality|identity|self-documentation|template|mention|env-vars|progressive-disclosure|context-file|xml-prompt|layered|settings|projection|overlay|schema-lowering|description/, "layers"],
  [/compact|token|budget|overflow|context-window|max-tokens|summary|memory|world-state|usage-limit/, "tank"],
  [/tree|fork|branch|subagent|delegate|agent-|handoff|task-owned|plan-mode|review|profile|inheritance/, "tree"],
  [/event|stream|transcript|replay|history|scrollback|persist|store|snapshot|migration|export|serialization|durable|telemetry|retention/, "timeline"],
  [/schema|matrix|grid|ruleset|rule|normaliz|canonical|pars|validat|sanitiz|repair|classif|sampling|parameter|metadata|attribution|accounting|cost|usage|flag|index|eval/, "matrix"],
  [/tool|shell|edit|read|search|web|lsp|code-mode|path|command|wall-clock|task-list|ask-user|intent|format|backend/, "workbench"],
  [/loop|retry|backoff|turn|step|settle|abort|terminal-event|goal|persistent|repeated|lifecycle|pause|resume|warm/, "cycle"]
];

export function diagramKindFor(concept: Concept): DiagramKind {
  if (OVERRIDES[concept.slug]) return OVERRIDES[concept.slug];
  const text = [
    concept.slug,
    concept.name,
    concept.substage,
    concept.copy.oneLiner,
    concept.aliases.slice(0, 6).join(" ")
  ]
    .join(" ")
    .toLowerCase();
  for (const [re, kind] of RULES) {
    if (re.test(text)) return kind;
  }
  return STAGE_KIND[concept.stage] || "pipeline";
}

/* ------------------------------------------------------------------ */
/* Input builders                                                      */
/* ------------------------------------------------------------------ */

function stepsFromConcept(concept: Concept): DiagramStepInput[] {
  const how = concept.copy.how.slice(0, 4).map((h) => ({
    title: h.title,
    body: h.body
  }));
  if (how.length >= 2) return how;
  return [
    { title: "The problem", body: concept.copy.oneLiner || concept.summary },
    { title: "The move", body: concept.copy.plain.split(/\n/)[0].slice(0, 180) || concept.summary }
  ];
}

export function conceptDiagramInput(concept: Concept): DiagramInput {
  return {
    key: concept.slug,
    title: titleCase(concept.name),
    subtitle: concept.copy.oneLiner || concept.summary,
    accent: stageColor(concept.stage),
    stage: concept.stage,
    kind: diagramKindFor(concept),
    variant: Math.floor(hash01(concept.slug) * 3),
    steps: stepsFromConcept(concept),
    harnesses: concept.harnesses,
    related: concept.related.slice(0, 4).flatMap((slug) => {
      const c = conceptBySlug.get(slug);
      if (!c) return [];
      return [{ label: titleCase(c.name), href: `/concept/${c.slug}`, color: stageColor(c.stage) }];
    })
  };
}

const STAGE_STEPS: Record<string, string[]> = {
  loop: ["turn-loop", "steering-queue", "run-settlement", "auto-retry-backoff", "step-budget-limit"],
  "model-interface": ["unified-provider-api", "model-catalog", "credential-resolution", "errors-as-stream-events", "signed-reasoning-replay"],
  tools: ["shell-execution", "search-replace-edit", "file-read-tool", "mcp-integration", "parallel-tool-execution"],
  prompting: ["minimal-system-prompt", "context-file-hierarchy", "tool-description-design", "skill-progressive-disclosure", "ephemeral-reminder-injection"],
  context: ["auto-compaction", "token-estimation", "structured-compaction-summary", "tool-output-truncation", "overflow-recovery"],
  caching: ["cache-stable-prompt-prefix", "cache-breakpoint-placement", "cache-warming", "session-affinity-cache-routing", "cache-miss-accounting"],
  safety: ["permission-ruleset", "tool-call-gate", "os-level-sandbox", "dangerous-command-heuristics", "egress-policy-proxy"],
  state: ["event-sourced-session-store", "session-tree", "session-fork", "workspace-snapshots", "durable-execution"],
  subagents: ["task-owned-subagent", "agent-profiles", "subagent-result-mailbox", "review-subagent", "subagent-concurrency-limits"],
  platform: ["client-server-session-split", "agent-event-stream", "extension-event-hooks", "sdk-embedding", "headless-rpc-mode"]
};

export function stageDiagramInput(stage: Stage): DiagramInput {
  const slugs = STAGE_STEPS[stage.slug] || [];
  const steps: DiagramStepInput[] = slugs.flatMap((slug) => {
    const c = conceptBySlug.get(slug);
    if (!c) return [];
    return [
      {
        title: titleCase(c.name),
        body: c.copy.oneLiner || c.summary,
        href: `/concept/${slug}`,
        color: stageColor(c.stage)
      }
    ];
  });
  return {
    key: `stage-${stage.slug}`,
    title: stage.title,
    subtitle: stage.blurb,
    accent: stageColor(stage.slug),
    stage: stage.slug,
    kind: STAGE_KIND[stage.slug] || "pipeline",
    variant: Math.floor(hash01(stage.slug) * 3),
    steps,
    harnesses: [],
    related: []
  };
}
