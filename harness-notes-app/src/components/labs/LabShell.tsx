import React from "react";
import { FlaskConical } from "lucide-react";
import { stageColor } from "../../lib/data";

export function LabShell({
  stage,
  title,
  intro,
  badge,
  children,
  note
}: {
  stage: string;
  title: string;
  intro: string;
  badge?: string;
  children: React.ReactNode;
  note?: string;
}) {
  return (
    <div className="lab" style={{ ["--stage" as string]: stageColor(stage) }}>
      <div className="lab-head">
        <div className="lab-heading">
          <span className="lab-kicker">
            <FlaskConical size={14} /> Interactive lab
          </span>
          <h3>{title}</h3>
          <p>{intro}</p>
        </div>
        {badge && <span className="lab-badge">{badge}</span>}
      </div>
      <div className="lab-body">{children}</div>
      {note && <div className="lab-note">{note}</div>}
    </div>
  );
}

export function LabButton({
  children,
  onClick,
  active,
  tone = "default",
  disabled
}: {
  children: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  tone?: "default" | "primary" | "danger";
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={`lab-btn ${tone} ${active ? "active" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          className={value === o.value ? "active" : ""}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button type="button" className={`toggle-row ${checked ? "on" : ""}`} onClick={() => onChange(!checked)}>
      <span className="toggle-switch">
        <span className="toggle-knob" />
      </span>
      <span>{label}</span>
    </button>
  );
}

export function LabConsole({ lines }: { lines: { text: string; tone?: string }[] }) {
  return (
    <div className="lab-console" role="log" aria-live="polite">
      {lines.map((l, i) => (
        <div key={i} className={`console-line ${l.tone || ""}`}>
          <span className="console-prompt">›</span>
          {l.text}
        </div>
      ))}
    </div>
  );
}
