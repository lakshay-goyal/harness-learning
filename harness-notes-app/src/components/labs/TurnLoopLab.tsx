import React, { useEffect, useState } from "react";
import { Check, Pause, Play, RotateCcw, SkipForward, TriangleAlert } from "lucide-react";
import { LabButton, LabConsole, LabShell } from "./LabShell";

const STEPS = [
  { key: "ask", label: "You ask", detail: "Request + rules + tools packed together" },
  { key: "model", label: "Model proposes", detail: "Text, then a request to use a tool" },
  { key: "tools", label: "Harness acts", detail: "Permission check, run, capture result" },
  { key: "check", label: "Check again", detail: "Any pending work? Go around, or stop" }
];

export function TurnLoopLab() {
  const [phase, setPhase] = useState(0);
  const [running, setRunning] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [turns, setTurns] = useState(1);
  const [fault, setFault] = useState<"none" | "truncate" | "repeat">("none");
  const [log, setLog] = useState<{ text: string; tone?: string }[]>([
    { text: "Ready. Press play to run the loop." }
  ]);

  const add = (text: string, tone?: string) => setLog((l) => [...l.slice(-7), { text, tone }]);

  const reset = () => {
    setPhase(0);
    setRunning(false);
    setStopped(false);
    setTurns(1);
    setLog([{ text: "Reset. Ready to run.", tone: "muted" }]);
  };

  useEffect(() => {
    if (!running || stopped) return;
    const id = setTimeout(() => {
      if (phase === 0) {
        add("Prompt sent: system rules + tool list + your request.");
        setPhase(1);
      } else if (phase === 1) {
        if (fault === "truncate") {
          add("The reply hit its length limit halfway through a tool call.", "warn");
          add("Guard: never run a half-written tool call. Loop stops safely.", "danger");
          setStopped(true);
          setRunning(false);
        } else {
          add("Model asks: read src/app.ts. One tool call, fully formed.");
          setPhase(2);
        }
      } else if (phase === 2) {
        add("Tool ran. File contents appended as a new message.");
        setPhase(3);
      } else {
        if (fault === "repeat" && turns >= 2) {
          add("The same tool call appears for the third time.", "warn");
          add("Doom-loop guard: stop and ask the user instead of spinning.", "danger");
          setStopped(true);
          setRunning(false);
        } else {
          if (fault === "repeat" && turns === 1) add("That call looks familiar. Turn 2 will test the guard.", "warn");
          setTurns((t) => t + 1);
          add("Nothing pending? There is more to do, so around again.");
          setPhase(0);
        }
      }
    }, 1150);
    return () => clearTimeout(id);
  }, [running, phase, stopped, fault, turns]);

  return (
    <LabShell
      stage="loop"
      title="Run the turn loop yourself"
      intro="Press play and watch one small step at a time. Then inject a fault and see why the harness, not the model, has the final say about stopping."
      badge="Live simulation"
      note="A turn is one trip around this loop. A session is many turns. The model never decides when the loop ends — the harness checks the evidence."
    >
      <div className="loop-lab">
        <div className="loop-track">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.key}>
              <div
                className={`loop-step ${phase === i && !stopped ? "active" : ""} ${
                  (phase > i || stopped) && !(stopped && phase === i) ? "done" : ""
                }`}
              >
                <span className="loop-step-num">{i + 1}</span>
                <strong>{s.label}</strong>
                <small>{s.detail}</small>
                {stopped && phase === i && <TriangleAlert size={15} className="loop-warn" />}
              </div>
              {i < STEPS.length - 1 && <span className="loop-connector" />}
            </React.Fragment>
          ))}
        </div>

        <div className="loop-meta">
          <div className="loop-counter">
            <span>Turn</span>
            <strong>{turns}</strong>
          </div>
          <div className="lab-controls">
            <LabButton tone="primary" onClick={() => setRunning((r) => !r)} disabled={stopped}>
              {running ? <Pause size={14} /> : <Play size={14} />} {running ? "Pause" : "Play"}
            </LabButton>
            <LabButton onClick={() => setPhase((p) => (p + 1) % 4)} disabled={running || stopped}>
              <SkipForward size={14} /> Step
            </LabButton>
            <LabButton onClick={reset}>
              <RotateCcw size={14} /> Reset
            </LabButton>
          </div>
        </div>

        <div className="loop-lab-bottom">
          <div className="fault-panel">
            <span className="fault-title">Inject a problem</span>
            <LabButton active={fault === "truncate"} onClick={() => { setFault(fault === "truncate" ? "none" : "truncate"); reset(); }}>
              Truncated reply
            </LabButton>
            <LabButton active={fault === "repeat"} onClick={() => { setFault(fault === "repeat" ? "none" : "repeat"); reset(); }}>
              Identical call loop
            </LabButton>
          </div>
          <LabConsole lines={log} />
        </div>
      </div>
    </LabShell>
  );
}
