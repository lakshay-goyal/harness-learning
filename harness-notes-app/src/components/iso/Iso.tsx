import React, { useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Isometric maths                                                     */
/* ------------------------------------------------------------------ */

const COS30 = Math.cos(Math.PI / 6);

export function project(x: number, y: number, z = 0, unit = 72) {
  return {
    x: (x - y) * COS30 * unit,
    y: (x + y) * 0.5 * unit - z * unit
  };
}

export function shade(hex: string, amount: number) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  if (amount >= 0) {
    r = Math.round(r + (255 - r) * amount);
    g = Math.round(g + (255 - g) * amount);
    b = Math.round(b + (255 - b) * amount);
  } else {
    const a = 1 + amount;
    r = Math.round(r * a);
    g = Math.round(g * a);
    b = Math.round(b * a);
  }
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function readableOn(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 150 ? "#1b1c1e" : "#ffffff";
}

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface SceneNode {
  id: string;
  label: string;
  sub?: string;
  value?: string;
  x: number;
  y: number;
  z?: number;
  w?: number;
  d?: number;
  h?: number;
  color?: string;
  href?: string;
  kind?: "concept" | "failure" | "harness" | "stage";
}

export interface SceneEdge {
  from: string;
  to: string;
  dashed?: boolean;
  faint?: boolean;
  label?: string;
}

export interface IsoSceneProps {
  nodes: SceneNode[];
  edges?: SceneEdge[];
  base?: { x: number; y: number; w: number; d: number; color?: string } | null;
  height?: number;
  caption?: boolean;
  unit?: number;
  onSelect?: (href: string) => void;
  ariaLabel?: string;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

export function blockCorners(n: SceneNode) {
  const z = n.z ?? 0;
  const w = n.w ?? 1.4;
  const d = n.d ?? 1.4;
  const h = n.h ?? 1;
  const top = [
    project(n.x, n.y, z + h),
    project(n.x + w, n.y, z + h),
    project(n.x + w, n.y + d, z + h),
    project(n.x, n.y + d, z + h)
  ];
  const left = [
    project(n.x, n.y + d, z + h),
    project(n.x + w, n.y + d, z + h),
    project(n.x + w, n.y + d, z),
    project(n.x, n.y + d, z)
  ];
  const right = [
    project(n.x + w, n.y, z + h),
    project(n.x + w, n.y + d, z + h),
    project(n.x + w, n.y + d, z),
    project(n.x + w, n.y, z)
  ];
  return { top, left, right, center: project(n.x + w / 2, n.y + d / 2, z + h) };
}

const points = (arr: { x: number; y: number }[]) => arr.map((p) => `${p.x},${p.y}`).join(" ");

function wrap(text: string, max = 12): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (!line) line = word;
    else if ((line + " " + word).length <= max) line += " " + word;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

/* ------------------------------------------------------------------ */
/* Block                                                               */
/* ------------------------------------------------------------------ */

function IsoBlock({
  node,
  hovered,
  dim,
  onHover,
  onSelect
}: {
  node: SceneNode;
  hovered: boolean;
  dim: boolean;
  onHover: (id: string | null) => void;
  onSelect?: (href: string) => void;
}) {
  const color = node.color || "#2f6fed";
  const g = blockCorners(node);
  const lines = wrap(node.label);
  const fill = readableOn(shade(color, 0.16));
  const interactive = Boolean(node.href);

  return (
    <g
      className={`iso-block ${hovered ? "is-hovered" : ""} ${dim ? "is-dim" : ""} ${interactive ? "is-clickable" : ""}`}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
      onClick={() => node.href && onSelect?.(node.href)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && node.href) onSelect?.(node.href);
      }}
      tabIndex={interactive ? 0 : -1}
      role={interactive ? "button" : "img"}
      aria-label={node.label}
      style={{ transformOrigin: `${g.center.x}px ${g.center.y}px` }}
    >
      <polygon points={points(g.left)} fill={shade(color, -0.26)} stroke={shade(color, -0.34)} strokeWidth="0.8" />
      <polygon points={points(g.right)} fill={shade(color, -0.44)} stroke={shade(color, -0.5)} strokeWidth="0.8" />
      <polygon
        points={points(g.top)}
        fill={shade(color, 0.12)}
        stroke={shade(color, 0.05)}
        strokeWidth="0.9"
      />
      <polygon points={points(g.top)} fill="url(#isoShine)" opacity="0.35" pointerEvents="none" />
      {lines.map((line, i) => (
        <text
          key={i}
          x={g.center.x}
          y={g.center.y + 5 + (i - (lines.length - 1) / 2) * 16}
          textAnchor="middle"
          fontSize={lines.length > 2 ? 15 : 18}
          fontWeight="700"
          fill={fill}
          stroke={fill === "#ffffff" ? "rgba(0,0,0,0.32)" : "rgba(255,255,255,0.4)"}
          strokeWidth="2.8"
          paintOrder="stroke"
          pointerEvents="none"
          style={{ letterSpacing: "-0.2px" }}
        >
          {line}
        </text>
      ))}
      {hovered && interactive && (
        <circle cx={g.center.x} cy={g.center.y} r={4} fill={fill} opacity={0.7} pointerEvents="none">
          <animate attributeName="r" values="3;6;3" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Grid on the base platform                                           */
/* ------------------------------------------------------------------ */

function IsoGrid({ base, color }: { base: NonNullable<IsoSceneProps["base"]>; color: string }) {
  const cells = Math.max(3, Math.round(base.w));
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= cells; i++) {
    const x = base.x + (base.w * i) / cells;
    const a = project(x, base.y, 0.01);
    const b = project(x, base.y + base.d, 0.01);
    lines.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
    const y = base.y + (base.d * i) / cells;
    const c = project(base.x, y, 0.01);
    const d = project(base.x + base.w, y, 0.01);
    lines.push(<line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />);
  }
  return (
    <g className="iso-grid" stroke={shade(color, -0.35)} strokeWidth="0.7" opacity="0.35">
      {lines}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export function IsoScene({
  nodes,
  edges = [],
  base = null,
  caption = true,
  unit = 72,
  onSelect,
  ariaLabel
}: IsoSceneProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const active = nodes.find((n) => n.id === hovered) || null;

  const bounds = useMemo(() => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const take = (p: { x: number; y: number }) => {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    };
    for (const n of nodes) {
      const g = blockCorners(n);
      [...g.top, ...g.left, ...g.right].forEach(take);
      take(g.center);
    }
    if (base) {
      const g = blockCorners({ ...base, id: "base", label: "", h: 0.12, z: -0.12 } as SceneNode);
      [...g.top, ...g.left, ...g.right].forEach(take);
    }
    if (!Number.isFinite(minX)) return { minX: 0, maxX: 400, minY: 0, maxY: 300 };
    const padX = 26;
    const padTop = 34;
    const padBottom = 26;
    return {
      minX: minX - padX,
      maxX: maxX + padX,
      minY: minY - padTop,
      maxY: maxY + padBottom
    };
  }, [nodes, base]);

  const vb = `${bounds.minX} ${bounds.minY} ${bounds.maxX - bounds.minX} ${bounds.maxY - bounds.minY}`;

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const ordered = useMemo(
    () => [...nodes].sort((a, b) => (a.x + a.y + (a.z ?? 0)) - (b.x + b.y + (b.z ?? 0))),
    [nodes]
  );

  const connected = useMemo(() => {
    const set = new Set<string>();
    if (!hovered) return set;
    for (const e of edges) {
      if (e.from === hovered) set.add(e.to);
      if (e.to === hovered) set.add(e.from);
    }
    return set;
  }, [edges, hovered]);

  return (
    <figure className={`iso-scene ${caption ? "with-caption" : "no-caption"}`}>
      <div className="iso-canvas">
        <svg viewBox={vb} role="img" aria-label={ariaLabel || "Isometric diagram"}>
          <defs>
            <linearGradient id="isoShine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
            </linearGradient>
            <marker id="isoArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>

          {base && (
            <>
              <IsoBlock
                node={{
                  id: "base",
                  label: "",
                  x: base.x,
                  y: base.y,
                  w: base.w,
                  d: base.d,
                  h: 0.12,
                  z: -0.12,
                  color: base.color || "#cfcbc0"
                }}
                hovered={false}
                dim={false}
                onHover={() => {}}
              />
              <IsoGrid base={base} color={base.color || "#9a958a"} />
            </>
          )}

          <g className="iso-edges">
            {edges.map((e, i) => {
              const a = byId.get(e.from);
              const b = byId.get(e.to);
              if (!a || !b) return null;
              const ca = blockCorners(a).center;
              const cb = blockCorners(b).center;
              const mx = (ca.x + cb.x) / 2;
              const my = (ca.y + cb.y) / 2 - 26;
              const isActive = hovered === e.from || hovered === e.to;
              return (
                <path
                  key={`${e.from}-${e.to}-${i}`}
                  d={`M ${ca.x} ${ca.y} Q ${mx} ${my} ${cb.x} ${cb.y}`}
                  fill="none"
                  className={`iso-edge ${e.dashed ? "dashed" : ""} ${isActive ? "active" : ""}`}
                  strokeWidth={isActive ? 2 : 1.2}
                  opacity={e.faint ? 0.25 : isActive ? 0.9 : 0.45}
                  markerEnd="url(#isoArrow)"
                />
              );
            })}
          </g>

          <g className="iso-blocks">
            {ordered.map((n) => (
              <IsoBlock
                key={n.id}
                node={n}
                hovered={hovered === n.id}
                dim={Boolean(hovered && hovered !== n.id && !connected.has(n.id))}
                onHover={setHovered}
                onSelect={onSelect}
              />
            ))}
          </g>
        </svg>
      </div>

      {caption && (
        <figcaption className="iso-caption">
          <div className="iso-caption-main">
            {active ? (
              <>
                <span className={`iso-dot ${active.kind || "concept"}`} />
                <strong>{active.label}</strong>
                <span className="iso-caption-sub">{active.sub}</span>
                {active.href && <span className="iso-caption-hint">Click to open →</span>}
              </>
            ) : (
              <span className="iso-caption-hint">Hover a block to inspect it. Click to open the concept.</span>
            )}
          </div>
          <div className="iso-legend">
            {nodes.slice(0, 7).map((n) => (
              <button
                key={n.id}
                className={`iso-legend-chip ${hovered === n.id ? "active" : ""}`}
                onMouseEnter={() => setHovered(n.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => n.href && onSelect?.(n.href)}
                type="button"
              >
                <span className="iso-swatch" style={{ background: n.color }} />
                {n.label}
              </button>
            ))}
          </div>
        </figcaption>
      )}
    </figure>
  );
}
