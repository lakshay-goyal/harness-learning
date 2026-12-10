import React, { useEffect, useState } from "react";
import { FileText, Pencil, Play, RotateCcw, Search, TerminalSquare } from "lucide-react";
import { LabButton, LabShell, Toggle } from "./LabShell";

type ToolKey = "read" | "edit" | "shell" | "search";

const TOOLS: Record<
  ToolKey,
  { label: string; icon: React.ReactNode; blurb: string; input: string; output: string; time: number }
> = {
  read: {
    label: "Read file",
    icon: <FileText size={16} />,
    blurb: "Returns the file with line numbers. The model can ask for a slice, not the whole thing.",
    input: `read({ path: "src/app.ts", limit: 40 })`,
    output: `1  import { createServer } from "./server"\n2\n3  export function start() {\n4    return createServer()\n5  }`,
    time: 35
  },
  edit: {
    label: "Edit file",
    icon: <Pencil size={16} />,
    blurb: "Find the exact old text, replace it, and fail loudly if it no longer matches.",
    input: `edit({ path: "src/app.ts", old: "createServer()", new: "createServer({ port })" })`,
    output: `✓ Replaced 1 occurrence in src/app.ts\n  1 line changed · diff ready for review`,
    time: 70
  },
  shell: {
    label: "Shell",
    icon: <TerminalSquare size={16} />,
    blurb: "Runs a real command. This is the most powerful and most dangerous tool in the belt.",
    input: `shell({ command: "npm test -- --run", timeout: 120000 })`,
    output: `PASS  src/server.test.ts\n  ✓ starts on a port (12 ms)\n\nTests: 1 passed, 1 total`,
    time: 120
  },
  search: {
    label: "Search",
    icon: <Search size={16} />,
    blurb: "Finds matching lines across the project, with ignore rules so it does not drown in node_modules.",
    input: `grep({ pattern: "createServer", include: "*.ts" })`,
    output: `src/app.ts:1\nsrc/server.ts:42\nsrc/server.test.ts:8`,
    time: 55
  }
};

export function ToolLab() {
  const [tool, setTool] = useState<ToolKey>("read");
  const [parallel, setParallel] = useState(true);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState([0, 0, 0]);

  const tasks = useMemoTasks();
  const selected = TOOLS[tool];

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setProgress((p) => {
        const next = p.map((v, i) => {
          if (!parallel) {
            const active = p.findIndex((x) => x < 100);
            if (active !== i) return v;
            return Math.min(100, v + 14);
          }
          return Math.min(100, v + 9);
        });
        if (next.every((v) => v >= 100)) {
          clearInterval(id);
          setRunning(false);
        }
        return next;
      });
    }, 120);
    return () => clearInterval(id);
  }, [running, parallel]);

  const total = parallel ? 120 : 360;
  const done = progress.every((p) => p >= 100);

  return (
    <LabShell
      stage="tools"
      title="Pick a tool. Watch the harness run three at once."
      intro="A tool is a contract: a name, a description, a strict input shape and an output the model can read. Try each tool, then switch between parallel and one-at-a-time execution."
      badge="Toolbelt"
      note="Parallel tools make an agent feel fast, but only independent calls may run together. Two edits to the same file must wait their turn."
    >
      <div className="tool-lab">
        <div className="tool-belt">
          {(Object.keys(TOOLS) as ToolKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`tool-tile ${tool === key ? "active" : ""}`}
              onClick={() => setTool(key)}
            >
              <span className="tool-tile-icon">{TOOLS[key].icon}</span>
              <strong>{TOOLS[key].label}</strong>
              <small>{key === "shell" ? "powerful" : key === "edit" ? "careful" : "everyday"}</small>
            </button>
          ))}
        </div>

        <div className="tool-detail">
          <div className="tool-detail-head">
            <h4>{selected.label}</h4>
            <span className="tool-time">~{selected.time} ms</span>
          </div>
          <p>{selected.blurb}</p>
          <div className="code-pair">
            <div>
              <span className="code-label">Model sends</span>
              <pre>{selected.input}</pre>
            </div>
            <div>
              <span className="code-label">Tool returns</span>
              <pre className="tool-output">{selected.output}</pre>
            </div>
          </div>
        </div>

        <div className="parallel-panel">
          <div className="parallel-head">
            <div>
              <h4>Three independent calls</h4>
              <p>Reading three files at once. The results still come back in a predictable order.</p>
            </div>
            <Toggle checked={parallel} onChange={(v) => { setParallel(v); setRunning(false); setProgress([0, 0, 0]); }} label="Run in parallel" />
          </div>
          <div className="task-bars">
            {tasks.map((t, i) => (
              <div key={t} className="task-bar-row">
                <span>{t}</span>
                <span className="task-track">
                  <span className="task-fill" style={{ width: `${progress[i]}%` }} />
                </span>
                <span className="task-status">{progress[i] >= 100 ? "done" : progress[i] > 0 ? "running" : "waiting"}</span>
              </div>
            ))}
          </div>
          <div className="parallel-foot">
            <span className="time-readout">
              {done ? "Finished" : running ? "Working…" : "Idle"} · ~{parallel ? total : total} ms modelled
            </span>
            <div className="lab-controls">
              <LabButton tone="primary" onClick={() => { setProgress([0, 0, 0]); setRunning(true); }} disabled={running}>
                <Play size={14} /> Run three calls
              </LabButton>
              <LabButton onClick={() => { setProgress([0, 0, 0]); setRunning(false); }}>
                <RotateCcw size={14} /> Reset
              </LabButton>
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
}

function useMemoTasks() {
  const [tasks] = useState(["read src/app.ts", "read src/server.ts", "search createServer"]);
  return tasks;
}
