import React, { useState } from "react";
import { Eye, EyeOff, Lock, RefreshCcw } from "lucide-react";
import { LabShell, Toggle } from "./LabShell";

const LAYERS = [
  {
    id: "system",
    label: "System prompt",
    tokens: 900,
    color: "#2f6fed",
    text: "You are a coding agent. Work inside the project. Prefer small, verifiable changes.",
    note: "Who the model is and how it should behave."
  },
  {
    id: "env",
    label: "Environment",
    tokens: 120,
    color: "#0e9aa7",
    text: "OS: macOS · Shell: zsh · Workspace: /project · Today's date: 10 Dec 2026",
    note: "Where the agent is standing right now."
  },
  {
    id: "agents",
    label: "Project instructions",
    tokens: 700,
    color: "#2f9e6e",
    text: "AGENTS.md: use pnpm. Never commit to main. Run tests before finishing. Keep replies short.",
    note: "The team's house rules, loaded from the repo."
  },
  {
    id: "tools",
    label: "Tool descriptions",
    tokens: 1500,
    color: "#d98324",
    text: "read(path, offset, limit) — read a file. shell(command, timeout) — run a command…",
    note: "How the model learns what its hands can do."
  },
  {
    id: "skills",
    label: "Skills index",
    tokens: 300,
    color: "#6b8e23",
    text: "Available skills: pdf, xlsx, deploy-checklist. Load one when the task matches.",
    note: "Short summaries that unlock longer instructions on demand."
  },
  {
    id: "user",
    label: "Your message",
    tokens: 200,
    color: "#d13b6b",
    text: "Why is the settings page crashing on save? Fix it, then run the tests.",
    note: "The one part that is new every single time."
  }
];

export function PromptLab() {
  const [on, setOn] = useState<Record<string, boolean>>(
    Object.fromEntries(LAYERS.map((l) => [l.id, true]))
  );
  const [date, setDate] = useState(true);
  const [cache, setCache] = useState(true);

  const active = LAYERS.filter((l) => on[l.id]);
  const total = active.reduce((a, l) => a + l.tokens, 0) + (date ? 12 : 0);
  const budget = 8000;
  const pct = Math.min(100, Math.round((total / budget) * 100));

  return (
    <LabShell
      stage="prompting"
      title="Build the briefing the model actually sees"
      intro="A prompt is not one paragraph. It is a stack of layers assembled by the harness before every request. Toggle layers on and off to see what fits in the budget — and what breaks the cache."
      badge="Prompt stack"
      note="Order matters. The stable layer goes first, the changing layer goes last. Anything after a change has to be re-read by the provider."
    >
      <div className="prompt-lab">
        <div className="prompt-stack">
          {LAYERS.map((l) => {
            const enabled = on[l.id];
            return (
              <button
                type="button"
                key={l.id}
                className={`prompt-layer ${enabled ? "" : "off"}`}
                onClick={() => setOn((o) => ({ ...o, [l.id]: !o[l.id] }))}
                style={{ ["--layer" as string]: l.color }}
              >
                <span className="prompt-layer-color" />
                <span className="prompt-layer-text">
                  <span className="prompt-layer-top">
                    <strong>{l.label}</strong>
                    <span>{l.tokens} tok</span>
                  </span>
                  <span className="prompt-layer-note">{l.note}</span>
                </span>
                {enabled ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            );
          })}
        </div>

        <div className="prompt-side">
          <div className="prompt-budget">
            <div className="prompt-budget-head">
              <span>Context budget</span>
              <strong className={pct > 90 ? "over" : ""}>
                {total} / {budget} tokens
              </strong>
            </div>
            <div className="prompt-budget-bar">
              <span style={{ width: `${pct}%` }} className={pct > 90 ? "over" : ""} />
            </div>
            <span className="prompt-budget-foot">{pct}% of a small 8k window. Real coding agents often start with 100k+.</span>
          </div>

          <div className={`cache-callout ${cache && !date ? "good" : "bad"}`}>
            <div className="cache-callout-head">
              <span className="cache-callout-icon">{cache && !date ? <Lock size={15} /> : <RefreshCcw size={15} />}</span>
              <strong>{cache && !date ? "Cache-friendly prefix" : "Cache gets rebuilt"}</strong>
            </div>
            <p>
              {cache && !date
                ? "The system prompt, instructions and tool docs never change, so the provider can reuse them. Only the last layer is new."
                : date
                ? "Today's date sits near the top. At midnight, every cached token after it becomes useless."
                : "Caching is switched off for this demonstration."}
            </p>
          </div>

          <div className="prompt-toggles">
            <Toggle checked={date} onChange={setDate} label="Put today's date in the preamble" />
            <Toggle checked={cache} onChange={setCache} label="Provider supports prompt caching" />
          </div>

          <div className="prompt-preview">
            <span className="code-label">What the model receives (abridged)</span>
            <pre>
              {active.map((l) => `# ${l.label}\n${l.text}`).join("\n\n")}
              {date ? "\n\n# Today's date\n10 Dec 2026" : ""}
            </pre>
          </div>
        </div>
      </div>
    </LabShell>
  );
}
