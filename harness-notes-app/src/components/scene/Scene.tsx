import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Scale,
  X
} from "lucide-react";
import type { ActorState, FlowKind, Scene, SceneActor, SceneFlow } from "./types";
import { Box, CELL, P, pts, shade, TW, floor as floorM } from "./iso";
import { PROP_FAMILY, PROP_HEIGHT, PropShape } from "./props";
import { useTheme } from "../../lib/theme";
import { HARNESS_META } from "../../lib/data";

export const FLOW_COLOR: Record<FlowKind, string> = {
  request: "#3d72e6",
  result: "#2f9e6e",
  data: "#14a3a3",
  error: "#d64545",
  control: "#d4a02f"
};

export const FLOW_LABEL: Record<FlowKind, string> = {
  request: "asks",
  result: "answers",
  data: "data",
  error: "error",
  control: "signal"
};

const ZONE_TONE: Record<string, { fill: string; stroke: string; ink: string }> = {
  local: { fill: "#3d72e6", stroke: "#3d72e6", ink: "#2d5bc4" },
  cloud: { fill: "#7c5cff", stroke: "#7c5cff", ink: "#5f43d8" },
  safe: { fill: "#2f9e6e", stroke: "#2f9e6e", ink: "#23805a" },
  danger: { fill: "#d64545", stroke: "#d64545", ink: "#b53333" },
  neutral: { fill: "#8b93a1", stroke: "#8b93a1", ink: "#5d6573" }
};

type HarnessKey = "pi" | "opencode" | "codex";

/* ------------------------------------------------------------------ */
/* Routing                                                             */
/* ------------------------------------------------------------------ */

interface Routed {
  flow: SceneFlow;
  d: string;
  points: [number, number][];
  mid: [number, number];
  end: [number, number];
  endDir: [number, number];
  length: number;
}

function route(flows: SceneFlow[], actors: Map<string, SceneActor>): Routed[] {
  const out: Routed[] = [];
  const pairCount = new Map<string, number>();
  for (const f of flows) {
    const a = actors.get(f.from);
    const b = actors.get(f.to);
    if (!a || !b) continue;
    const [c1, r1] = a.at;
    const [c2, r2] = b.at;
    const key = [f.from, f.to].sort().join("|");
    const n = pairCount.get(key) ?? 0;
    pairCount.set(key, n + 1);
    const reverse = f.from > f.to;
    let cells: [number, number][];
    if (c1 === c2 || r1 === r2) {
      // straight: offset parallel flows sideways
      const off = (n === 0 ? 0.0 : 0.0) + (reverse ? -0.13 : 0.13) * (flows.some((g) => g !== f && [g.from, g.to].sort().join("|") === key) ? 1 : 0);
      const nx = c1 === c2 ? off : 0;
      const ny = r1 === r2 ? off : 0;
      cells = [
        [c1 + nx, r1 + ny],
        [c2 + nx, r2 + ny]
      ];
    } else {
      const corner: [number, number] = reverse ? [c1, r2] : [c2, r1];
      cells = [[c1, r1], corner, [c2, r2]];
    }
    // shorten ends so lines start at pedestal edges
    const shrink = (p: [number, number], q: [number, number], by: number): [number, number] => {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const len = Math.hypot(dx, dy) || 1;
      return [p[0] + (dx / len) * by, p[1] + (dy / len) * by];
    };
    const s = 0.46;
    cells[0] = shrink(cells[0], cells[1], s);
    cells[cells.length - 1] = shrink(cells[cells.length - 1], cells[cells.length - 2], s);
    const z = 3;
    const screen = cells.map(([x, y]) => P(x, y, z));
    let length = 0;
    for (let i = 1; i < screen.length; i++) length += Math.hypot(screen[i][0] - screen[i - 1][0], screen[i][1] - screen[i - 1][1]);
    // midpoint along length
    let acc = 0;
    let mid: [number, number] = screen[0];
    for (let i = 1; i < screen.length; i++) {
      const seg = Math.hypot(screen[i][0] - screen[i - 1][0], screen[i][1] - screen[i - 1][1]);
      if (acc + seg >= length / 2) {
        const t = (length / 2 - acc) / (seg || 1);
        mid = [screen[i - 1][0] + (screen[i][0] - screen[i - 1][0]) * t, screen[i - 1][1] + (screen[i][1] - screen[i - 1][1]) * t];
        break;
      }
      acc += seg;
    }
    const last = screen[screen.length - 1];
    const prev = screen[screen.length - 2];
    const dl = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
    out.push({
      flow: f,
      points: screen,
      d: "M " + screen.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L "),
      mid,
      end: last,
      endDir: [(last[0] - prev[0]) / dl, (last[1] - prev[1]) / dl],
      length
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Player                                                              */
/* ------------------------------------------------------------------ */

export interface ScenePlayerProps {
  scene: Scene;
  accent?: string;
  /** label shown at the top-left of the stage */
  eyebrow?: string;
  /** start playing once the player scrolls into view */
  autoplay?: boolean;
  compact?: boolean;
  /** called when the reader opens a different scenario or step (for syncing captions elsewhere) */
  onStep?: (scenario: number, step: number) => void;
}

const STEP_MS = 4200;

export function ScenePlayer({ scene, accent = "#3d72e6", eyebrow, autoplay = true, compact = false, onStep }: ScenePlayerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { theme } = useTheme();
  const dark = theme === "dark";
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lens, setLens] = useState<HarnessKey | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);

  const scenarios = scene.scenarios?.length ? scene.scenarios : [{ id: "all", title: "Overview", kind: "normal" as const, steps: [{ title: "Overview", text: "" }] }];
  const scenario = scenarios[Math.min(scenarioIdx, scenarios.length - 1)];
  const steps = scenario.steps;
  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const lensKeys = (Object.keys(scene.lens || {}) as HarnessKey[]).filter((k) => HARNESS_META[k]);

  const actorMap = useMemo(() => new Map(scene.actors.map((a) => [a.id, a])), [scene]);
  const flows = scene.flows || [];
  const routed = useMemo(() => route(flows, actorMap), [flows, actorMap]);

  /* ---------- per-step derived state ---------- */
  const usesShow = steps.some((s) => s.show && s.show.length);
  const visible = useMemo(() => {
    if (!usesShow) return new Set(scene.actors.map((a) => a.id));
    const v = new Set<string>();
    for (let i = 0; i <= stepIdx && i < steps.length; i++) for (const id of steps[i].show || []) v.add(id);
    for (const id of step.focus || []) v.add(id);
    for (const id of Object.keys(step.states || {})) v.add(id);
    for (const fid of step.flows || []) {
      const f = flows.find((x) => x.id === fid);
      if (f) {
        v.add(f.from);
        v.add(f.to);
      }
    }
    return v;
  }, [usesShow, stepIdx, steps, step, scene, flows]);

  const levels = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of scene.actors) if (typeof a.level === "number") m.set(a.id, a.level);
    for (let i = 0; i <= stepIdx && i < steps.length; i++) for (const [k, v] of Object.entries(steps[i].levels || {})) m.set(k, v);
    return m;
  }, [scene, steps, stepIdx]);

  const focus = new Set(step.focus || []);
  const activeFlows = new Set(step.flows || []);
  const states = step.states || {};
  const lensData = lens ? scene.lens?.[lens] : null;
  const lensMissing = new Set(lensData?.missing || []);
  const lensHi = new Set(lensData?.highlight || []);

  /* ---------- playback ---------- */
  const go = useCallback(
    (i: number) => {
      setStepIdx(Math.max(0, Math.min(steps.length - 1, i)));
    },
    [steps.length]
  );

  useEffect(() => {
    onStep?.(scenarioIdx, stepIdx);
  }, [scenarioIdx, stepIdx, onStep]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      const t = window.setTimeout(() => setPlaying(false), STEP_MS);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => setStepIdx((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, stepIdx, steps.length]);

  useEffect(() => {
    if (!autoplay || startedRef.current) return;
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const obs = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting && e.intersectionRatio > 0.45) && !startedRef.current) {
          startedRef.current = true;
          setPlaying(true);
          obs.disconnect();
        }
      },
      { threshold: [0.45] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [autoplay]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  const pickScenario = (i: number) => {
    setScenarioIdx(i);
    setStepIdx(0);
    setSelected(null);
    setPlaying(true);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setPlaying(false);
      go(stepIdx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPlaying(false);
      go(stepIdx - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "Escape") {
      setSelected(null);
    }
  };

  const togglePlay = () => {
    if (!playing && stepIdx >= steps.length - 1) setStepIdx(0);
    setPlaying((p) => !p);
  };

  /* ---------- geometry / viewBox ---------- */
  const cells: [number, number][] = [...scene.actors.map((a) => a.at), ...(scene.zones || []).flatMap((z) => [z.from, z.to])];
  const minC = Math.min(...cells.map((c) => c[0]));
  const maxC = Math.max(...cells.map((c) => c[0]));
  const minR = Math.min(...cells.map((c) => c[1]));
  const maxR = Math.max(...cells.map((c) => c[1]));
  const gx0 = minC - 0.75;
  const gx1 = maxC + 0.75;
  const gy0 = minR - 0.75;
  const gy1 = maxR + 0.75;
  const slabH = 16;
  const corners = [P(gx0, gy0, 0), P(gx1, gy0, 0), P(gx1, gy1, 0), P(gx0, gy1, 0)];
  const tops = scene.actors.map((a) => P(a.at[0], a.at[1], (PROP_HEIGHT[a.prop] ?? 50) + 46));
  const xs = [...corners.map((c) => c[0]), ...tops.map((t) => t[0])];
  const ys = [...corners.map((c) => c[1]), ...tops.map((t) => t[1])];
  const pad = 28;
  const vbX = Math.min(...xs) - pad - 30;
  const vbY = Math.min(...ys) - pad;
  const vbW = Math.max(...xs) - Math.min(...xs) + pad * 2 + 60;
  const vbH = Math.max(...ys) + slabH + 40 - vbY;

  /* ---------- mobile camera ----------
     On a narrow screen the whole board shrinks to fit the width, so every object is tiny.
     Instead, frame only the objects shown so far (plus the focused ones) and glide the
     view as the story adds more. Desktop keeps the full board. */
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const camTarget = useMemo(() => {
    const full = [vbX, vbY, vbW, vbH];
    if (!narrow) return full;
    const ids = new Set<string>([...visible, ...(step.focus || [])]);
    const shown = scene.actors.filter((a) => ids.has(a.id));
    if (!shown.length) return full;
    const px: number[] = [];
    const py: number[] = [];
    for (const a of shown) {
      const [c, r] = a.at;
      for (const [dx, dy] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) {
        const [x, y] = P(c + dx, r + dy, 0);
        px.push(x);
        py.push(y + 24); // room for the name tag under the object
      }
      const [tx, ty] = P(c, r, (PROP_HEIGHT[a.prop] ?? 50) + 40);
      px.push(tx);
      py.push(ty);
    }
    if (step.say) {
      const sayActor = actorMap.get(step.say.actor);
      if (sayActor) {
        const [bx, by] = P(sayActor.at[0], sayActor.at[1], (PROP_HEIGHT[sayActor.prop] ?? 50) + 80);
        px.push(bx - 90, bx + 90);
        py.push(by);
      }
    }
    const pad = 18;
    let x0 = Math.min(...px) - pad;
    let x1 = Math.max(...px) + pad;
    let y0 = Math.min(...py) - pad;
    let y1 = Math.max(...py) + pad;
    // never zoom in further than about three cells across
    const minW = TW * 3;
    if (x1 - x0 < minW) {
      const cx = (x0 + x1) / 2;
      x0 = cx - minW / 2;
      x1 = cx + minW / 2;
    }
    // match the stage's shape (about 4:3) so the frame is filled, not letterboxed
    const aspect = 1.25;
    let w = x1 - x0;
    let h = y1 - y0;
    if (w / h > aspect) {
      const nh = w / aspect;
      y0 -= (nh - h) / 2;
      h = nh;
    } else {
      const nw = h * aspect;
      x0 -= (nw - w) / 2;
      w = nw;
    }
    // never show more than the whole board
    if (w >= vbW && h >= vbH) return full;
    return [x0, y0, w, h];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow, visible, step, vbX, vbY, vbW, vbH, scene]);

  const [cam, setCam] = useState<number[]>(camTarget);
  const camRef = useRef(cam);
  useEffect(() => {
    const from = camRef.current;
    const to = camTarget;
    if (from.every((v, i) => Math.abs(v - to[i]) < 0.5)) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      camRef.current = to;
      setCam(to);
      return;
    }
    const t0 = performance.now();
    const dur = 650;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const next = from.map((v, i) => v + (to[i] - v) * e);
      camRef.current = next;
      setCam(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [camTarget]);

  const floorTop = dark ? "#232831" : "#ece7db";
  const floorSide = dark ? "#1a1e25" : "#d9d2c1";
  const pedestal = dark ? "#2e3540" : "#f7f3ea";
  const gridLine = dark ? "rgba(255,255,255,0.05)" : "rgba(60,50,30,0.07)";

  const order = [...scene.actors].sort((a, b) => a.at[0] + a.at[1] - (b.at[0] + b.at[1]) || a.at[0] - b.at[0]);
  const selActor = selected ? actorMap.get(selected) : null;
  const usedKinds = [...new Set(flows.map((f) => f.kind))];

  const toPct = (x: number, y: number) => ({ left: `${((x - cam[0]) / cam[2]) * 100}%`, top: `${((y - cam[1]) / cam[3]) * 100}%` });

  const scenarioIcon = (k: string) => (k === "failure" ? <AlertTriangle size={13} /> : k === "compare" ? <Scale size={13} /> : <Play size={12} />);

  return (
    <div
      ref={rootRef}
      className={`scene-player ${compact ? "is-compact" : ""} ${expanded ? "is-expanded" : ""} ${narrow ? "is-narrow" : ""} kind-${scenario.kind}`}
      style={{ ["--accent-scene" as string]: accent }}
      tabIndex={0}
      onKeyDown={onKey}
      aria-label="Interactive scene. Use left and right arrow keys to step, space to play or pause."
    >
      {expanded && <div className="scene-backdrop" onClick={() => setExpanded(false)} />}
      <div className="scene-frame">
        <div className="scene-top">
          <div className="scene-tabs" role="tablist">
            {scenarios.map((sc, i) => (
              <button
                key={sc.id}
                role="tab"
                aria-selected={i === scenarioIdx}
                className={`scene-tab tab-${sc.kind} ${i === scenarioIdx ? "on" : ""}`}
                onClick={() => pickScenario(i)}
              >
                {scenarioIcon(sc.kind)}
                {sc.title}
              </button>
            ))}
          </div>
          <div className="scene-top-right">
            {lensKeys.length > 0 && (
              <div className="scene-lens" role="group" aria-label="See it in a harness">
                <span className="scene-lens-label">See it in</span>
                {lensKeys.map((k) => (
                  <button
                    key={k}
                    className={`lens-chip ${lens === k ? "on" : ""}`}
                    style={{ ["--h" as string]: HARNESS_META[k].color }}
                    onClick={() => setLens(lens === k ? null : k)}
                  >
                    <span className="lens-dot" />
                    {HARNESS_META[k].full}
                  </button>
                ))}
              </div>
            )}
            <button className="scene-icon-btn" onClick={() => setExpanded((e) => !e)} aria-label={expanded ? "Close full screen" : "Full screen"} title={expanded ? "Close (Esc)" : "Full screen"}>
              {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>

        <div className="scene-stage">
          {eyebrow && <div className="scene-eyebrow">{eyebrow}</div>}
          {lensData && lens && (
            <div className="scene-lens-note" style={{ ["--h" as string]: HARNESS_META[lens].color }}>
              <strong>{HARNESS_META[lens].full}</strong>
              <span>{lensData.note}</span>
              <button onClick={() => setLens(null)} aria-label="Close harness view">
                <X size={13} />
              </button>
            </div>
          )}
          <svg
            className="scene-svg"
            viewBox={cam.map((n) => n.toFixed(1)).join(" ")}
            preserveAspectRatio="xMidYMid meet"
            onClick={() => setSelected(null)}
            role="img"
            aria-label={`${scenario.title}: step ${stepIdx + 1} of ${steps.length}. ${step.title}. ${step.text}`}
          >
            <defs>
              {usedKinds.map((k) => (
                <marker key={k} id={`${uid}-arrow-${k}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill={FLOW_COLOR[k]} />
                </marker>
              ))}
            </defs>

            {/* platform slab */}
            <g>
              <polygon points={pts([P(gx0, gy1, 0), P(gx1, gy1, 0), P(gx1, gy1, -slabH), P(gx0, gy1, -slabH)])} fill={floorSide} />
              <polygon points={pts([P(gx1, gy0, 0), P(gx1, gy1, 0), P(gx1, gy1, -slabH), P(gx1, gy0, -slabH)])} fill={shade(floorSide, -0.1)} />
              <polygon points={pts(corners)} fill={floorTop} />
              {Array.from({ length: Math.round(gx1 - gx0) + 1 }).map((_, i) => {
                const x = gx0 + i;
                if (x > gx1) return null;
                const [a1, b1] = P(x, gy0, 0);
                const [a2, b2] = P(x, gy1, 0);
                return <line key={`gx${i}`} x1={a1} y1={b1} x2={a2} y2={b2} stroke={gridLine} strokeWidth={1} />;
              })}
              {Array.from({ length: Math.round(gy1 - gy0) + 1 }).map((_, i) => {
                const y = gy0 + i;
                if (y > gy1) return null;
                const [a1, b1] = P(gx0, y, 0);
                const [a2, b2] = P(gx1, y, 0);
                return <line key={`gy${i}`} x1={a1} y1={b1} x2={a2} y2={b2} stroke={gridLine} strokeWidth={1} />;
              })}
            </g>

            {/* zones */}
            {(scene.zones || []).map((z) => {
              const t = ZONE_TONE[z.tone] || ZONE_TONE.neutral;
              const x0 = Math.min(z.from[0], z.to[0]) - 0.48;
              const x1 = Math.max(z.from[0], z.to[0]) + 0.48;
              const y0 = Math.min(z.from[1], z.to[1]) - 0.48;
              const y1 = Math.max(z.from[1], z.to[1]) + 0.48;
              return (
                <g key={z.id} className="scene-zone">
                  <polygon points={pts([P(x0, y0, 0.5), P(x1, y0, 0.5), P(x1, y1, 0.5), P(x0, y1, 0.5)])} fill={t.fill} fillOpacity={dark ? 0.12 : 0.08} stroke={t.stroke} strokeOpacity={0.55} strokeDasharray="7 5" strokeWidth={1.4} />
                  <g transform={floorM(x0 + 0.08, y0 + 0.1, 0.5, 1)}>
                    <text x={2} y={11} fontSize={12} fontWeight={700} letterSpacing="0.06em" fill={dark ? shade(t.fill, 0.35) : t.ink} style={{ textTransform: "uppercase" }}>
                      {z.label}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* flows: tracks */}
            {routed.map((r) => {
              const on = activeFlows.has(r.flow.id);
              const near = hover && (r.flow.from === hover || r.flow.to === hover);
              const shown = visible.has(r.flow.from) && visible.has(r.flow.to);
              if (!shown) return null;
              const col = FLOW_COLOR[r.flow.kind];
              return (
                <g key={r.flow.id} className={`scene-flow ${on ? "on" : ""} ${near ? "near" : ""}`}>
                  <path d={r.d} fill="none" stroke={dark ? "#3a414d" : "#d5cebd"} strokeWidth={on ? 9 : 7} strokeLinecap="round" strokeLinejoin="round" opacity={on ? 0.9 : 0.6} />
                  <path
                    d={r.d}
                    fill="none"
                    stroke={col}
                    strokeWidth={on || near ? 2.6 : 1.6}
                    strokeDasharray={r.flow.kind === "control" ? "2 6" : r.flow.kind === "error" ? "8 5" : "7 7"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={on || near ? 1 : 0.35}
                    className={on ? "sc-flow-anim" : ""}
                    markerEnd={`url(#${uid}-arrow-${r.flow.kind})`}
                  />
                </g>
              );
            })}

            {/* actors (painter's order) */}
            {order.map((a) => {
              const isVisible = visible.has(a.id);
              const [ox, oy] = P(a.at[0], a.at[1], 0);
              const st: ActorState = (states[a.id] as ActorState) || "idle";
              const isFocus = focus.has(a.id);
              const dim = focus.size > 0 && !isFocus && !hover;
              const ghost = lensMissing.has(a.id);
              const hi = lensHi.has(a.id);
              const h = PROP_HEIGHT[a.prop] ?? 50;
              const busy = st === "busy";
              const lvl = levels.get(a.id) ?? 0.5;
              const fam = PROP_FAMILY[a.prop];
              const labelW = Math.max(46, a.label.length * 6.6 + 18);
              const [lx, ly] = P(0.46, 0.46, 0);
              const isSel = selected === a.id;
              if (!isVisible) {
                // upcoming object: faint dashed spot so the reader sees the map fill in
                return (
                  <g key={a.id} transform={`translate(${ox.toFixed(1)} ${oy.toFixed(1)})`} className="scene-upcoming" aria-hidden>
                    <polygon points={pts([P(-0.42, -0.42, 0.6), P(0.42, -0.42, 0.6), P(0.42, 0.42, 0.6), P(-0.42, 0.42, 0.6)])} fill={dark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.5)"} stroke={dark ? "#3d4552" : "#cfc6b0"} strokeDasharray="4 4" strokeWidth={1.2} />
                    <text x={P(0, 0, 0)[0]} y={P(0, 0, 0)[1] + 4} textAnchor="middle" fontSize={14} fontWeight={700} fill={dark ? "#4a5260" : "#c4baa3"}>?</text>
                  </g>
                );
              }
              return (
                <g
                  key={a.id}
                  transform={`translate(${ox.toFixed(1)} ${oy.toFixed(1)})`}
                  className={`scene-actor ${dim ? "dim" : ""} ${ghost ? "ghost" : ""} ${isFocus ? "focus" : ""} st-${st}`}
                  onMouseEnter={() => setHover(a.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(isSel ? null : a.id);
                    setPlaying(false);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <g className="sc-appear">
                  {/* pedestal */}
                  <Box w={0.86} d={0.86} h={5} color={pedestal} stroke={dark ? "#3d4552" : "#d8d0bd"} />
                  {(isFocus || isSel) && (
                    <polygon
                      className="sc-ring"
                      points={pts([P(-0.47, -0.47, 5.5), P(0.47, -0.47, 5.5), P(0.47, 0.47, 5.5), P(-0.47, 0.47, 5.5)])}
                      fill="none"
                      stroke={st === "bad" ? FLOW_COLOR.error : accent}
                      strokeWidth={2.4}
                    />
                  )}
                  {hi && lens && (
                    <polygon points={pts([P(-0.5, -0.5, 5.5), P(0.5, -0.5, 5.5), P(0.5, 0.5, 5.5), P(-0.5, 0.5, 5.5)])} fill={HARNESS_META[lens].color} fillOpacity={0.14} stroke={HARNESS_META[lens].color} strokeWidth={2.2} />
                  )}
                  <g transform="translate(0 -5)">
                    <g className={`scene-prop ${isFocus ? "sc-lift" : ""} ${st === "off" ? "sc-off" : ""}`}>
                      <g className={st === "bad" ? "sc-shake" : ""}>
                        <PropShape kind={a.prop} state={st} level={lvl} uid={`${uid}${a.id.replace(/[^a-zA-Z0-9]/g, "")}`} busy={busy} />
                      </g>
                    </g>
                  </g>

                  {/* state badges */}
                  {(st === "ok" || st === "bad" || st === "busy" || st === "off") && (
                    <g transform={`translate(${P(0, 0, h + 18)[0]} ${P(0, 0, h + 18)[1]})`}><g className="sc-badge">
                      {st === "ok" && (
                        <>
                          <circle r={10} fill={FLOW_COLOR.result} stroke="#fff" strokeWidth={2} />
                          <path d="M -4.5 0 l 3 3 l 6 -7" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </>
                      )}
                      {st === "bad" && (
                        <>
                          <circle r={10} fill={FLOW_COLOR.error} stroke="#fff" strokeWidth={2} />
                          <path d="M -4 -4 l 8 8 M 4 -4 l -8 8" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
                        </>
                      )}
                      {st === "busy" && (
                        <g className="sc-spin">
                          <circle r={8} fill="none" stroke={dark ? "#3a414d" : "#e2ddd0"} strokeWidth={3} />
                          <path d="M 0 -8 a 8 8 0 0 1 8 8" stroke={accent} strokeWidth={3} fill="none" strokeLinecap="round" />
                        </g>
                      )}
                      {st === "off" && (
                        <>
                          <rect x={-14} y={-8} width={28} height={16} rx={8} fill="#8b93a1" />
                          <text y={4} textAnchor="middle" fontSize={9} fontWeight={800} fill="#fff">OFF</text>
                        </>
                      )}
                    </g></g>
                  )}

                  {ghost && lens && (
                    <g transform={`translate(${P(0, 0, h / 2)[0]} ${P(0, 0, h / 2)[1]})`}>
                      <rect x={-34} y={-10} width={68} height={20} rx={10} fill={dark ? "#15181d" : "#fff"} stroke={HARNESS_META[lens].color} strokeDasharray="3 2" />
                      <text y={4} textAnchor="middle" fontSize={10} fontWeight={700} fill={HARNESS_META[lens].color}>
                        not in {HARNESS_META[lens].full}
                      </text>
                    </g>
                  )}
                  </g>
                </g>
              );
            })}

            {/* labels sit above every object so a tall prop never hides a name */}
            {order.map((a) => {
              if (!visible.has(a.id)) return null;
              const [ox, oy] = P(a.at[0], a.at[1], 0);
              const isFocus = focus.has(a.id);
              const dim = focus.size > 0 && !isFocus && !hover;
              const ghost = lensMissing.has(a.id);
              const fam = PROP_FAMILY[a.prop];
              const labelW = Math.max(46, a.label.length * 6.6 + 18);
              const [lx, ly] = P(0.46, 0.46, 0);
              const on = isFocus || hover === a.id || selected === a.id;
              return (
                <g
                  key={`lab-${a.id}`}
                  transform={`translate(${(ox + lx).toFixed(1)} ${(oy + ly + 12).toFixed(1)})`}
                  className={`scene-actor scene-label ${dim && hover !== a.id ? "dim" : ""} ${ghost ? "ghost" : ""}`}
                  onMouseEnter={() => setHover(a.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(selected === a.id ? null : a.id);
                    setPlaying(false);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <g className="sc-appear">
                    <rect x={-labelW / 2} y={-10} width={labelW} height={20} rx={10} fill={dark ? "#1b1f26" : "#fffefa"} stroke={on ? accent : dark ? "#39404a" : "#e0dace"} strokeWidth={on ? 1.6 : 1} />
                    <circle cx={-labelW / 2 + 10} cy={0} r={3.2} fill={fam?.color === "#f7f3ea" ? "#c3b79d" : fam?.color} />
                    <text x={5} y={4} textAnchor="middle" fontSize={11} fontWeight={650} fill={dark ? "#e6e9ee" : "#22252a"}>
                      {a.label}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* packets travel above everything so they never hide behind objects */}
            {routed.map((r) => {
              if (!activeFlows.has(r.flow.id) || !visible.has(r.flow.from) || !visible.has(r.flow.to)) return null;
              const col = FLOW_COLOR[r.flow.kind];
              const dur = Math.max(1.3, r.length / 95);
              return (
                <g key={`pk-${r.flow.id}-${scenarioIdx}-${stepIdx}`} className="scene-packets">
                  {[0, 1, 2].map((i) => (
                    <g key={i} opacity={0}>
                      <animateMotion dur={`${dur}s`} begin={`${(i * dur) / 3}s`} repeatCount="indefinite" path={r.d} />
                      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${dur}s`} begin={`${(i * dur) / 3}s`} repeatCount="indefinite" />
                      <Packet kind={r.flow.kind} color={col} />
                    </g>
                  ))}
                </g>
              );
            })}

            {/* flow labels */}
            {routed.map((r) => {
              const on = activeFlows.has(r.flow.id);
              const near = hover && (r.flow.from === hover || r.flow.to === hover);
              if (!r.flow.label || !(on || near)) return null;
              if (!visible.has(r.flow.from) || !visible.has(r.flow.to)) return null;
              const w = r.flow.label.length * 6.2 + 16;
              const col = FLOW_COLOR[r.flow.kind];
              return (
                <g key={`lb-${r.flow.id}`} transform={`translate(${r.mid[0].toFixed(1)} ${(r.mid[1] - 14).toFixed(1)})`} ><g className="scene-flow-label">
                  <rect x={-w / 2} y={-9} width={w} height={18} rx={9} fill={col} />
                  <text y={3.8} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#fff">
                    {r.flow.label}
                  </text>
                </g></g>
              );
            })}

            {/* speech bubble */}
            {step.say && actorMap.get(step.say.actor) && visible.has(step.say.actor) && (() => {
              const a = actorMap.get(step.say!.actor)!;
              const h = PROP_HEIGHT[a.prop] ?? 50;
              const badge = states[a.id] && states[a.id] !== "idle" ? 24 : 0;
              const [bx, by] = P(a.at[0], a.at[1], h + 26 + badge);
              const text = step.say!.text;
              const w = Math.min(230, text.length * 6.6 + 24);
              return (
                <g key={`say-${scenarioIdx}-${stepIdx}`} transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)})`} ><g className="scene-say">
                  <rect x={-w / 2} y={-30} width={w} height={26} rx={13} fill={dark ? "#f2f4f7" : "#1d2128"} />
                  <path d="M -6 -5 L 0 4 L 6 -5 Z" fill={dark ? "#f2f4f7" : "#1d2128"} />
                  <text y={-13} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={dark ? "#15181d" : "#fff"}>
                    {text}
                  </text>
                </g></g>
              );
            })()}
          </svg>

          {/* actor popover */}
          {selActor && (() => {
            const [sx, sy] = P(selActor.at[0], selActor.at[1], (PROP_HEIGHT[selActor.prop] ?? 50) / 2);
            const pos = toPct(sx, sy);
            const right = (sx - vbX) / vbW > 0.6;
            const fam = PROP_FAMILY[selActor.prop];
            const linked = flows.filter((f) => f.from === selActor.id || f.to === selActor.id);
            return (
              <div className={`scene-pop ${right ? "left" : "right"}`} style={pos} onClick={(e) => e.stopPropagation()}>
                <div className="scene-pop-head">
                  <span className="scene-pop-dot" style={{ background: fam?.color === "#f7f3ea" ? "#c3b79d" : fam?.color }} />
                  <span className="scene-pop-kind">{fam?.label}</span>
                  <button onClick={() => setSelected(null)} aria-label="Close">
                    <X size={13} />
                  </button>
                </div>
                <strong>{selActor.label}</strong>
                <p>{selActor.note}</p>
                {linked.length > 0 && (
                  <ul>
                    {linked.map((f) => {
                      const other = actorMap.get(f.from === selActor.id ? f.to : f.from);
                      return (
                        <li key={f.id}>
                          <span className="flow-swatch" style={{ background: FLOW_COLOR[f.kind] }} />
                          {f.from === selActor.id ? "sends" : "gets"} {f.label ? <em>{f.label}</em> : FLOW_LABEL[f.kind]} {f.from === selActor.id ? "to" : "from"} {other?.label}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {lens && lensMissing.has(selActor.id) && <p className="scene-pop-ghost">{HARNESS_META[lens].full} does not have this piece.</p>}
              </div>
            );
          })()}

          {usedKinds.length > 0 && (
            <div className="scene-legend">
              {usedKinds.map((k) => (
                <span key={k}>
                  <i style={{ background: FLOW_COLOR[k] }} />
                  {FLOW_LABEL[k]}
                </span>
              ))}
              <span className="scene-legend-hint">
                <MousePointerClick size={12} /> click any object
              </span>
            </div>
          )}
        </div>

        {/* caption + controls */}
        <div className="scene-caption">
          <div className="scene-caption-text" key={`${scenarioIdx}-${stepIdx}`}>
            <div className="scene-step-count">
              <span className={`scene-kind-tag tag-${scenario.kind}`}>{scenario.kind === "failure" ? "What goes wrong" : scenario.kind === "compare" ? "Compare" : "Step"}</span>
              {stepIdx + 1} / {steps.length}
            </div>
            <h4>{step.title}</h4>
            <p>{step.text}</p>
          </div>
          <div className="scene-controls">
            <button className="scene-icon-btn" onClick={() => { setPlaying(false); go(stepIdx - 1); }} disabled={stepIdx === 0} aria-label="Previous step">
              <ChevronLeft size={16} />
            </button>
            <button className="scene-play" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <Pause size={15} /> : stepIdx >= steps.length - 1 ? <RotateCcw size={15} /> : <Play size={15} />}
              <span>{playing ? "Pause" : stepIdx >= steps.length - 1 ? "Replay" : "Play"}</span>
            </button>
            <button className="scene-icon-btn" onClick={() => { setPlaying(false); go(stepIdx + 1); }} disabled={stepIdx >= steps.length - 1} aria-label="Next step">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="scene-dots">
            {steps.map((s, i) => (
              <button
                key={i}
                className={`scene-dot ${i === stepIdx ? "on" : ""} ${i < stepIdx ? "done" : ""}`}
                onClick={() => {
                  setPlaying(false);
                  go(i);
                }}
                title={s.title}
              >
                <span className="scene-dot-bar">{i === stepIdx && playing && <span className="scene-dot-fill" style={{ animationDuration: `${STEP_MS}ms` }} />}</span>
                <span className="scene-dot-label">{s.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Packet({ kind, color }: { kind: FlowKind; color: string }) {
  if (kind === "error") {
    return (
      <g>
        <circle r={7} fill={color} stroke="#fff" strokeWidth={1.6} />
        <path d="M -3 -3 l 6 6 M 3 -3 l -6 6" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === "control") {
    return <polygon points="0,-8 7,0 0,8 -7,0" fill={color} stroke="#fff" strokeWidth={1.6} />;
  }
  if (kind === "data") {
    return (
      <g transform="translate(0 -6)">
        <Box w={0.13} d={0.17} h={3} color="#fffdf7" stroke={color} />
        <Box z={3} w={0.13} d={0.17} h={3} color="#fffdf7" stroke={color} />
      </g>
    );
  }
  // request / result: envelope cube
  return (
    <g transform="translate(0 -6)">
      <Box w={0.16} d={0.16} h={10} color={color} />
      <circle cx={0} cy={-CELL * 0} r={0} />
    </g>
  );
}

/** Small static thumbnail: draws the actors only, no controls. */
export function SceneThumb({ scene, height = 150 }: { scene: Scene; height?: number }) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const actors = scene.actors;
  const cells = actors.map((a) => a.at);
  const minC = Math.min(...cells.map((c) => c[0])) - 0.7;
  const maxC = Math.max(...cells.map((c) => c[0])) + 0.7;
  const minR = Math.min(...cells.map((c) => c[1])) - 0.7;
  const maxR = Math.max(...cells.map((c) => c[1])) + 0.7;
  const corners = [P(minC, minR), P(maxC, minR), P(maxC, maxR), P(minC, maxR)];
  const xs = corners.map((c) => c[0]);
  const ys = [...corners.map((c) => c[1]), ...actors.map((a) => P(a.at[0], a.at[1], (PROP_HEIGHT[a.prop] ?? 50) + 8)[1])];
  const vb = [Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) - Math.min(...xs) + 16, Math.max(...ys) - Math.min(...ys) + 24];
  const order = [...actors].sort((a, b) => a.at[0] + a.at[1] - (b.at[0] + b.at[1]));
  return (
    <svg viewBox={vb.map((n) => n.toFixed(0)).join(" ")} style={{ width: "100%", height }} aria-hidden>
      <polygon points={pts(corners)} fill={dark ? "#232831" : "#ece7db"} />
      {order.map((a) => {
        const [ox, oy] = P(a.at[0], a.at[1]);
        return (
          <g key={a.id} transform={`translate(${ox} ${oy})`}>
            <Box w={0.8} d={0.8} h={4} color={dark ? "#2e3540" : "#f7f3ea"} stroke={dark ? "#3d4552" : "#d8d0bd"} />
            <g transform="translate(0 -4)">
              <PropShape kind={a.prop} state="idle" level={a.level ?? 0.5} uid={`${uid}${a.id.replace(/[^a-zA-Z0-9]/g, "")}`} busy={false} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
