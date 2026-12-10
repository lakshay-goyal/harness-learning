import React from "react";
import { Link } from "react-router-dom";
import { PROP_FAMILY, PROP_HEIGHT, PropShape } from "../components/scene/props";
import { Box, P } from "../components/scene/iso";
import type { FlowKind, PropKind } from "../components/scene/types";
import { FLOW_COLOR, FLOW_LABEL } from "../components/scene/Scene";
import { useTheme } from "../lib/theme";

const MEANING: Record<PropKind, string> = {
  user: "You — the developer typing to the agent.",
  agent: "The coding agent as a whole: model plus harness.",
  harness: "The harness: the program wrapped around the model that runs the loop, tools and rules.",
  helper: "A helper agent (subagent) that takes a smaller job and reports back.",
  router: "Something that picks a path, such as which model or which handler gets a request.",
  server: "A background program (daemon or server) other apps talk to.",
  model: "The AI model (LLM). It reads text and writes text. It cannot touch your computer by itself.",
  provider: "An AI company's servers in the cloud, reached over an API.",
  screen: "An app window: terminal UI, IDE panel, desktop or web app.",
  terminal: "A shell where a command actually runs.",
  tool: "A tool the model is allowed to call, like read file or run command.",
  editor: "A change to a file: an edit, a patch, a diff.",
  search: "Looking something up: grep, file search, web search.",
  network: "The internet and anything remote.",
  plugin: "An add-on: extension, plugin, MCP server or hook.",
  file: "A file, a document or a tool result.",
  folder: "Your project folder or workspace.",
  database: "Storage that survives restarts, such as SQLite.",
  log: "An append-only log book: history is written down, never rewritten.",
  queue: "Messages or jobs waiting their turn.",
  message: "One message or event.",
  prompt: "Instructions: the system prompt or a template.",
  book: "Long-lived knowledge: AGENTS.md, docs, skills, memory.",
  checklist: "A plan, a todo list or a schema.",
  context: "The context window: everything the model can see at once. The stack grows as the chat grows.",
  compressor: "Squeezing old history into a short summary (compaction).",
  cache: "Saved work that can be reused instead of paid for again.",
  budget: "A limit on tokens, money or steps.",
  clock: "Time: timeouts, waits and retries.",
  shield: "A safety rule or guard.",
  gate: "An approval checkpoint. Closed means wait; open means go.",
  lock: "A permission or an exclusive lock.",
  sandbox: "A glass box that lets a command run but stops it reaching what it should not.",
  key: "Credentials: API keys, login tokens.",
  alarm: "An error or alert.",
  branch: "Branches: git branches, forked sessions, worktrees.",
  camera: "A snapshot you can roll back to.",
  trash: "Something thrown away or pruned."
};

const KIND_TEXT: Record<FlowKind, string> = {
  request: "Someone asks for something.",
  result: "An answer comes back.",
  data: "Files, text or records move.",
  error: "A failure travels along the path.",
  control: "A signal: stop, approve, cancel."
};

export default function Legend() {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const kinds = Object.keys(PROP_FAMILY) as PropKind[];
  const families = [...new Set(kinds.map((k) => PROP_FAMILY[k].family))];
  return (
    <div className="page legend-page">
      <header className="page-head">
        <div className="eyebrow">Picture dictionary</div>
        <h1>Every object in the scenes</h1>
        <p className="page-lead">
          Each idea in this atlas is acted out by the same small cast of objects. Learn them once and every scene reads at a glance.
          Colours group them by family: people, agents, AI, actions, data, memory, limits, safety and history.
        </p>
      </header>

      <section className="legend-flows">
        <h2>The paths between objects</h2>
        <div className="legend-flow-grid">
          {(Object.keys(FLOW_COLOR) as FlowKind[]).map((k) => (
            <div key={k} className="legend-flow">
              <svg viewBox="0 0 120 20" width={120} height={20} aria-hidden>
                <line x1={4} y1={10} x2={108} y2={10} stroke={FLOW_COLOR[k]} strokeWidth={2.6} strokeDasharray={k === "control" ? "2 6" : k === "error" ? "8 5" : "7 7"} className="sc-flow-anim" strokeLinecap="round" />
                <path d="M 108 5 L 116 10 L 108 15 Z" fill={FLOW_COLOR[k]} />
              </svg>
              <div>
                <strong>{FLOW_LABEL[k]}</strong>
                <span>{KIND_TEXT[k]}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {families.map((fam) => (
        <section key={fam} className="legend-family">
          <h2>{fam}</h2>
          <div className="legend-grid">
            {kinds
              .filter((k) => PROP_FAMILY[k].family === fam)
              .map((k) => {
                const h = PROP_HEIGHT[k] ?? 50;
                const [, top] = P(0, 0, h + 10);
                return (
                  <div key={k} className="legend-card">
                    <svg viewBox={`-70 ${Math.min(-70, top)} 140 ${Math.max(110, 50 - top)}`} className="legend-svg" aria-hidden>
                      <Box w={0.9} d={0.9} h={5} color={dark ? "#2e3540" : "#f7f3ea"} stroke={dark ? "#3d4552" : "#d8d0bd"} />
                      <g transform="translate(0 -5)">
                        <PropShape kind={k} state={k === "gate" || k === "lock" ? "closed" : "idle"} level={0.6} uid={`lg${k}`} busy={false} />
                      </g>
                    </svg>
                    <div className="legend-text">
                      <div className="legend-name">
                        <span className="legend-dot" style={{ background: PROP_FAMILY[k].color === "#f7f3ea" ? "#c3b79d" : PROP_FAMILY[k].color }} />
                        {PROP_FAMILY[k].label}
                      </div>
                      <p>{MEANING[k]}</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}
      <p className="legend-foot">
        Ready? <Link to="/learn">Start the beginner track</Link> or <Link to="/stages">jump into the ten stages</Link>.
      </p>
    </div>
  );
}
