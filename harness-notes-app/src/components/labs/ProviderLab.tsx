import React, { useEffect, useMemo, useState } from "react";
import { CircleAlert, CircleCheck, Play, RotateCcw, Wifi } from "lucide-react";
import { LabButton, LabShell, Segmented, Toggle } from "./LabShell";

type Provider = "anthropic" | "openai" | "local";

const PROVIDERS: Record<Provider, { label: string; text: string[]; tool: string; args: string[] }> = {
  anthropic: {
    label: "Claude · Messages",
    text: ["I'll", " check", " the", " config", " first."],
    tool: "read_file",
    args: ['{"pa', 'th":', '"src/', 'config', '.ts"}']
  },
  openai: {
    label: "GPT · Responses",
    text: ["Let", " me", " inspect", " that", " file."],
    tool: "read_file",
    args: ['{"file', '_path":', '"src/', 'config', '.ts",', '"offset":0}']
  },
  local: {
    label: "Local · compatible",
    text: ["Reading", " config", " now."],
    tool: "read",
    args: ['{"path"', ':"src/', 'config', '.ts"}']
  }
};

export function ProviderLab() {
  const [provider, setProvider] = useState<Provider>("anthropic");
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [broken, setBroken] = useState(false);
  const [events, setEvents] = useState<{ type: string; detail: string; tone?: string }[]>([]);

  const p = PROVIDERS[provider];
  const totalChunks = p.text.length + p.args.length + 2; // text, tool start, args, end
  const textDone = Math.min(step, p.text.length);
  const argsDone = Math.max(0, step - p.text.length - 1);
  const finished = step >= totalChunks;

  const text = p.text.slice(0, textDone).join("");
  const args = p.args.slice(0, argsDone).join("");

  useEffect(() => {
    if (!running) return;
    if (step >= totalChunks) {
      setRunning(false);
      if (broken) {
        setEvents((e) => [
          ...e,
          { type: "stream ended", detail: "No terminal event arrived. The harness treats this as a retryable failure.", tone: "danger" }
        ]);
      } else {
        setEvents((e) => [...e, { type: "message.end", detail: "Complete response with usage and stop reason.", tone: "ok" }]);
      }
      return;
    }
    const id = setTimeout(() => {
      const next = step + 1;
      if (step === 0) setEvents([{ type: "message.start", detail: "Provider connection opened." }]);
      else if (step < p.text.length)
        setEvents((e) => [...e, { type: "text.delta", detail: `“${p.text[step]}”` }]);
      else if (step === p.text.length)
        setEvents((e) => [...e, { type: "tool.start", detail: `${p.tool} announced mid-stream.` }]);
      else if (step < totalChunks - 1)
        setEvents((e) => [...e, { type: "tool.args.delta", detail: `fragment ${argsDone + 1}` }]);
      else
        setEvents((e) => [
          ...e,
          { type: "tool.args.end", detail: `Call assembled: ${p.tool}(${p.args.join("")})` }
        ]);
      setStep(next);
    }, 300);
    return () => clearTimeout(id);
  }, [running, step, provider, broken, totalChunks]);

  const reset = () => {
    setStep(0);
    setRunning(false);
    setEvents([]);
  };

  const status = finished ? (broken ? "error" : "done") : running ? "live" : "idle";

  return (
    <LabShell
      stage="model-interface"
      title="Watch one reply become neutral events"
      intro="Different providers speak different dialects. The harness translates each one into the same small set of events, then builds the message from those events. Break the stream and see how the harness reacts."
      badge="Streaming simulator"
      note="The harness only trusts a reply once a terminal event says it is complete. That is why a dropped connection is a retry, not a half-finished answer."
    >
      <div className="provider-lab">
        <div className="lab-row lab-row-wrap">
          <Segmented
            value={provider}
            onChange={(v) => {
              setProvider(v);
              reset();
            }}
            options={[
              { value: "anthropic", label: "Claude" },
              { value: "openai", label: "GPT" },
              { value: "local", label: "Local" }
            ]}
          />
          <div className="lab-controls">
            <LabButton tone="primary" onClick={() => setRunning((r) => !r)} disabled={running}>
              <Play size={14} /> {step === 0 ? "Stream reply" : running ? "Streaming…" : "Run again"}
            </LabButton>
            <LabButton onClick={reset}>
              <RotateCcw size={14} /> Reset
            </LabButton>
          </div>
        </div>

        <div className="provider-grid">
          <div className={`stream-window ${status}`}>
            <div className="stream-head">
              <span className="stream-provider">
                <Wifi size={14} /> {p.label}
              </span>
              <span className={`stream-status ${status}`}>
                {status === "live" && <span className="live-dot" />}
                {status === "done" && <CircleCheck size={13} />}
                {status === "error" && <CircleAlert size={13} />}
                {status}
              </span>
            </div>
            <div className="stream-text">
              {text || <span className="muted">Waiting for the first chunk…</span>}
              {running && <span className="caret" />}
            </div>
            <div className="stream-tool">
              <span className="tool-chip">{p.tool}</span>
              <code>
                {args || "…"}
                {running && args && <span className="caret" />}
              </code>
            </div>
          </div>

          <div className="event-panel">
            <div className="event-panel-head">Normalised events</div>
            <div className="event-list">
              {events.length === 0 && <div className="event-empty">Events will appear here, one by one.</div>}
              {events.map((e, i) => (
                <div key={i} className={`event-row ${e.tone || ""}`}>
                  <span className="event-index">{String(i + 1).padStart(2, "0")}</span>
                  <span className="event-type">{e.type}</span>
                  <span className="event-detail">{e.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="provider-controls">
          <Toggle checked={broken} onChange={(v) => { setBroken(v); reset(); }} label="Drop the final event (broken connection)" />
          <span className="lab-hint">Try it: a stream with no ending must never be accepted as a finished answer.</span>
        </div>
      </div>
    </LabShell>
  );
}
