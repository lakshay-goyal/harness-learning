import React, { useEffect, useState } from "react";
import { Cloud, Code2, Monitor, Plug, Radio, Server, SquareTerminal, Workflow } from "lucide-react";
import { LabButton, LabShell, Toggle } from "./LabShell";

const CLIENTS = [
  { id: "tui", label: "Terminal UI", icon: <SquareTerminal size={16} />, detail: "The classic CLI surface. Attaches over the same event stream as everything else." },
  { id: "desktop", label: "Desktop app", icon: <Monitor size={16} />, detail: "A native shell around the same session protocol." },
  { id: "web", label: "Web app", icon: <Cloud size={16} />, detail: "A remote client. It can reconnect without killing the running agent." },
  { id: "ci", label: "CI runner", icon: <Workflow size={16} />, detail: "Headless: starts a session, waits for the result, exits." },
  { id: "sdk", label: "SDK", icon: <Code2 size={16} />, detail: "Embeds the harness inside another program." }
];

const STREAM = [
  { type: "session.created", detail: "A durable session worker is assigned." },
  { type: "message.delta", detail: "The model streams a fragment of text." },
  { type: "tool.started", detail: "read(src/app.ts) begins." },
  { type: "tool.finished", detail: "Tool returned 412 lines." },
  { type: "reasoning.delta", detail: "A short explanation arrives." },
  { type: "session.idle", detail: "Turn finished. The worker stays alive." },
  { type: "session.resumed", detail: "A second client attaches mid-session." }
];

export function PlatformLab() {
  const [client, setClient] = useState("tui");
  const [connected, setConnected] = useState(false);
  const [plugin, setPlugin] = useState(true);
  const [remote, setRemote] = useState(false);
  const [events, setEvents] = useState<typeof STREAM>([STREAM[0]]);
  const [cursor, setCursor] = useState(1);

  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => {
      const next = STREAM[cursor % STREAM.length];
      setEvents((e) => [...e.slice(-6), next]);
      setCursor((c) => c + 1);
    }, 1300);
    return () => clearInterval(id);
  }, [connected, cursor]);

  const selected = CLIENTS.find((c) => c.id === client)!;

  return (
    <LabShell
      stage="platform"
      title="Attach a client to a living session"
      intro="The agent does not live inside your terminal. A durable session runs on a server; every surface is a client of the same event stream. Pick a client, connect, and watch events flow."
      badge="Client / server"
      note="This split is why you can close the laptop, reopen the web app and find the agent still working. The session outlives the window."
    >
      <div className="platform-lab">
        <div className="client-picker">
          {CLIENTS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`client-chip ${client === c.id ? "active" : ""}`}
              onClick={() => { setClient(c.id); setConnected(true); }}
            >
              {c.icon}
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        <div className="platform-diagram">
          <div className="platform-col">
            <span className="platform-col-label">Clients</span>
            {CLIENTS.map((c) => (
              <div key={c.id} className={`platform-box client ${client === c.id ? "active" : ""}`}>
                {c.icon}
                {c.label}
                {client === c.id && connected && <span className="conn-dot" />}
              </div>
            ))}
          </div>

          <div className="platform-bus">
            <span className="bus-line" />
            <span className="bus-label">{remote ? "relay · remote" : "HTTP + SSE"}</span>
            <span className="bus-line" />
          </div>

          <div className="platform-col">
            <span className="platform-col-label">Server</span>
            <div className="platform-box server">
              <Server size={16} />
              <div>
                <strong>Session worker</strong>
                <small>durable · event-sourced</small>
              </div>
              <span className={`status-led ${connected ? "on" : ""}`} />
            </div>
            <div className="platform-box tools">
              <Plug size={16} />
              <div>
                <strong>Tools &amp; workspace</strong>
                <small>same process · sandboxed</small>
              </div>
            </div>
            {plugin && (
              <div className="platform-box hook">
                <Radio size={16} />
                <div>
                  <strong>Plugin hooks</strong>
                  <small>observing every event</small>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="platform-controls">
          <div className="platform-toggles">
            <Toggle checked={plugin} onChange={setPlugin} label="Plugin audit hook" />
            <Toggle checked={remote} onChange={setRemote} label="Remote host (SSH relay)" />
          </div>
          <div className="lab-controls">
            <LabButton tone="primary" onClick={() => setConnected((c) => !c)}>
              {connected ? "Disconnect" : "Connect client"}
            </LabButton>
            <LabButton onClick={() => { setEvents([STREAM[0]]); setCursor(1); }}>
              Clear events
            </LabButton>
          </div>
        </div>

        <div className="platform-detail">
          <p>
            <strong>{selected.label}:</strong> {selected.detail}
          </p>
          {remote && <p className="remote-note">Remote mode adds a relay hop; the agent still runs where the session lives.</p>}
        </div>

        <div className="platform-events">
          <div className="event-panel-head">
            <Radio size={13} /> Live event stream {connected ? <span className="live-dot" /> : <span className="muted">(offline)</span>}
          </div>
          <div className="event-list">
            {events.map((e, i) => (
              <div key={`${e.type}-${i}`} className="event-row">
                <span className="event-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="event-type">{e.type}</span>
                <span className="event-detail">{e.detail}</span>
              </div>
            ))}
          </div>
          {plugin && (
            <div className="hook-note">
              <Radio size={13} /> audit hook: every tool.started is logged before it runs.
            </div>
          )}
        </div>
      </div>
    </LabShell>
  );
}
