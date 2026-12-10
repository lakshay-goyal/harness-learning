import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import type { Concept, Failure, Stage, Tradeoff } from "../types";
import { HARNESS_META, HARNESS_ORDER, stageBySlug, stageColor, titleCase } from "../lib/data";
import type { HarnessId } from "../types";

export const hexToRgba = (hex: string, alpha: number) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

export function HarnessBadge({ id, linked = false, size = "sm" }: { id: string; linked?: boolean; size?: "sm" | "md" }) {
  const meta = HARNESS_META[id as HarnessId];
  if (!meta) return null;
  const content = (
    <>
      <span className="h-dot" style={{ background: meta.color }} />
      {meta.name}
    </>
  );
  return linked ? (
    <Link to={`/harness/${id}`} className={`harness-badge ${size}`}>
      {content}
    </Link>
  ) : (
    <span className={`harness-badge ${size}`}>{content}</span>
  );
}

export function HarnessDots({ ids }: { ids: string[] }) {
  return (
    <span className="harness-dots" aria-label={`Implemented in ${ids.join(", ")}`}>
      {HARNESS_ORDER.map((h) => (
        <span
          key={h}
          className={`h-dot ${ids.includes(h) ? "" : "absent"}`}
          style={{ background: ids.includes(h) ? HARNESS_META[h].color : undefined }}
          title={`${HARNESS_META[h].name}: ${ids.includes(h) ? "implements this" : "no implementation in this study"}`}
        />
      ))}
    </span>
  );
}

export function TierBadge({ tier }: { tier: string }) {
  return <span className={`tier-badge ${tier === "must-have" ? "must" : "variant"}`}>{tier === "must-have" ? "Must-have" : "Variant"}</span>;
}

export function StagePill({ slug, linked = true }: { slug: string; linked?: boolean }) {
  const stage = stageBySlug.get(slug);
  if (!stage) return null;
  const content = (
    <>
      <span className="pill-dot" style={{ background: stageColor(slug) }} />
      {stage.title}
    </>
  );
  return linked ? (
    <Link to={`/stage/${slug}`} className="stage-pill">
      {content}
    </Link>
  ) : (
    <span className="stage-pill">{content}</span>
  );
}

export function SectionHead({
  kicker,
  title,
  action,
  actionLabel
}: {
  kicker?: string;
  title: string;
  action?: string;
  actionLabel?: string;
}) {
  return (
    <div className="section-head">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <h2>{title}</h2>
      </div>
      {action && actionLabel && (
        <Link to={action} className="text-link">
          {actionLabel} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export function ConceptCard({ concept, compact = false }: { concept: Concept; compact?: boolean }) {
  return (
    <Link
      to={`/concept/${concept.slug}`}
      className={`concept-card ${compact ? "compact" : ""}`}
      style={{ ["--stage" as string]: stageColor(concept.stage) }}
    >
      <div className="concept-card-top">
        <span className="concept-card-stage">{stageBySlug.get(concept.stage)?.title}</span>
        <span className="concept-card-arrow">
          <ArrowUpRight size={15} />
        </span>
      </div>
      <h3>{titleCase(concept.name)}</h3>
      <p>{concept.copy.oneLiner}</p>
      <div className="concept-card-foot">
        <TierBadge tier={concept.tier} />
        <HarnessDots ids={concept.harnesses} />
      </div>
    </Link>
  );
}

export function FailureCard({ failure, showStage = true }: { failure: Failure; showStage?: boolean }) {
  return (
    <Link to={`/failure/${failure.slug}`} className="failure-card">
      <div className="failure-card-head">
        <span className="failure-icon">
          <AlertTriangle size={16} />
        </span>
        <span className="failure-name">{titleCase(failure.name)}</span>
        {showStage && failure.stage && (
          <span className="failure-stage" style={{ ["--stage" as string]: stageColor(failure.stage) }}>
            {stageBySlug.get(failure.stage)?.title || failure.stage}
          </span>
        )}
      </div>
      {failure.symptom && <p className="failure-symptom">{failure.symptom}</p>}
      {failure.rootCause && <p className="failure-cause">Root cause: {failure.rootCause}</p>}
      <div className="failure-foot">
        <HarnessDots ids={failure.harnesses} />
        <span className="failure-concepts">{failure.concepts.length} related concept{failure.concepts.length === 1 ? "" : "s"}</span>
      </div>
    </Link>
  );
}

export function TradeoffCard({ tradeoff }: { tradeoff: Tradeoff }) {
  return (
    <Link to={`/tradeoff/${tradeoff.slug}`} className="tradeoff-card">
      <div className="tradeoff-axis">Axis</div>
      <h3>{titleCase(tradeoff.name)}</h3>
      <p>{tradeoff.summary || "A design choice with no universal winner — each harness picks a different point on the axis."}</p>
      <div className="tradeoff-foot">
        <span>{tradeoff.concepts.length} concepts</span>
        <HarnessDots ids={tradeoff.harnesses} />
      </div>
    </Link>
  );
}

export function BarRow({
  label,
  value,
  max,
  color,
  suffix
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  suffix?: string;
}) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <span className="bar-track">
        <span className="bar-fill" style={{ width: `${pct}%`, background: color }} />
      </span>
      <span className="bar-value">
        {value}
        {suffix || ""}
      </span>
    </div>
  );
}

export function AdoptionBars({ stage }: { stage: Stage }) {
  const max = Math.max(...Object.values(stage.harnessCounts), 1);
  return (
    <div className="adoption-bars">
      {HARNESS_ORDER.map((h) => (
        <BarRow
          key={h}
          label={HARNESS_META[h].full}
          value={stage.harnessCounts[h]}
          max={max}
          color={HARNESS_META[h].color}
          suffix={`/${stage.conceptCount}`}
        />
      ))}
    </div>
  );
}

export function CoverageHeatmap({ stages, compact = false }: { stages: Stage[]; compact?: boolean }) {
  return (
    <div className={`heatmap-wrap ${compact ? "compact" : ""}`}>
      <table className="heatmap">
        <thead>
          <tr>
            <th className="heat-corner">Harness</th>
            {stages.map((s) => (
              <th key={s.slug}>
                <Link to={`/stage/${s.slug}`}>
                  <span className="heat-stage-num">{String(s.index).padStart(2, "0")}</span>
                  <span className="heat-stage-title">{s.title}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HARNESS_ORDER.map((h) => (
            <tr key={h}>
              <th className="heat-row-label">
                <span className="h-dot" style={{ background: HARNESS_META[h].color }} />
                {HARNESS_META[h].full}
              </th>
              {stages.map((s) => {
                const count = s.harnessCounts[h];
                const alpha = 0.1 + 0.85 * (count / Math.max(1, s.conceptCount));
                return (
                  <td key={s.slug}>
                    <Link
                      to={`/stage/${s.slug}`}
                      className="heat-cell"
                      style={{ background: hexToRgba(HARNESS_META[h].color, alpha) }}
                      title={`${HARNESS_META[h].full} implements ${count} of ${s.conceptCount} ${s.title} concepts`}
                    >
                      {count}
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="heatmap-caption">
        <span>Each cell counts concepts in that stage with a studied implementation in that harness.</span>
        <span className="heat-legend">
          Low
          <span className="heat-ramp" />
          High
        </span>
      </div>
    </div>
  );
}

export function Donut({
  segments,
  centerLabel,
  centerSub
}: {
  segments: { value: number; color: string; label: string }[];
  centerLabel: string;
  centerSub: string;
}) {
  const total = segments.reduce((a, b) => a + b.value, 0) || 1;
  const r = 54;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" className="donut" role="img" aria-label="Concept tier breakdown">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--line)" strokeWidth="16" />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <circle
              key={i}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${Math.max(0, len - 2)} ${c - len + 2}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform="rotate(-90 80 80)"
            />
          );
          offset += len;
          return el;
        })}
        <text x="80" y="76" textAnchor="middle" className="donut-center">
          {centerLabel}
        </text>
        <text x="80" y="94" textAnchor="middle" className="donut-sub">
          {centerSub}
        </text>
      </svg>
      <div className="donut-legend">
        {segments.map((s) => (
          <div key={s.label} className="donut-legend-row">
            <span className="donut-swatch" style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatusIcon({ ok }: { ok: boolean }) {
  return ok ? <Check size={14} className="ok" /> : <Minus size={14} className="no" />;
}
