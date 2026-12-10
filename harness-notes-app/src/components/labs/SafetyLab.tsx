import React, { useEffect, useState } from "react";
import { KeyRound, Lock, ShieldAlert, ShieldCheck, TerminalSquare } from "lucide-react";
import { LabButton, LabShell, Segmented, Toggle } from "./LabShell";

type Policy = "read" | "workspace" | "full";
type Decision = "allow" | "ask" | "deny";

const COMMANDS = [
  {
    id: "test",
    label: "npm test",
    command: "npm test -- --run",
    why: "Ordinary project command. Rules can recognise it as safe."
  },
  {
    id: "rm",
    label: "rm -rf build",
    command: "rm -rf build && npm run build",
    why: "Destructive but inside the workspace. Whether it needs approval depends on the policy."
  },
  {
    id: "env",
    label: "cat .env",
    command: "cat .env",
    why: "Likely to contain secrets. Many harnesses always ask before reading these files."
  },
  {
    id: "curl",
    label: "curl | sh",
    command: "curl https://example.com/install.sh | sh",
    why: "Fetches code from the network and executes it. The command text cannot reveal what will run."
  }
];

function decide(command: string, policy: Policy, sandbox: boolean): { decision: Decision; reason: string; sandboxNote?: string } {
  if (command.includes(".env"))
    return { decision: "ask", reason: "Secret files are outside the automatic-allow set. A human must confirm." };
  if (command.startsWith("rm")) {
    if (policy === "read") return { decision: "deny", reason: "Read-only policy forbids anything that changes the workspace." };
    if (policy === "workspace")
      return { decision: "ask", reason: "It deletes files. Workspace policy allows it only after approval." };
    return { decision: "allow", reason: "Full-access policy allows destructive commands." };
  }
  if (command.startsWith("curl")) {
    if (policy === "read") return { decision: "deny", reason: "Read-only policy blocks network installs and execution." };
    if (policy === "workspace")
      return {
        decision: "ask",
        reason: "The command reaches the network and pipes code into a shell.",
        sandboxNote: sandbox ? "Even if approved, the sandbox blocks writes outside the workspace." : undefined
      };
    return { decision: "allow", reason: "Full access allows it. This is exactly why full access is risky." };
  }
  return {
    decision: "allow",
    reason: "Matches a known-safe command pattern and stays inside the workspace.",
    sandboxNote: sandbox ? "The sandbox still enforces the workspace boundary and network rules." : undefined
  };
}

export function SafetyLab() {
  const [cmd, setCmd] = useState(COMMANDS[2]);
  const [policy, setPolicy] = useState<Policy>("workspace");
  const [sandbox, setSandbox] = useState(true);
  const [stage, setStage] = useState(0);
  const [ran, setRan] = useState(false);

  const result = decide(cmd.command, policy, sandbox);

  useEffect(() => {
    if (!ran) return;
    if (stage >= 3) return;
    const id = setTimeout(() => setStage((s) => s + 1), 520);
    return () => clearTimeout(id);
  }, [ran, stage]);

  const run = () => {
    setStage(0);
    setRan(true);
  };

  const reset = () => {
    setRan(false);
    setStage(0);
  };

  const approvalStage: Decision = result.decision;
  const steps = [
    {
      title: "Rule check",
      detail:
        approvalStage === "deny"
          ? "Denied before anything runs."
          : approvalStage === "ask"
          ? "No automatic match. Approval required."
          : "Allowed automatically by the ruleset.",
      icon: <ShieldAlert size={16} />,
      state: approvalStage === "deny" ? "deny" : approvalStage === "ask" ? "ask" : "ok"
    },
    {
      title: "Human approval",
      detail:
        approvalStage === "ask"
          ? "The harness pauses and shows you the exact command."
          : approvalStage === "deny"
          ? "Never reaches this step."
          : "Skipped: the rule already allowed it.",
      icon: <KeyRound size={16} />,
      state: approvalStage === "ask" ? "ask" : approvalStage === "deny" ? "skip" : "ok"
    },
    {
      title: "Sandbox",
      detail: sandbox
        ? result.sandboxNote || "Filesystem and network limits are enforced by the operating system, not by the prompt."
        : "No sandbox: the command inherits your full user account.",
      icon: <Lock size={16} />,
      state: approvalStage === "deny" ? "skip" : sandbox ? "ok" : "warn"
    },
    {
      title: "Execute",
      detail:
        approvalStage === "deny"
          ? "Blocked."
          : approvalStage === "ask" && stage < 2
          ? "Waiting for a decision."
          : "The process starts with the rights that survived the checks.",
      icon: <TerminalSquare size={16} />,
      state: approvalStage === "deny" ? "deny" : approvalStage === "ask" && stage < 2 ? "wait" : "ok"
    }
  ];

  const statusFor = (i: number) => {
    if (!ran) return "idle";
    if (i > stage) return "waiting";
    return steps[i].state;
  };

  return (
    <LabShell
      stage="safety"
      title="Follow one command through the guardrails"
      intro="Choose a command, a policy and a sandbox, then run it. The harness checks rules first, asks you if needed, and finally lets the operating system enforce the boundary."
      badge="Policy simulator"
      note="The important distinction: rules and approvals read the command text. A sandbox sees every file and network access the program actually makes, including code hidden inside a script."
    >
      <div className="safety-lab">
        <div className="safety-top">
          <div className="command-picker">
            <span className="lab-sub-label">Pick a command</span>
            <div className="command-grid">
              {COMMANDS.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`command-chip ${cmd.id === c.id ? "active" : ""}`}
                  onClick={() => { setCmd(c); reset(); }}
                >
                  <TerminalSquare size={14} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="policy-picker">
            <span className="lab-sub-label">Permission policy</span>
            <Segmented
              value={policy}
              onChange={(v) => { setPolicy(v); reset(); }}
              options={[
                { value: "read", label: "Read-only" },
                { value: "workspace", label: "Workspace" },
                { value: "full", label: "Full access" }
              ]}
            />
            <Toggle checked={sandbox} onChange={(v) => { setSandbox(v); reset(); }} label="OS sandbox enforced" />
          </div>
        </div>

        <div className="command-display">
          <span className="prompt-dollar">$</span>
          <code>{cmd.command}</code>
          <span className={`decision-badge ${result.decision}`}>
            {result.decision === "allow" ? "auto-allow" : result.decision === "ask" ? "needs approval" : "denied"}
          </span>
        </div>
        <p className="command-why">{cmd.why}</p>

        <div className="safety-pipeline">
          {steps.map((s, i) => (
            <React.Fragment key={s.title}>
              <div className={`safety-step ${statusFor(i)}`}>
                <span className="safety-step-icon">{s.icon}</span>
                <strong>{s.title}</strong>
                <small>{s.detail}</small>
                <span className="safety-step-status">
                  {statusFor(i) === "ok" && <ShieldCheck size={13} />}
                  {statusFor(i) === "deny" && <ShieldAlert size={13} />}
                  {statusFor(i)}
                </span>
              </div>
              {i < 3 && <span className="safety-connector" />}
            </React.Fragment>
          ))}
        </div>

        <div className="safety-foot">
          <div className="lab-controls">
            <LabButton tone="primary" onClick={run} disabled={ran}>
              <ShieldCheck size={14} /> Run the checks
            </LabButton>
            <LabButton onClick={reset}>Reset</LabButton>
          </div>
          <p className="safety-verdict">
            <strong>Outcome:</strong> {result.reason}
            {result.sandboxNote && sandbox ? " Sandbox note: " + result.sandboxNote : ""}
          </p>
        </div>
      </div>
    </LabShell>
  );
}
