import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { conceptBySlug, concepts, stages, stageColor } from "../lib/data";
import type { Concept } from "../types";

interface Node {
  slug: string;
  name: string;
  stage: string;
  tier: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Edge {
  a: string;
  b: string;
}

/* ------------------------------------------------------------------ */
/* Force-free clustered layout                                         */
/* ------------------------------------------------------------------ */

function buildGraph(): { nodes: Node[]; edges: Edge[]; stageCenters: Record<string, { x: number; y: number }> } {
  const W = 1040;
  const H = 720;
  const stageCenters: Record<string, { x: number; y: number }> = {};
  const Rx = 335;
  const Ry = 238;
  stages.forEach((s, i) => {
    const angle = (i / stages.length) * Math.PI * 2 - Math.PI / 2;
    stageCenters[s.slug] = { x: W / 2 + Math.cos(angle) * Rx, y: H / 2 + Math.sin(angle) * Ry };
  });

  const byStage: Record<string, Concept[]> = {};
  for (const c of concepts) (byStage[c.stage] ||= []).push(c);

  const nodes: Node[] = [];
  for (const c of concepts) {
    const group = byStage[c.stage];
    const idx = group.indexOf(c);
    const center = stageCenters[c.stage];
    // Golden-angle spiral keeps each stage as a readable, organic cluster.
    const angle = idx * 2.399963229728653 + stages.findIndex((s) => s.slug === c.stage) * 0.5;
    const radius = idx === 0 ? 0 : 11 + Math.sqrt(idx) * 15.5;
    nodes.push({
      slug: c.slug,
      name: c.name,
      stage: c.stage,
      tier: c.tier,
      x: Math.max(30, Math.min(W - 30, center.x + Math.cos(angle) * radius)),
      y: Math.max(30, Math.min(H - 30, center.y + Math.sin(angle) * radius)),
      vx: 0,
      vy: 0
    });
  }

  const seen = new Set<string>();
  const edges: Edge[] = [];
  for (const c of concepts) {
    for (const r of c.related) {
      if (!conceptBySlug.has(r)) continue;
      const key = [c.slug, r].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ a: c.slug, b: r });
    }
  }

  return { nodes, edges, stageCenters };
}

const graph = buildGraph();

export function ForceGraph({
  stageFilter,
  harnessFilter,
  query,
  onSelect,
  showLabels
}: {
  stageFilter: string;
  harnessFilter: string;
  query: string;
  onSelect: (slug: string) => void;
  showLabels: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [positions, setPositions] = useState(() => new Map(graph.nodes.map((n) => [n.slug, { x: n.x, y: n.y }])));
  const [hovered, setHovered] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const moved = useRef(false);

  const nodeBySlug = useMemo(() => new Map(concepts.map((c) => [c.slug, c])), []);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const set = new Set<string>();
    for (const c of concepts) {
      if (stageFilter !== "all" && c.stage !== stageFilter) continue;
      if (harnessFilter !== "all" && !c.harnesses.includes(harnessFilter)) continue;
      if (q && !(`${c.slug} ${c.name} ${c.summary}`.toLowerCase().includes(q))) continue;
      set.add(c.slug);
    }
    return set;
  }, [stageFilter, harnessFilter, query]);

  const connected = useMemo(() => {
    if (!hovered) return new Set<string>();
    const s = new Set<string>([hovered]);
    for (const e of graph.edges) {
      if (e.a === hovered) s.add(e.b);
      if (e.b === hovered) s.add(e.a);
    }
    return s;
  }, [hovered]);

  const bounds = useMemo(() => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    positions.forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });
    const pad = 70;
    return { minX: minX - pad, minY: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
  }, [positions]);

  const toWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    moved.current = true;
    const p = toWorld(e.clientX, e.clientY);
    setPositions((prev) => {
      const next = new Map(prev);
      next.set(dragging, p);
      return next;
    });
  };

  const hoveredConcept = hovered ? nodeBySlug.get(hovered) : null;
  const hoverPos = hovered ? positions.get(hovered) : null;

  return (
    <div className="graph-canvas-wrap">
      <svg
        ref={svgRef}
        viewBox={`${bounds.minX} ${bounds.minY} ${bounds.w} ${bounds.h}`}
        className="graph-canvas"
        role="img"
        aria-label="Interactive network of all concepts"
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          setDragging(null);
          setTimeout(() => (moved.current = false), 30);
        }}
        onPointerLeave={() => { setDragging(null); setHovered(null); }}
      >
        <g className="graph-edges">
          {graph.edges.map((e, i) => {
            const pa = positions.get(e.a);
            const pb = positions.get(e.b);
            if (!pa || !pb) return null;
            const active = hovered && (e.a === hovered || e.b === hovered);
            const dim =
              (stageFilter !== "all" && !visible.has(e.a)) ||
              (harnessFilter !== "all" && !visible.has(e.a)) ||
              (query && !visible.has(e.a));
            return (
              <line
                key={i}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                className={active ? "graph-edge active" : "graph-edge"}
                opacity={dim ? 0.03 : active ? 0.55 : 0.16}
                strokeWidth={active ? 1.6 : 0.7}
              />
            );
          })}
        </g>

        <g className="graph-clusters">
          {stages.map((s) => {
            const c = graph.stageCenters[s.slug];
            const dx = c.x - 520;
            const dy = c.y - 360;
            const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
            const half = Math.max(40, s.title.length * 3.6 + 9);
            const minX = bounds.minX + half + 12;
            const maxX = bounds.minX + bounds.w - half - 12;
            const minY = bounds.minY + 20;
            const maxY = bounds.minY + bounds.h - 12;
            const lx = Math.max(minX, Math.min(maxX, c.x + (dx / len) * 148));
            const ly = Math.max(minY, Math.min(maxY, c.y + (dy / len) * 148));
            const labelOpacity = stageFilter === "all" || stageFilter === s.slug ? 1 : 0.18;
            return (
              <g key={s.slug} opacity={labelOpacity}>
                <rect
                  x={lx - half - 6}
                  y={ly - 13}
                  width={(half + 6) * 2}
                  height={19}
                  rx={5}
                  fill="var(--surface)"
                  opacity="0.86"
                />
                <text x={lx} y={ly} textAnchor="middle" className="graph-cluster-label">
                  {s.title}
                </text>
              </g>
            );
          })}
        </g>

        <g className="graph-nodes">
          {graph.nodes.map((n) => {
            const p = positions.get(n.slug);
            if (!p) return null;
            const concept = nodeBySlug.get(n.slug);
            if (!concept) return null;
            const dim = !visible.has(n.slug) || (hovered && !connected.has(n.slug));
            const r = n.tier === "must-have" ? 6 : 4;
            const showLabel = (showLabels && n.tier === "must-have") || hovered === n.slug;
            return (
              <g
                key={n.slug}
                className={`graph-node ${hovered === n.slug ? "hovered" : ""}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragging(n.slug);
                  moved.current = false;
                }}
                onPointerEnter={() => setHovered(n.slug)}
                onPointerLeave={() => !dragging && setHovered(null)}
                onClick={() => {
                  if (!moved.current) onSelect(n.slug);
                }}
                style={{ cursor: dragging === n.slug ? "grabbing" : "pointer" }}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hovered === n.slug ? r + 3 : r}
                  fill={stageColor(n.stage)}
                  opacity={dim ? 0.12 : 1}
                  stroke="var(--surface)"
                  strokeWidth={1.4}
                />
                {n.tier === "must-have" && !dim && <circle cx={p.x} cy={p.y} r={r + 4} fill="none" stroke={stageColor(n.stage)} opacity={0.2} />}
                {showLabel && hovered !== n.slug && (
                  <text x={p.x + 10} y={p.y + 4} className="graph-node-label" opacity={dim ? 0.2 : 1}>
                    {n.name.replace(/-/g, " ")}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {hoveredConcept && hoverPos && (
          <g className="graph-tooltip" transform={`translate(${hoverPos.x + 14}, ${hoverPos.y - 20})`} pointerEvents="none">
            <rect width="344" height="96" rx="8" className="graph-tooltip-bg" />
            <text x="13" y="24" className="graph-tooltip-title">
              {hoveredConcept.name.replace(/-/g, " ")}
            </text>
            <foreignObject x="13" y="34" width="318" height="52">
              <div className="graph-tooltip-body">{hoveredConcept.copy.oneLiner}</div>
            </foreignObject>
          </g>
        )}
      </svg>
    </div>
  );
}
