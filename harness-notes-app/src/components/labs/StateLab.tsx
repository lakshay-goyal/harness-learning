import React, { useMemo, useState } from "react";
import { DatabaseZap, GitBranch, HardDrive, Plus, RotateCcw, ShieldCheck } from "lucide-react";
import { LabButton, LabShell } from "./LabShell";

type EvType = "user" | "assistant" | "tool_call" | "tool_result" | "compaction";
type Ev = { seq: number; type: EvType; label: string; tokens: number };

const META: Record<EvType, { label: string; detail: string; tokens: number; color: string }> = {
  user: { label: "User message", detail: "Fix the settings crash", tokens: 200, color: "#d13b6b" },
  assistant: { label: "Assistant message", detail: "Reading the settings route", tokens: 320, color: "#2f6fed" },
  tool_call: { label: "Tool call", detail: "read(src/settings.ts)", tokens: 80, color: "#d98324" },
  tool_result: { label: "Tool result", detail: "412 lines of file content", tokens: 1600, color: "#0e9aa7" },
  compaction: { label: "Compaction", detail: "History replaced by a summary", tokens: 320, color: "#6b8e23" }
};

const INITIAL: Ev[] = [
  { seq: 1, type: "user", label: "Fix the settings crash", tokens: 200 },
  { seq: 2, type: "assistant", label: "Reading the route", tokens: 320 },
  { seq: 3, type: "tool_call", label: "read(src/settings.ts)", tokens: 80 },
  { seq: 4, type: "tool_result", label: "412 lines returned", tokens: 1600 }
];

export function StateLab() {
  const [branches, setBranches] = useState<Record<string, Ev[]>>({ main: INITIAL, experiment: [] });
  const [active, setActive] = useState("main");
  const [rebuild, setRebuild] = useState<null | number>(null);

  const events = branches[active];
  const nextSeq = Math.max(0, ...events.map((e) => e.seq)) + 1;

  const projection = useMemo(() => {
    const messages = events.filter((e) => e.type === "user" || e.type === "assistant" || e.type === "tool_result").length;
    const toolCalls = events.filter((e) => e.type === "tool_call").length;
    const compactions = events.filter((e) => e.type === "compaction").length;
    const tokens = events.reduce((a, e) => a + e.tokens, 0);
    const last = events[events.length - 1];
    return { messages, toolCalls, compactions, tokens, last: last ? META[last.type].label : "empty", epoch: compactions + 1 };
  }, [events]);

  const addEvent = (type: EvType) => {
    setBranches((b) => ({
      ...b,
      [active]: [...b[active], { seq: nextSeq, type, label: META[type].detail, tokens: META[type].tokens }]
    }));
    setRebuild(null);
  };

  const fork = () => {
    const copy = events.map((e) => ({ ...e }));
    setBranches((b) => ({ ...b, experiment: copy }));
    setActive("experiment");
  };

  const crash = () => {
    setRebuild(events.length);
    setTimeout(() => setRebuild(null), 2600);
  };

  return (
    <LabShell
      stage="state"
      title="Rebuild a conversation from its diary"
      intro="The log is the truth. The conversation you see is a projection built by replaying that log. Add events, fork a branch, then crash the process and recover without losing a thing."
      badge="Event sourcing"
      note="Append-only events make crash recovery, forks and audit trails ordinary. The cost is that every read has to reconstruct state — so real harnesses cache the projection."
    >
      <div className="state-lab">
        <div className="state-branches">
          <div className="branch-tabs">
            {Object.keys(branches).map((b) => (
              <button key={b} type="button" className={active === b ? "active" : ""} onClick={() => setActive(b)}>
                <GitBranch size={13} /> {b}
                <span>{branches[b].length}</span>
              </button>
            ))}
          </div>
          <div className="lab-controls">
            <LabButton onClick={fork} disabled={!events.length}>
              <GitBranch size={14} /> Fork branch
            </LabButton>
            <LabButton onClick={crash}>
              <DatabaseZap size={14} /> Simulate crash
            </LabButton>
            <LabButton onClick={() => setBranches((b) => ({ ...b, [active]: [] }))}>
              <RotateCcw size={14} /> Clear
            </LabButton>
          </div>
        </div>

        <div className="state-grid">
          <div className="event-log-panel">
            <div className="panel-label">
              <HardDrive size={14} /> Append-only event log
            </div>
            <div className="state-events">
              {events.length === 0 && <div className="event-empty">No events yet. Add one below.</div>}
              {events.map((e) => (
                <div key={e.seq} className="state-event">
                  <span className="state-seq">{String(e.seq).padStart(3, "0")}</span>
                  <span className="state-type-dot" style={{ background: META[e.type].color }} />
                  <span className="state-event-label">{META[e.type].label}</span>
                  <span className="state-event-detail">{e.label}</span>
                  <span className="state-event-tokens">{e.tokens}</span>
                </div>
              ))}
            </div>
            <div className="event-adders">
              {(Object.keys(META) as EvType[]).map((t) => (
                <button key={t} type="button" className="event-adder" onClick={() => addEvent(t)} style={{ ["--ev" as string]: META[t].color }}>
                  <Plus size={12} /> {META[t].label}
                </button>
              ))}
            </div>
          </div>

          <div className="projector">
            <span className="projector-arrow">→</span>
            <span className="projector-label">replay</span>
          </div>

          <div className="projection-panel">
            <div className="panel-label">
              <ShieldCheck size={14} /> Projected state
            </div>
            <div className="projection-rows">
              <div><span>Messages</span><strong>{projection.messages}</strong></div>
              <div><span>Tool calls</span><strong>{projection.toolCalls}</strong></div>
              <div><span>Context tokens</span><strong>{projection.tokens.toLocaleString()}</strong></div>
              <div><span>Last event</span><strong className="small">{projection.last}</strong></div>
              <div><span>Context epoch</span><strong>{projection.epoch}</strong></div>
            </div>
            <div className={`recovery-box ${rebuild !== null ? "active" : ""}`}>
              {rebuild !== null ? (
                <>
                  <span className="live-dot" />
                  Replaying {rebuild} events… state restored. Nothing was lost.
                </>
              ) : (
                <>A crash would discard memory, not this log. Restart and replay.</>
              )}
            </div>
            {active === "experiment" && (
              <p className="branch-note">
                This branch is a copy. Events added here never touch <strong>main</strong>.
              </p>
            )}
          </div>
        </div>
      </div>
    </LabShell>
  );
}
