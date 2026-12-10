import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Box, P, pts, shade } from "./scene/iso";
import { PropShape } from "./scene/props";
import type { PropKind, SceneNumber } from "./scene/types";
import { HARNESS_META, HARNESS_ORDER, conceptBySlug, stageColor, titleCase } from "../lib/data";
import { useTheme } from "../lib/theme";
import type { Concept } from "../types";

/* ------------------------------------------------------------------ */
/* Tiny isometric icon of any prop                                     */
/* ------------------------------------------------------------------ */

export function PropIcon({ kind, size = 64, state = "idle", level = 0.6 }: { kind: PropKind; size?: number; state?: any; level?: number }) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  return (
    <svg viewBox="-62 -86 124 124" width={size} height={size} aria-hidden className="prop-icon">
      <Box w={0.9} d={0.9} h={5} color={dark ? "#2e3540" : "#f7f3ea"} stroke={dark ? "#3d4552" : "#d8d0bd"} />
      <g transform="translate(0 -5)">
        <PropShape kind={kind} state={state} level={level} uid={`ic${kind}${size}`} busy={false} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* "The numbers each harness picked" — grouped horizontal bars         */
/* ------------------------------------------------------------------ */

function fmt(v: number) {
  if (Math.abs(v) >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 10_000) return `${+(v / 1000).toFixed(0)}k`;
  if (Math.abs(v) >= 1000) return `${+(v / 1000).toFixed(1)}k`;
  return `${+v.toFixed(2)}`;
}

export function NumbersChart({ numbers }: { numbers: SceneNumber[] }) {
  const [active, setActive] = useState(0);
  if (!numbers?.length) return null;
  const n = numbers[Math.min(active, numbers.length - 1)];
  const entries = HARNESS_ORDER.filter((h) => h in n.values).map((h) => ({ h, v: n.values[h] as number | null }));
  const max = Math.max(1, ...entries.map((e) => (typeof e.v === "number" ? e.v : 0)));
  return (
    <div className="numbers-chart">
      {numbers.length > 1 && (
        <div className="numbers-tabs">
          {numbers.map((x, i) => (
            <button key={i} className={i === active ? "on" : ""} onClick={() => setActive(i)}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div className="numbers-title">
        <strong>{n.label}</strong>
        {n.unit && <span>in {n.unit}</span>}
      </div>
      <div className="numbers-bars">
        {entries.map(({ h, v }) => {
          const meta = HARNESS_META[h];
          const none = v === null;
          const w = none ? 100 : Math.max(3, (v / max) * 100);
          return (
            <div key={h} className="numbers-row">
              <span className="numbers-h">
                <i style={{ background: meta.color }} />
                {meta.full}
              </span>
              <div className="numbers-track">
                <div key={`${active}-${h}`} className={`numbers-fill ${none ? "none" : ""}`} style={{ width: `${w}%`, ["--h" as string]: meta.color }} />
              </div>
              <span className="numbers-v">{none ? "no limit" : `${fmt(v)}${n.unit && n.unit.length <= 3 ? ` ${n.unit}` : ""}`}</span>
            </div>
          );
        })}
      </div>
      {n.note && <p className="numbers-note">{n.note}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Evidence: how much each harness invests in this idea                */
/* ------------------------------------------------------------------ */

export function EvidenceBars({ concept, failureHarness }: { concept: Concept; failureHarness: Record<string, number> }) {
  const rows = HARNESS_ORDER.map((h) => {
    const impl = concept.implementations.find((i) => i.harness === h);
    return {
      h,
      has: concept.harnesses.includes(h),
      files: impl?.files?.length ?? 0,
      fails: failureHarness[h] ?? 0
    };
  });
  const maxF = Math.max(1, ...rows.map((r) => r.files));
  const maxX = Math.max(1, ...rows.map((r) => r.fails));
  return (
    <div className="evidence-bars">
      <div className="evidence-head">
        <span />
        <span>Code touched</span>
        <span>Bugs found</span>
      </div>
      {rows.map((r) => {
        const meta = HARNESS_META[r.h];
        return (
          <div key={r.h} className={`evidence-row ${r.has ? "" : "absent"}`}>
            <span className="evidence-h">
              <i style={{ background: meta.color }} />
              {meta.full}
            </span>
            <div className="evidence-cell">
              {r.has ? (
                <>
                  <div className="evidence-track">
                    <div style={{ width: `${(r.files / maxF) * 100}%`, background: meta.color }} />
                  </div>
                  <b>{r.files}</b>
                </>
              ) : (
                <em>not built</em>
              )}
            </div>
            <div className="evidence-cell">
              <div className="evidence-track">
                <div style={{ width: `${(r.fails / maxX) * 100}%`, background: "var(--danger)" }} />
              </div>
              <b>{r.fails}</b>
            </div>
          </div>
        );
      })}
      <p className="evidence-foot">Code touched = source files cited as evidence. Bugs found = documented failures that hit this idea in that harness.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Radial neighbourhood — what this idea connects to                   */
/* ------------------------------------------------------------------ */

export function RadialMap({ concept }: { concept: Concept }) {
  const [hover, setHover] = useState<string | null>(null);
  const related = concept.related.map((s) => conceptBySlug.get(s)).filter(Boolean) as Concept[];
  const list = related.slice(0, 14);
  const W = 720;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;
  const R = 130;
  const color = stageColor(concept.stage);
  const nodes = list.map((c, i) => {
    const a = (i / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2;
    const rr = R + (i % 2 ? 18 : -6);
    return { c, x: cx + Math.cos(a) * rr * 1.35, y: cy + Math.sin(a) * rr * 0.86, a };
  });
  if (!list.length) return null;
  return (
    <div className="radial-map">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Ideas connected to ${titleCase(concept.name)}`}>
        {nodes.map((n) => {
          const on = hover === n.c.slug;
          return (
            <path
              key={`l${n.c.slug}`}
              d={`M ${cx} ${cy} Q ${(cx + n.x) / 2 + (n.y - cy) * 0.12} ${(cy + n.y) / 2 - (n.x - cx) * 0.12} ${n.x} ${n.y}`}
              stroke={stageColor(n.c.stage)}
              strokeWidth={on ? 2.4 : 1.2}
              opacity={hover && !on ? 0.15 : 0.55}
              fill="none"
            />
          );
        })}
        <circle cx={cx} cy={cy} r={46} fill={color} opacity={0.12} className="radial-pulse" />
        <circle cx={cx} cy={cy} r={34} fill={color} />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
          this idea
        </text>
        {nodes.map((n) => {
          const on = hover === n.c.slug;
          const label = titleCase(n.c.name);
          const w = Math.min(170, label.length * 6.4 + 22);
          const left = n.x < cx - 10;
          return (
            <Link key={n.c.slug} to={`/concept/${n.c.slug}`}>
              <g onMouseEnter={() => setHover(n.c.slug)} onMouseLeave={() => setHover(null)} opacity={hover && !on ? 0.45 : 1} className="radial-node">
                <rect x={left ? n.x - w + 8 : n.x - 8} y={n.y - 12} width={w} height={24} rx={12} fill="var(--surface)" stroke={on ? stageColor(n.c.stage) : "var(--line)"} strokeWidth={on ? 1.8 : 1} />
                <circle cx={left ? n.x - 0 : n.x + 4} cy={n.y} r={4.5} fill={stageColor(n.c.stage)} />
                <text x={left ? n.x - 12 : n.x + 14} y={n.y + 4} textAnchor={left ? "end" : "start"} fontSize={11.5} fontWeight={600} fill="var(--ink)">
                  {label}
                </text>
              </g>
            </Link>
          );
        })}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Isometric technology tower                                          */
/* ------------------------------------------------------------------ */

const LAYER_COLOR: Record<string, string> = {
  Language: "#e8704f",
  Runtime: "#d4a02f",
  UI: "#3d72e6",
  Storage: "#14a3a3",
  Build: "#5d6b80",
  Packaging: "#8a6a4a",
  Sandbox: "#d63f6c",
  Providers: "#7c5cff",
  Protocol: "#2f9e6e",
  Testing: "#4f8a3c",
  Effects: "#9b59d0",
  Other: "#8b93a1"
};

export function layerColor(layer: string) {
  return LAYER_COLOR[layer] || LAYER_COLOR.Other;
}

export function StackTower({
  stack,
  active,
  onPick
}: {
  stack: { layer: string; tech: string }[];
  active: number | null;
  onPick: (i: number | null) => void;
}) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const h = 14;
  const gap = 5;
  const total = stack.length * (h + gap);
  const top = P(0, 0, total + 30);
  return (
    <svg viewBox={`-120 ${top[1] - 10} 360 ${total + 120}`} className="stack-tower" role="img" aria-label="Technology stack, bottom to top">
      <polygon points={pts([P(-1.1, -1.1, 0), P(1.1, -1.1, 0), P(1.1, 1.1, 0), P(-1.1, 1.1, 0)])} fill={dark ? "#1d2129" : "#ece7db"} />
      {stack.map((s, i) => {
        const z = i * (h + gap);
        const on = active === i;
        const c = layerColor(s.layer);
        const [lx, ly] = P(0.8, -0.35, z + h / 2);
        const tx = 112;
        return (
          <g
            key={i}
            className={`tower-slab ${on ? "on" : ""}`}
            onMouseEnter={() => onPick(i)}
            onMouseLeave={() => onPick(null)}
            onClick={() => onPick(on ? null : i)}
            style={{ cursor: "pointer" }}
            opacity={active !== null && !on ? 0.45 : 1}
          >
            <g transform={on ? "translate(10 -4)" : undefined} style={{ transition: "transform .25s" }}>
              <Box z={z} w={1.6} d={1.6} h={h} color={c} />
              <circle cx={lx} cy={ly} r={2} fill={shade(c, -0.3)} />
              <line x1={lx} y1={ly} x2={tx - 4} y2={ly} stroke={shade(c, -0.1)} strokeWidth={1} />
              <text x={tx} y={ly + 3.5} fontSize={10.5} fontWeight={on ? 800 : 650} fill={dark ? "#e6e9ee" : "#22252a"}>
                {s.tech.length > 22 ? s.tech.slice(0, 21) + "…" : s.tech}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

export function Timeline({ items, color }: { items: { date: string; title: string; text: string }[]; color: string }) {
  const [open, setOpen] = useState(items.length - 1);
  const sorted = useMemo(() => [...items].sort((a, b) => a.date.localeCompare(b.date)), [items]);
  if (!sorted.length) return null;
  const cur = sorted[Math.min(open, sorted.length - 1)];
  return (
    <div className="timeline" style={{ ["--h" as string]: color }}>
      <div className="timeline-rail">
        {sorted.map((t, i) => (
          <button key={i} className={`timeline-stop ${i === open ? "on" : ""} ${i < open ? "past" : ""}`} onClick={() => setOpen(i)}>
            <span className="timeline-dot" />
            <span className="timeline-date">{t.date}</span>
            <span className="timeline-title">{t.title}</span>
          </button>
        ))}
      </div>
      <div className="timeline-card" key={open}>
        <span className="timeline-card-date">{cur.date}</span>
        <strong>{cur.title}</strong>
        <p>{cur.text}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage tier split + failure bars for stage pages                     */
/* ------------------------------------------------------------------ */

export function FailureBars({ rows, color }: { rows: { label: string; href: string; value: number }[]; color: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="fail-bars">
      {rows.map((r) => (
        <Link key={r.href} to={r.href} className="fail-bar-row">
          <span className="fail-bar-label">{r.label}</span>
          <span className="fail-bar-track">
            <span style={{ width: `${(r.value / max) * 100}%`, background: color }} />
          </span>
          <b>{r.value}</b>
        </Link>
      ))}
    </div>
  );
}

/** Who-has-what grid: concepts × harnesses */
export function AdoptionMatrix({ concepts }: { concepts: Concept[] }) {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="adopt-matrix">
      <div className="adopt-head">
        <span>Idea</span>
        {HARNESS_ORDER.map((h) => (
          <span key={h} style={{ color: HARNESS_META[h].color }}>
            {HARNESS_META[h].full}
          </span>
        ))}
      </div>
      {concepts.map((c) => (
        <Link
          key={c.slug}
          to={`/concept/${c.slug}`}
          className={`adopt-row ${hover === c.slug ? "on" : ""}`}
          onMouseEnter={() => setHover(c.slug)}
          onMouseLeave={() => setHover(null)}
        >
          <span className="adopt-name">
            {titleCase(c.name)}
            {c.tier === "must-have" && <em>must-have</em>}
          </span>
          {HARNESS_ORDER.map((h) => (
            <span key={h} className="adopt-cell">
              {c.harnesses.includes(h) ? <i style={{ background: HARNESS_META[h].color }} /> : <i className="no" />}
            </span>
          ))}
        </Link>
      ))}
    </div>
  );
}
