import React, { useEffect, useState } from "react";
import { Check, Clock, GitBranch, Loader2, RotateCcw, Users } from "lucide-react";
import { LabButton, LabShell, Segmented, Toggle } from "./LabShell";

type Task = {
  id: number;
  label: string;
  status: "queued" | "running" | "done";
  progress: number;
  result: string;
};

const TASK_POOL = [
  { label: "Explore auth routes", result: "Found 3 route files and one missing guard." },
  { label: "Run the test suite", result: "12 tests pass; one flaky timeout." },
  { label: "Review the diff", result: "Two issues: unhandled error, missing test." },
  { label: "Search for config use", result: "Config is read in 6 places." },
  { label: "Draft a migration note", result: "Short note prepared for the parent." },
  { label: "Check accessibility", result: "Two labels missing on the settings form." }
];

export function SubagentLab() {
  const [limit, setLimit] = useState(2);
  const [shared, setShared] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [spawned, setSpawned] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTasks((prev) => {
        let next = prev.map((t) =>
          t.status === "running" ? { ...t, progress: Math.min(100, t.progress + 7 + Math.random() * 8) } : t
        );
        next = next.map((t) =>
          t.status === "running" && t.progress >= 100
            ? { ...t, status: "done" as const, progress: 100, result: TASK_POOL[t.id % TASK_POOL.length].result }
            : t
        );
        let running = next.filter((t) => t.status === "running").length;
        for (let i = 0; i < next.length && running < limit; i++) {
          if (next[i].status === "queued") {
            next[i] = { ...next[i], status: "running" };
            running++;
          }
        }
        return next;
      });
    }, 260);
    return () => clearInterval(id);
  }, [limit]);

  const spawn = () => {
    const idx = spawned;
    setTasks((t) => [
      ...t,
      {
        id: idx,
        label: TASK_POOL[idx % TASK_POOL.length].label,
        status: "queued",
        progress: 0,
        result: ""
      }
    ]);
    setSpawned((s) => s + 1);
  };

  const done = tasks.filter((t) => t.status === "done").length;
  const tokens = spawned * (shared ? 18000 : 6000);

  return (
    <LabShell
      stage="subagents"
      title="Delegate to a small team"
      intro="A subagent is a separate conversation with its own context and its own job. Spawn a few and watch the parent stay clean while children work in parallel — then turn on context sharing and watch the cost jump."
      badge="Delegation lab"
      note="Isolation is the point. A child that copies the parent's entire history is not a helper; it is a clone with the same crowded desk. Most harnesses pass a distilled task instead."
    >
      <div className="subagent-lab">
        <div className="subagent-controls">
          <div>
            <span className="lab-sub-label">Concurrency limit</span>
            <Segmented
              value={String(limit)}
              onChange={(v) => setLimit(Number(v))}
              options={[
                { value: "1", label: "1" },
                { value: "2", label: "2" },
                { value: "3", label: "3" }
              ]}
            />
          </div>
          <Toggle checked={shared} onChange={setShared} label="Share the parent's full context" />
          <div className="lab-controls">
            <LabButton tone="primary" onClick={spawn} disabled={tasks.length >= 6}>
              <Users size={14} /> Spawn subagent
            </LabButton>
            <LabButton onClick={() => { setTasks([]); setSpawned(0); }}>
              <RotateCcw size={14} /> Reset
            </LabButton>
          </div>
        </div>

        <div className="agent-tree">
          <div className="parent-agent">
            <span className="agent-badge">parent</span>
            <strong>Refactor the auth flow</strong>
            <span className="parent-context">
              {shared ? "Full history copied to every child" : "Only the task brief is sent down"}
            </span>
            <span className="parent-usage">12k tokens · 1 active conversation</span>
          </div>

          <div className="child-agents">
            {tasks.map((t) => (
              <div key={t.id} className={`child-agent ${t.status}`}>
                <span className="tree-line" />
                <div className="child-head">
                  <span className="agent-badge child">
                    <GitBranch size={11} /> child {t.id + 1}
                  </span>
                  <span className={`child-status ${t.status}`}>
                    {t.status === "queued" && <Clock size={12} />}
                    {t.status === "running" && <Loader2 size={12} className="spin" />}
                    {t.status === "done" && <Check size={12} />}
                    {t.status}
                  </span>
                </div>
                <strong>{t.label}</strong>
                <span className="child-context">{shared ? "18k shared context" : "6k task context"}</span>
                <span className="child-track">
                  <span style={{ width: `${t.progress}%` }} />
                </span>
                {t.status === "done" && <p className="child-result">{t.result}</p>}
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="empty-children">
                No subagents yet. Spawn one to delegate a chunk of the work.
              </div>
            )}
          </div>
        </div>

        <div className="subagent-foot">
          <span>
            <strong>{done}</strong> / {tasks.length} complete
          </span>
          <span>
            <strong>{tokens.toLocaleString()}</strong> child tokens spent
          </span>
          <span className="subagent-tip">
            {shared
              ? "Sharing context is expensive and can confuse the child with irrelevant history."
              : "Each child starts with a clean desk: cheaper, safer, and easier to supervise."}
          </span>
        </div>
      </div>
    </LabShell>
  );
}
