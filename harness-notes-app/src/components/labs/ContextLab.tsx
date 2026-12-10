import React, { useMemo, useState } from "react";
import { Archive, Plus, RotateCcw } from "lucide-react";
import { LabButton, LabShell } from "./LabShell";

type Msg = { id: number; role: "user" | "assistant" | "tool"; label: string; tokens: number };

const BASE: Msg[] = [
  { id: 1, role: "user", label: "Fix the settings crash", tokens: 200 },
  { id: 2, role: "assistant", label: "I'll read the settings route", tokens: 340 },
  { id: 3, role: "tool", label: "read src/settings.ts", tokens: 1600 },
  { id: 4, role: "assistant", label: "The save handler drops the ID", tokens: 420 },
  { id: 5, role: "tool", label: "grep saveSettings", tokens: 900 },
  { id: 6, role: "assistant", label: "Editing the handler", tokens: 280 },
  { id: 7, role: "tool", label: "edit src/settings.ts", tokens: 180 },
  { id: 8, role: "user", label: "Also add a regression test", tokens: 120 },
  { id: 9, role: "assistant", label: "Writing the test", tokens: 260 },
  { id: 10, role: "tool", label: "npm test output", tokens: 2400 }
];

const SUMMARY_TOKENS = 320;

export function ContextLab() {
  const [extra, setExtra] = useState<Msg[]>([]);
  const [compacted, setCompacted] = useState(false);
  const [budget, setBudget] = useState(12000);

  const history = useMemo(() => [...BASE, ...extra], [extra]);
  const total = history.reduce((a, m) => a + m.tokens, 0) + (compacted ? SUMMARY_TOKENS : 0);
  const threshold = Math.round(budget * 0.82);
  const over = total > threshold;
  const display = compacted ? history.slice(-4) : history;
  const displayTotal = display.reduce((a, m) => a + m.tokens, 0) + (compacted ? SUMMARY_TOKENS : 0);
  const saved = total - displayTotal;

  const addOutput = () => {
    setExtra((e) => [
      ...e,
      {
        id: 20 + e.length,
        role: "tool",
        label: `npm test verbose output #${e.length + 1}`,
        tokens: 3200
      }
    ]);
  };

  return (
    <LabShell
      stage="context"
      title="Fill the desk until something has to give"
      intro="The context window is a desk with a fixed amount of space. Add long tool outputs until it overflows, then compact: old pages are replaced by a short summary and the most recent pages stay exactly as they were."
      badge="Token budget"
      note="Compaction is lossy on purpose. It buys room at the cost of detail — and it resets the prompt cache, so the next request is expensive."
    >
      <div className="context-lab">
        <div className="context-top">
          <div className="budget-block">
            <div className="prompt-budget-head">
              <span>Desk usage</span>
              <strong className={over ? "over" : ""}>
                {displayTotal.toLocaleString()} / {budget.toLocaleString()} tokens
              </strong>
            </div>
            <div className="context-bar">
              <div className="context-segments">
                {compacted && <span className="context-seg summary" style={{ flexGrow: SUMMARY_TOKENS }} title="Summary" />}
                {display.map((m) => (
                  <span
                    key={m.id}
                    className={`context-seg ${m.role}`}
                    style={{ flexGrow: m.tokens }}
                    title={`${m.label} · ${m.tokens} tok`}
                  />
                ))}
              </div>
              <span className="context-threshold" style={{ left: `${(threshold / budget) * 100}%` }}>
                <span>compact here</span>
              </span>
            </div>
            <div className="context-legend">
              <span><i className="ctx-user" /> user</span>
              <span><i className="ctx-assistant" /> assistant</span>
              <span><i className="ctx-tool" /> tool output</span>
              {compacted && <span><i className="ctx-summary" /> summary</span>}
            </div>
          </div>

          <div className="budget-slider">
            <label htmlFor="budget">Model window: {(budget / 1000).toFixed(0)}k tokens</label>
            <input
              id="budget"
              type="range"
              min={8000}
              max={32000}
              step={2000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
            <span className="slider-hint">A smaller window fills up sooner — just like a weaker model.</span>
          </div>
        </div>

        <div className="context-controls">
          <LabButton onClick={addOutput}>
            <Plus size={14} /> Add a long tool output
          </LabButton>
          <LabButton
            tone="primary"
            onClick={() => setCompacted(true)}
            disabled={compacted || history.length < 6}
          >
            <Archive size={14} /> Compact now
          </LabButton>
          <LabButton onClick={() => { setExtra([]); setCompacted(false); }}>
            <RotateCcw size={14} /> Reset
          </LabButton>
          {compacted && (
            <span className="context-saved">
              Freed ~{saved.toLocaleString()} tokens · cache now cold
            </span>
          )}
          {!compacted && over && <span className="context-warn">Over the soft limit — compact before the next request.</span>}
        </div>

        <div className="message-list">
          {compacted && (
            <div className="message-row summary">
              <span className="msg-role">summary</span>
              <span className="msg-label">
                Older history compressed into a handoff note: goal, files touched, what worked, what is left.
              </span>
              <span className="msg-tokens">{SUMMARY_TOKENS} tok</span>
            </div>
          )}
          {display.map((m) => (
            <div key={m.id} className={`message-row ${m.role}`}>
              <span className="msg-role">{m.role}</span>
              <span className="msg-label">{m.label}</span>
              <span className="msg-tokens">{m.tokens} tok</span>
            </div>
          ))}
          {compacted && <div className="message-note">The most recent four messages stay verbatim so the model does not lose the thread.</div>}
        </div>
      </div>
    </LabShell>
  );
}
