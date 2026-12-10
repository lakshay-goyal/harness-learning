import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Hand, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import type { DiagramItem, DiagramSpec } from "./types";
import { faces, hash01, project, unproject } from "./geometry";
import { DiagramShape, Ground } from "./primitives";
import { KIND_LABEL } from "./kinds";

interface DiagramProps {
  spec: DiagramSpec;
  navigateOnClick?: boolean;
  ariaLabel?: string;
}

interface Offset {
  x: number;
  y: number;
}

const DRAG_TYPES = new Set<DiagramItem["type"]>(["box", "slab", "token", "disc", "sign"]);

const canDrag = (item: DiagramItem) => item.draggable !== false && DRAG_TYPES.has(item.type);

export function Diagram({ spec, navigateOnClick = false, ariaLabel }: DiagramProps) {
  const rawId = useId();
  const uid = useMemo(() => `dg${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [rawId]);
  const svgRef = useRef<SVGSVGElement>(null);
  const navigate = useNavigate();

  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, Offset>>({});
  const [exploded, setExploded] = useState(false);

  const steps = spec.steps;
  const maxStep = steps.length - 1;
  const byId = useMemo(() => new Map(spec.items.map((i) => [i.id, i])), [spec.items]);

  useEffect(() => {
    setStep(-1);
    setPlaying(false);
    setSelected(null);
    setOffsets({});
    setExploded(false);
    setHovered(null);
  }, [spec]);

  useEffect(() => {
    if (!playing) return;
    if (step >= maxStep) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(maxStep, s + 1)), 1900);
    return () => window.clearTimeout(t);
  }, [playing, step, maxStep]);

  const visible = (item: DiagramItem) =>
    step < 0 || item.revealAt === undefined || item.revealAt <= step;

  const stepActive = useMemo(() => {
    const set = new Set<string>();
    if (step >= 0) steps[step]?.active?.forEach((id) => set.add(id));
    if (hovered) set.add(hovered);
    if (selected) set.add(selected);
    return set;
  }, [step, steps, hovered, selected]);

  const stepLevel = step >= 0 ? steps[step]?.level : undefined;

  const explodeOffset = (item: DiagramItem): Offset => {
    if (!exploded) return { x: 0, y: 0 };
    const anchor = item.explodeWith;
    if (!anchor && !canDrag(item)) return { x: 0, y: 0 };
    const seed = anchor ?? item.id;
    const a = hash01(seed) * Math.PI * 2;
    const d = 0.38 + hash01(seed + "d") * 0.42;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d };
  };

  const offsetOf = (item: DiagramItem): Offset => {
    const manual = offsets[item.id] || { x: 0, y: 0 };
    const ex = explodeOffset(item);
    return { x: manual.x + ex.x, y: manual.y + ex.y };
  };

  const screenOffset = (item: DiagramItem) => {
    const o = offsetOf(item);
    const a = project(item.x, item.y, 0, spec.unit);
    const b = project(item.x + o.x, item.y + o.y, 0, spec.unit);
    return { dx: b.x - a.x, dy: b.y - a.y };
  };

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
    const u = spec.unit;
    for (const item of spec.items) {
      if (item.type === "sign") {
        const p = project(item.x, item.y, (item.z ?? 0) + (item.h ?? 1.4), u);
        const boardW = Math.max(66, Math.min(212, (item.label || "").length * 6.9));
        const left = item.signAnchor === "left";
        take({ x: left ? p.x - boardW - 12 : p.x - boardW / 2 - 12, y: p.y - 52 });
        take({ x: left ? p.x + 8 : p.x + boardW / 2 + 12, y: p.y + 12 });
        take(project(item.x, item.y, item.z ?? 0, u));
        continue;
      }
      if (item.type === "ring") {
        const r = (item.w ?? 6) / 2;
        const c = project(item.x + r, item.y + r, item.z ?? 0, u);
        take({ x: c.x - r * 1.3 * u, y: c.y - r * 0.72 * u });
        take({ x: c.x + r * 1.3 * u, y: c.y + r * 0.72 * u });
        continue;
      }
      if (item.type === "disc") {
        const r = (item.w ?? 1) / 2;
        const c = project(item.x + r, item.y + r, item.z ?? 0, u);
        take({ x: c.x - r * 1.25 * u, y: c.y - (item.h ?? 1) * u - r * 0.72 * u });
        take({ x: c.x + r * 1.25 * u, y: c.y + r * 0.72 * u });
        continue;
      }
      const g = faces(
        {
          x: item.x,
          y: item.y,
          z: item.z ?? 0,
          w: item.w ?? 1.2,
          d: item.d ?? 1.2,
          h: item.h ?? 1
        },
        u
      );
      [...g.top, ...g.left, ...g.right, ...g.floor].forEach(take);
    }
    if (spec.ground) {
      const g = faces({ ...spec.ground, z: -0.14, h: 0.14 }, u);
      [...g.top, ...g.left, ...g.right].forEach(take);
    }
    if (!Number.isFinite(minX)) return { x: 0, y: 0, w: 600, h: 400 };
    const padX = 66;
    const padTop = 46;
    const padBottom = 52;
    return {
      x: minX - padX,
      y: minY - padTop,
      w: maxX - minX + padX * 2,
      h: maxY - minY + padTop + padBottom
    };
  }, [spec.items, spec.ground, spec.unit]);

  const ordered = useMemo(() => {
    return spec.items
      .filter(visible)
      .map((item, index) => ({ item, index }))
      .sort((a, b) => {
        const la = a.item.layer ?? 0;
        const lb = b.item.layer ?? 0;
        if (la !== lb) return la - lb;
        const da = a.item.x + a.item.y + (a.item.z ?? 0) * 1.4;
        const db = b.item.x + b.item.y + (b.item.z ?? 0) * 1.4;
        if (da !== db) return da - db;
        return a.index - b.index;
      })
      .map((x) => x.item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.items, step]);

  const links = useMemo(() => {
    return spec.links.filter(
      (l) =>
        byId.has(l.from) &&
        byId.has(l.to) &&
        visible(byId.get(l.from)!) &&
        visible(byId.get(l.to)!) &&
        (step < 0 || l.revealAt === undefined || l.revealAt <= step)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.links, byId, step]);

  /* --------------------------- drag --------------------------- */

  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    moved: boolean;
    pointerId: number;
  } | null>(null);

  const svgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const onPointerDown = (e: React.PointerEvent, item: DiagramItem) => {
    if (!canDrag(item)) return;
    const p = svgPoint(e.clientX, e.clientY);
    const w = unproject(p.x, p.y, spec.unit);
    const cur = offsets[item.id] || { x: 0, y: 0 };
    dragRef.current = {
      id: item.id,
      startX: w.x,
      startY: w.y,
      ox: cur.x,
      oy: cur.y,
      moved: false,
      pointerId: e.pointerId
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const p = svgPoint(e.clientX, e.clientY);
    const w = unproject(p.x, p.y, spec.unit);
    const dx = w.x - d.startX;
    const dy = w.y - d.startY;
    if (!d.moved && Math.hypot(dx, dy) * spec.unit > 4) d.moved = true;
    const clamp = (v: number) => Math.max(-1.2, Math.min(1.2, v));
    setOffsets((prev) => ({
      ...prev,
      [d.id]: { x: clamp(d.ox + dx), y: clamp(d.oy + dy) }
    }));
  };

  const endDrag = (e: React.PointerEvent, item: DiagramItem) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved) {
      activate(item);
    }
    dragRef.current = null;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const activate = (item: DiagramItem) => {
    if (item.label) setSelected((cur) => (cur === item.id ? null : item.id));
    if (navigateOnClick && item.href) navigate(item.href);
  };

  const activeStep = step >= 0 ? steps[step] : null;
  const activeItem = selected ? byId.get(selected) : null;

  const selectStep = (i: number) => {
    setPlaying(false);
    setSelected(null);
    setStep(i);
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    setSelected(null);
    if (step < 0 || step >= maxStep) setStep(0);
    setPlaying(true);
  };

  const reset = () => {
    setOffsets({});
    setExploded(false);
    setStep(-1);
    setPlaying(false);
    setSelected(null);
    setHovered(null);
  };

  const color = spec.items.find((i) => i.kind === "concept")?.color || "#2f6fed";

  return (
    <figure
      className="diagram"
      aria-label={ariaLabel || spec.note || "Interactive isometric diagram"}
      style={{ ["--diagram-accent" as string]: color }}
    >
      <div className="diagram-toolbar">
        <span className="diagram-kind">
          <Sparkles size={12} />
          {KIND_LABEL[spec.kind]}
        </span>
        <span className="diagram-hintline">
          <Hand size={12} /> drag the blocks · click to inspect
        </span>
        <div className="diagram-tools">
          <button type="button" className="diagram-btn" onClick={togglePlay} aria-label={playing ? "Pause walkthrough" : "Walk through the diagram"}>
            {playing ? <Pause size={12} /> : <Play size={12} />}
            {playing ? "Pause" : step >= maxStep && maxStep >= 0 ? "Replay" : step >= 0 ? "Resume" : "Walk through"}
          </button>
          <button
            type="button"
            className={`diagram-btn ${exploded ? "on" : ""}`}
            onClick={() => setExploded((v) => !v)}
            aria-pressed={exploded}
          >
            <Sparkles size={12} /> Pull apart
          </button>
          <button type="button" className="diagram-btn icon" onClick={reset} aria-label="Reset diagram">
            <RotateCcw size={12} />
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <svg
          ref={svgRef}
          viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`}
          role="img"
          aria-label={ariaLabel || spec.note || "Isometric diagram"}
        >
          <defs>
            <linearGradient id={`${uid}-shine`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id="iso-shine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
            </linearGradient>
            <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
            <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#000" floodOpacity="0.16" />
            </filter>
          </defs>

          {spec.ground && (
            <Ground
              x={spec.ground.x}
              y={spec.ground.y}
              w={spec.ground.w}
              d={spec.ground.d}
              unit={spec.unit}
              color={spec.ground.color}
            />
          )}

          <g className="diagram-links">
            {links.map((l, i) => {
              const a = byId.get(l.from)!;
              const b = byId.get(l.to)!;
              const ca = faces({ x: a.x, y: a.y, z: a.z ?? 0, w: a.w ?? 1.2, d: a.d ?? 1.2, h: a.h ?? 1 }, spec.unit).center;
              const cb = faces({ x: b.x, y: b.y, z: b.z ?? 0, w: b.w ?? 1.2, d: b.d ?? 1.2, h: b.h ?? 1 }, spec.unit).center;
              const mx = (ca.x + cb.x) / 2;
              const my = (ca.y + cb.y) / 2 - (l.curve ?? 24);
              const isActive = stepActive.has(l.from) || stepActive.has(l.to);
              const style = l.style ?? "pipe";
              const width = style === "pipe" ? 2.8 : style === "wire" ? 1.6 : 1.8;
              const stroke = l.color || color;
              return (
                <g key={l.id || `${l.from}-${l.to}-${i}`} className={`diagram-link ${isActive ? "is-active" : ""}`} style={{ color: stroke }}>
                  <path
                    d={`M ${ca.x} ${ca.y} Q ${mx} ${my} ${cb.x} ${cb.y}`}
                    fill="none"
                    stroke="var(--surface)"
                    strokeWidth={isActive ? width + 4.5 : width + 3}
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                  <path
                    d={`M ${ca.x} ${ca.y} Q ${mx} ${my} ${cb.x} ${cb.y}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActive ? width + 0.6 : width}
                    strokeLinecap="round"
                    strokeDasharray={style === "dashed" ? "5 4" : style === "wire" ? "2 4" : undefined}
                    opacity={isActive ? 1 : 0.82}
                    markerEnd={`url(#${uid}-arrow)`}
                    className={isActive ? "diagram-flow" : undefined}
                  />
                </g>
              );
            })}
          </g>

          <g className={`diagram-items ${step >= 0 ? "is-stepping" : ""}`}>
            {ordered.map((item) => {
              const isActive = stepActive.has(item.id);
              const isDim = Boolean(step >= 0 && item.revealAt !== undefined && item.revealAt > step);
              const isSelected = selected === item.id;
              const { dx, dy } = screenOffset(item);
              const drag = canDrag(item);
              const level = stepLevel !== undefined && item.type === "tank" ? stepLevel : item.level ?? 0.6;
              return (
                <g
                  key={item.id}
                  className={`diagram-item ${isActive ? "is-active" : ""} ${isSelected ? "is-selected" : ""} ${drag ? "is-draggable" : ""} ${isDim ? "is-dim" : ""}`}
                  transform={`translate(${dx} ${dy})`}
                  onPointerDown={(e) => onPointerDown(e, item)}
                  onPointerMove={onPointerMove}
                  onPointerUp={(e) => endDrag(e, item)}
                  onPointerCancel={(e) => endDrag(e, item)}
                  onClick={() => {
                    if (!canDrag(item)) activate(item);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      activate(item);
                    }
                  }}
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.id)}
                  onBlur={() => setHovered(null)}
                  tabIndex={item.label || item.href ? 0 : -1}
                  role={item.label || item.href ? "button" : "img"}
                  aria-label={item.label || item.id}
                  style={{ cursor: drag || item.label ? (drag ? "grab" : "pointer") : "default", opacity: item.opacity }}
                >
                  <DiagramShape item={item} unit={spec.unit} uid={uid} active={isActive} level={level} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <div className="diagram-pan" aria-hidden="true">
        Swipe the drawing to pan →
      </div>

      <div className="diagram-caption">
        <div className="diagram-caption-icon">
          {activeStep ? <span className="diagram-step-num">{String(step + 1).padStart(2, "0")}</span> : <Hand size={15} />}
        </div>
        <div className="diagram-caption-copy">
          {activeItem ? (
            <>
              <strong>{activeItem.label || activeItem.id}</strong>
              <p>{activeItem.sub || "Drag me around, or click another block to inspect it."}</p>
              {activeItem.href && (
                <Link to={activeItem.href} className="diagram-open">
                  Open this idea <ChevronRight size={12} />
                </Link>
              )}
            </>
          ) : activeStep ? (
            <>
              <strong>{activeStep.title}</strong>
              <p>{activeStep.body}</p>
              {activeStep.href && (
                <Link to={activeStep.href} className="diagram-open">
                  Open this idea <ChevronRight size={12} />
                </Link>
              )}
            </>
          ) : (
            <>
              <strong>Poke at it</strong>
              <p>Every block is a real part of the idea. Drag one aside, or press “Walk through” to build the picture one step at a time.</p>
            </>
          )}
        </div>
      </div>

      {steps.length > 1 && (
        <div className="diagram-stepper">
          <button
            type="button"
            className="diagram-arrow"
            onClick={() => selectStep(Math.max(0, (step < 0 ? 0 : step) - 1))}
            aria-label="Previous step"
            disabled={step === 0}
          >
            <ChevronLeft size={14} />
          </button>
          <div className="diagram-step-pills" role="tablist" aria-label="Diagram steps">
            {steps.map((s, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={step === i}
                className={`diagram-pill ${step === i ? "active" : ""}`}
                onClick={() => selectStep(i)}
                title={s.title}
              >
                <span className="diagram-pill-num">{i + 1}</span>
                <span className="diagram-pill-text">{s.title}</span>
              </button>
            ))}
            <button
              type="button"
              className={`diagram-pill all ${step === -1 ? "active" : ""}`}
              onClick={() => {
                setPlaying(false);
                setStep(-1);
              }}
            >
              All
            </button>
          </div>
          <button
            type="button"
            className="diagram-arrow"
            onClick={() => {
              if (step < maxStep) setPlaying(false);
              setStep((s) => Math.min(maxStep, (s < 0 ? -1 : s) + 1));
            }}
            aria-label="Next step"
            disabled={step === maxStep}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </figure>
  );
}
