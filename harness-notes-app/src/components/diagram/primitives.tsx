import React from "react";
import type { DiagramItem } from "./types";
import { faces, points, project, readableOn, shade, wrap } from "./geometry";

interface ShapeProps {
  item: DiagramItem;
  unit: number;
  uid: string;
  active: boolean;
  level: number;
}

/* ------------------------------------------------------------------ */
/* Shared label                                                        */
/* ------------------------------------------------------------------ */

function FaceLabel({
  item,
  cx,
  cy,
  width,
  tone
}: {
  item: DiagramItem;
  cx: number;
  cy: number;
  width: number;
  tone: string;
}) {
  if (!item.label) return null;
  const fs = Math.max(9, Math.min(13, width * 8.2));
  const lines = wrap(item.label, Math.max(9, Math.round(width * 12)), 2);
  const lh = fs * 1.1;
  const fill = readableOn(tone);
  return (
    <text
      x={cx}
      y={cy + fs * 0.34 - ((lines.length - 1) * lh) / 2}
      textAnchor="middle"
      fontSize={fs}
      fontWeight="750"
      fill={fill}
      stroke={fill === "#ffffff" ? "rgba(0,0,0,0.34)" : "rgba(255,255,255,0.42)"}
      strokeWidth={fs * 0.19}
      paintOrder="stroke"
      pointerEvents="none"
      style={{ letterSpacing: "-0.15px" }}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={cx} dy={i === 0 ? 0 : lh}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/* ------------------------------------------------------------------ */
/* Boxes                                                               */
/* ------------------------------------------------------------------ */

function BoxShape({ item, unit, uid, active }: ShapeProps) {
  const color = item.color || "#2f6fed";
  const box = {
    x: item.x,
    y: item.y,
    z: item.z ?? 0,
    w: item.w ?? 1.2,
    d: item.d ?? 1.2,
    h: item.h ?? 1
  };
  const g = faces(box, unit);
  const front = item.labelFace === "front";
  const labelBase = front
    ? project(box.x + box.w / 2, box.y + box.d, box.z + box.h / 2, unit)
    : g.center;
  const labelAt = {
    x: labelBase.x + (item.labelShift?.x ?? 0),
    y: labelBase.y + (item.labelShift?.y ?? 0)
  };
  return (
    <g>
      <polygon points={points(g.left)} fill={shade(color, -0.2)} stroke={shade(color, -0.32)} strokeWidth="0.7" />
      <polygon points={points(g.right)} fill={shade(color, -0.4)} stroke={shade(color, -0.5)} strokeWidth="0.7" />
      <polygon points={points(g.top)} fill={shade(color, 0.16)} stroke={shade(color, 0.04)} strokeWidth="0.8" />
      <polygon points={points(g.top)} fill={`url(#${uid}-shine)`} opacity="0.4" pointerEvents="none" />
      {active && (
        <polygon
          points={points(g.top)}
          fill="none"
          stroke={shade(color, 0.5)}
          strokeWidth="1.8"
          className="dg-active-edge"
          pointerEvents="none"
        />
      )}
      <polygon points={points(g.top)} fill="transparent" stroke="none" pointerEvents="none" />
      <FaceLabel
        item={item}
        cx={labelAt.x}
        cy={labelAt.y}
        width={front ? box.w * 1.05 : Math.min(box.w, box.d) * 1.5}
        tone={front ? shade(color, -0.2) : shade(color, 0.16)}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Cylinder                                                            */
/* ------------------------------------------------------------------ */

function DiscShape({ item, unit }: ShapeProps) {
  const color = item.color || "#2f6fed";
  const w = item.w ?? 1;
  const r = w / 2;
  const z = item.z ?? 0;
  const h = item.h ?? 1;
  const center = project(item.x + w / 2, item.y + w / 2, z, unit);
  const topY = center.y - h * unit;
  const rx = r * 1.2247 * unit;
  const ry = r * 0.7071 * unit;
  return (
    <g>
      <ellipse cx={center.x} cy={center.y} rx={rx} ry={ry} fill={shade(color, -0.36)} />
      <rect x={center.x - rx} y={topY} width={rx * 2} height={h * unit} fill={shade(color, -0.06)} />
      <ellipse cx={center.x} cy={topY} rx={rx} ry={ry} fill={shade(color, 0.2)} stroke={shade(color, 0.05)} />
      <ellipse cx={center.x} cy={topY} rx={rx * 0.62} ry={ry * 0.62} fill="none" stroke={shade(color, 0.34)} strokeWidth="0.7" opacity="0.5" />
      {item.label && (
        <text
          x={center.x}
          y={topY + 4}
          textAnchor="middle"
          fontSize={Math.max(8.5, Math.min(12, rx * 0.34))}
          fontWeight="750"
          fill={readableOn(shade(color, 0.2))}
          stroke={readableOn(shade(color, 0.2)) === "#ffffff" ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.4)"}
          strokeWidth="1.8"
          paintOrder="stroke"
          pointerEvents="none"
        >
          {item.label}
        </text>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Token — a small card / message                                      */
/* ------------------------------------------------------------------ */

function TokenShape({ item, unit, uid, active }: ShapeProps) {
  const color = item.color || "#2f6fed";
  const w = item.w ?? 0.62;
  const d = item.d ?? 0.44;
  const h = item.h ?? 0.16;
  const g = faces({ x: item.x, y: item.y, z: item.z ?? 0, w, d, h }, unit);
  return (
    <g>
      <polygon points={points(g.left)} fill={shade(color, -0.28)} stroke={shade(color, -0.38)} strokeWidth="0.6" />
      <polygon points={points(g.right)} fill={shade(color, -0.46)} stroke={shade(color, -0.54)} strokeWidth="0.6" />
      <polygon points={points(g.top)} fill={shade(color, 0.24)} stroke={shade(color, 0.08)} strokeWidth="0.6" />
      <polygon points={points(g.top)} fill={`url(#${uid}-shine)`} opacity="0.3" pointerEvents="none" />
      {active && (
        <circle cx={g.center.x} cy={g.center.y} r={3} fill={readableOn(color)} className="dg-token-dot" />
      )}
      {item.label && (
        <text
          x={g.center.x}
          y={g.center.y + 3}
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill={readableOn(shade(color, 0.24))}
          pointerEvents="none"
        >
          {wrap(item.label, 10, 1)[0]}
        </text>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Gate — a checkpoint arch                                            */
/* ------------------------------------------------------------------ */

function GateShape({ item, unit, active }: ShapeProps) {
  const color = item.color || "#d13b6b";
  const z = item.z ?? 0;
  const h = item.h ?? 2;
  const d = item.d ?? 2;
  const thick = 0.2;
  const post = (py: number) =>
    faces({ x: item.x, y: py, z, w: thick, d: thick, h }, unit);
  const leftPost = post(item.y);
  const rightPost = post(item.y + d - thick);
  const lintel = faces(
    { x: item.x - 0.04, y: item.y, z: z + h - 0.28, w: thick + 0.08, d, h: 0.28 },
    unit
  );
  const barrierTop = z + h - 0.32;
  const plane = [
    project(item.x + thick / 2, item.y + thick, z + 0.08, unit),
    project(item.x + thick / 2, item.y + d - thick, z + 0.08, unit),
    project(item.x + thick / 2, item.y + d - thick, barrierTop, unit),
    project(item.x + thick / 2, item.y + thick, barrierTop, unit)
  ];
  return (
    <g>
      <polygon
        points={points(plane)}
        fill={color}
        opacity={item.open ? 0.06 : 0.3}
        stroke={color}
        strokeWidth="0.8"
        strokeDasharray={item.open ? "4 4" : undefined}
      />
      {[leftPost, rightPost].map((p, i) => (
        <g key={i}>
          <polygon points={points(p.left)} fill={shade(color, -0.22)} />
          <polygon points={points(p.right)} fill={shade(color, -0.42)} />
          <polygon points={points(p.top)} fill={shade(color, 0.18)} stroke={shade(color, 0.06)} />
        </g>
      ))}
      <polygon points={points(lintel.left)} fill={shade(color, -0.16)} />
      <polygon points={points(lintel.right)} fill={shade(color, -0.36)} />
      <polygon points={points(lintel.top)} fill={shade(color, 0.22)} stroke={shade(color, 0.08)} />
      {item.label && (
        <text
          x={lintel.center.x}
          y={lintel.center.y + 3.5}
          textAnchor="middle"
          fontSize="10"
          fontWeight="750"
          fill={readableOn(shade(color, 0.22))}
          pointerEvents="none"
        >
          {wrap(item.label, 16, 1)[0]}
        </text>
      )}
      {active && !item.open && (
        <circle cx={project(item.x + thick / 2, item.y + d / 2, z + 0.55, unit).x} cy={project(item.x + thick / 2, item.y + d / 2, z + 0.55, unit).y} r="4" fill="#fff" className="dg-token-dot" />
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Tank — a transparent vessel with a fill level                       */
/* ------------------------------------------------------------------ */

function TankShape({ item, unit, level }: ShapeProps) {
  const color = item.color || "#2f6fed";
  const z = item.z ?? 0;
  const h = item.h ?? 2.4;
  const w = item.w ?? 2.6;
  const d = item.d ?? 2;
  const bodyH = h - 0.12;
  const fillH = Math.max(0.03, Math.min(1, level)) * bodyH;

  const shell = (x: number, y: number, ww: number, dd: number, hh: number) =>
    faces({ x, y, z, w: ww, d: dd, h: hh }, unit);

  const fill = shell(item.x + 0.12, item.y + 0.12, w - 0.24, d - 0.24, fillH);
  const wallA = [
    project(item.x, item.y + d, z, unit),
    project(item.x + w, item.y + d, z, unit),
    project(item.x + w, item.y + d, z + h, unit),
    project(item.x, item.y + d, z + h, unit)
  ];
  const wallB = [
    project(item.x + w, item.y, z, unit),
    project(item.x + w, item.y + d, z, unit),
    project(item.x + w, item.y + d, z + h, unit),
    project(item.x + w, item.y, z + h, unit)
  ];
  const post = 0.1;
  const posts: [number, number][] = [
    [item.x, item.y],
    [item.x + w - post, item.y],
    [item.x, item.y + d - post],
    [item.x + w - post, item.y + d - post]
  ];
  const ticks = [0.25, 0.5, 0.75].map((t) => {
    const a = project(item.x + w, item.y + d, z + bodyH * t, unit);
    const b = project(item.x + w, item.y + d * 0.55, z + bodyH * t, unit);
    return <line key={t} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={shade(color, -0.4)} strokeWidth="0.7" opacity="0.5" />;
  });
  const rim = [
    project(item.x, item.y, z + h, unit),
    project(item.x + w, item.y, z + h, unit),
    project(item.x + w, item.y + d, z + h, unit),
    project(item.x, item.y + d, z + h, unit)
  ];

  return (
    <g>
      <polygon points={points(faces({ x: item.x, y: item.y, z, w, d, h: 0.1 }, unit).top)} fill={shade(color, -0.36)} />
      <polygon points={points(fill.left)} fill={shade(color, -0.06)} opacity="0.86" />
      <polygon points={points(fill.right)} fill={shade(color, -0.26)} opacity="0.86" />
      <polygon points={points(fill.top)} fill={shade(color, 0.28)} />
      <polygon points={points(wallA)} fill={color} opacity="0.09" stroke={shade(color, 0.34)} strokeWidth="1" />
      <polygon points={points(wallB)} fill={color} opacity="0.15" stroke={shade(color, 0.34)} strokeWidth="1" />
      <polygon points={points(rim)} fill="none" stroke={shade(color, 0.34)} strokeWidth="1.4" opacity="0.85" />
      {ticks}
      {posts.map(([px, py], i) => (
        <g key={i}>
          <polygon
            points={points(faces({ x: px, y: py, z, w: post, d: post, h }, unit).left)}
            fill={shade(color, -0.24)}
          />
          <polygon
            points={points(faces({ x: px, y: py, z, w: post, d: post, h }, unit).top)}
            fill={shade(color, 0.2)}
          />
        </g>
      ))}
      <text
        x={project(item.x + w / 2, item.y + d / 2, z + h + 0.28, unit).x}
        y={project(item.x + w / 2, item.y + d / 2, z + h + 0.28, unit).y}
        textAnchor="middle"
        fontSize="11"
        fontWeight="750"
        fill="var(--ink, #1d1e20)"
        pointerEvents="none"
      >
        {item.label}
      </text>
      {(() => {
        const a = project(item.x, item.y + d, z + fillH, unit);
        const b = project(item.x + w, item.y + d, z + fillH, unit);
        return (
          <g>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={shade(color, 0.5)} strokeWidth="1" strokeDasharray="3 3" opacity="0.9" />
            <text x={b.x + 3} y={b.y + 3} fontSize="8.5" fontWeight="700" fill="var(--ink-2, #444)" pointerEvents="none">
              {Math.round(level * 100)}%
            </text>
          </g>
        );
      })()}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Sign — a floating callout board                                     */
/* ------------------------------------------------------------------ */

function SignShape({ item, unit }: ShapeProps) {
  const color = item.color || "#6b7280";
  const z = item.z ?? 0;
  const base = project(item.x, item.y, z, unit);
  const top = project(item.x, item.y, z + (item.h ?? 1.4), unit);
  const lines = wrap(item.label || "", 24, 2);
  const width = Math.max(66, Math.min(212, (item.label || "").length * 6.9));
  const height = 24 + lines.length * 13.5;
  const left = item.signAnchor === "left";
  const boardX = left ? top.x - width : top.x - width / 2;
  const textX = boardX + width / 2;
  return (
    <g>
      <line x1={base.x} y1={base.y} x2={top.x} y2={top.y} stroke={shade(color, -0.2)} strokeWidth="2.2" />
      <circle cx={base.x} cy={base.y} r="2.6" fill={shade(color, -0.1)} />
      <g>
        <rect
          x={boardX}
          y={top.y - height + 4}
          width={width}
          height={height}
          rx="6"
          fill="var(--surface, #fff)"
          stroke={shade(color, 0.1)}
          strokeWidth="1"
          opacity="0.96"
        />
        <rect x={boardX} y={top.y - height + 4} width={width} height="3" rx="1.5" fill={color} />
        <text
          x={textX}
          y={top.y - height + 20}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="var(--ink, #1d1e20)"
          pointerEvents="none"
        >
          {lines.map((l, i) => (
            <tspan key={i} x={textX} dy={i === 0 ? 0 : 12}>
              {l}
            </tspan>
          ))}
        </text>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Belt — conveyor strip                                               */
/* ------------------------------------------------------------------ */

function BeltShape({ item, unit }: ShapeProps) {
  const color = item.color || "#8b8478";
  const z = item.z ?? 0;
  const w = item.w ?? 4;
  const d = item.d ?? 1.3;
  const h = item.h ?? 0.16;
  const g = faces({ x: item.x, y: item.y, z, w, d, h }, unit);
  const stripes: React.ReactNode[] = [];
  const count = Math.max(3, Math.floor(w / 0.55));
  for (let i = 1; i < count; i++) {
    const x = item.x + (w * i) / count;
    const a = project(x, item.y + 0.08, z + h + 0.005, unit);
    const b = project(x, item.y + d - 0.08, z + h + 0.005, unit);
    stripes.push(<line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={shade(color, 0.3)} strokeWidth="0.8" opacity="0.5" />);
  }
  const roller = (cx: number) => {
    const c = project(cx, item.y + d / 2, z + h, unit);
    return (
      <g key={cx}>
        <ellipse cx={c.x} cy={c.y} rx={0.24 * 1.2247 * unit} ry={0.24 * 0.7071 * unit} fill={shade(color, 0.24)} stroke={shade(color, -0.1)} strokeWidth="0.7" />
      </g>
    );
  };
  return (
    <g>
      <polygon points={points(g.left)} fill={shade(color, -0.28)} />
      <polygon points={points(g.right)} fill={shade(color, -0.44)} />
      <polygon points={points(g.top)} fill={shade(color, 0.18)} stroke={shade(color, -0.05)} strokeWidth="0.7" />
      {stripes}
      {roller(item.x + 0.16)}
      {roller(item.x + w - 0.16)}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Ring — ground loop with a direction arrow                           */
/* ------------------------------------------------------------------ */

function RingShape({ item, unit }: ShapeProps) {
  const color = item.color || "#e0564a";
  const z = item.z ?? 0.02;
  const r = (item.w ?? 6) / 2;
  const cxw = item.x + r;
  const cyw = item.y + r;
  const pts: string[] = [];
  const n = 56;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const p = project(cxw + Math.cos(t) * r, cyw + Math.sin(t) * r, z, unit);
    pts.push(`${p.x},${p.y}`);
  }
  // arrow head near the front of the loop
  const t = Math.PI * 0.18;
  const p0 = project(cxw + Math.cos(t) * r, cyw + Math.sin(t) * r, z, unit);
  const p1 = project(cxw + Math.cos(t + 0.05) * r, cyw + Math.sin(t + 0.05) * r, z, unit);
  const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const a1 = ang + Math.PI * 0.8;
  const a2 = ang - Math.PI * 0.8;
  return (
    <g>
      <polygon
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeDasharray="7 7"
        opacity="0.7"
        className="dg-ring"
      />
      <polygon
        points={`${p0.x},${p0.y} ${p0.x + Math.cos(a1) * 9},${p0.y + Math.sin(a1) * 9} ${p0.x + Math.cos(a2) * 9},${p0.y + Math.sin(a2) * 9}`}
        fill={color}
        opacity="0.7"
      />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Cage — a containment fence                                          */
/* ------------------------------------------------------------------ */

function CageShape({ item, unit }: ShapeProps) {
  const color = item.color || "#d13b6b";
  const z = item.z ?? 0;
  const h = item.h ?? 2.1;
  const w = item.w ?? 4;
  const d = item.d ?? 3.4;
  const post = 0.09;
  const corners: [number, number][] = [
    [item.x, item.y],
    [item.x + w - post, item.y],
    [item.x, item.y + d - post],
    [item.x + w - post, item.y + d - post],
    [item.x + w / 2, item.y],
    [item.x + w / 2, item.y + d - post],
    [item.x, item.y + d / 2],
    [item.x + w - post, item.y + d / 2]
  ];
  const rails: React.ReactNode[] = [];
  const rail = (a: Pt, b: Pt, key: string) => {
    rails.push(
      <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={shade(color, -0.1)} strokeWidth="1.1" opacity="0.7" />
    );
  };
  const p = (x: number, y: number, zz: number) => project(x, y, zz, unit);
  const zTop = z + h;
  for (const zz of [zTop, z + h * 0.5]) {
    rail(p(item.x, item.y, zz), p(item.x + w, item.y, zz), `n${zz}`);
    rail(p(item.x + w, item.y, zz), p(item.x + w, item.y + d, zz), `e${zz}`);
    rail(p(item.x + w, item.y + d, zz), p(item.x, item.y + d, zz), `s${zz}`);
    rail(p(item.x, item.y + d, zz), p(item.x, item.y, zz), `w${zz}`);
  }
  const bars: React.ReactNode[] = [];
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const a = p(item.x + w * t, item.y + d, z);
    const b = p(item.x + w * t, item.y + d, zTop);
    bars.push(<line key={`b${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth="0.6" opacity="0.32" />);
    const c = p(item.x + w, item.y + d * t, z);
    const e = p(item.x + w, item.y + d * t, zTop);
    bars.push(<line key={`c${i}`} x1={c.x} y1={c.y} x2={e.x} y2={e.y} stroke={color} strokeWidth="0.6" opacity="0.32" />);
  }
  const wall = [
    p(item.x, item.y + d, z),
    p(item.x + w, item.y + d, z),
    p(item.x + w, item.y + d, zTop),
    p(item.x, item.y + d, zTop)
  ];
  return (
    <g>
      <polygon points={points(wall)} fill={color} opacity="0.05" />
      {bars}
      {rails}
      {corners.map(([x, y], i) => (
        <g key={i}>
          <polygon points={points(faces({ x, y, z, w: post, d: post, h }, unit).left)} fill={shade(color, -0.34)} />
          <polygon points={points(faces({ x, y, z, w: post, d: post, h }, unit).top)} fill={shade(color, 0.12)} />
        </g>
      ))}
    </g>
  );
}

type Pt = { x: number; y: number };

/* ------------------------------------------------------------------ */
/* Pad — a raised platform                                             */
/* ------------------------------------------------------------------ */

function PadShape({ item, unit }: ShapeProps) {
  const color = item.color || "#c9c4b8";
  const g = faces({ x: item.x, y: item.y, z: item.z ?? 0, w: item.w ?? 4, d: item.d ?? 4, h: item.h ?? 0.12 }, unit);
  return (
    <g>
      <polygon points={points(g.left)} fill={shade(color, -0.24)} />
      <polygon points={points(g.right)} fill={shade(color, -0.38)} />
      <polygon points={points(g.top)} fill={shade(color, 0.06)} stroke={shade(color, -0.16)} strokeWidth="0.7" />
    </g>
  );
}

/* ------------------------------------------------------------------ */

export function DiagramShape(props: ShapeProps) {
  switch (props.item.type) {
    case "disc":
      return <DiscShape {...props} />;
    case "token":
      return <TokenShape {...props} />;
    case "gate":
      return <GateShape {...props} />;
    case "tank":
      return <TankShape {...props} />;
    case "sign":
      return <SignShape {...props} />;
    case "belt":
      return <BeltShape {...props} />;
    case "ring":
      return <RingShape {...props} />;
    case "cage":
      return <CageShape {...props} />;
    case "pad":
      return <PadShape {...props} />;
    case "slab":
    case "box":
    default:
      return <BoxShape {...props} />;
  }
}

/* ------------------------------------------------------------------ */
/* Ground platform                                                     */
/* ------------------------------------------------------------------ */

export function Ground({ x, y, w, d, unit, color = "#c9c4b8" }: { x: number; y: number; w: number; d: number; unit: number; color?: string }) {
  const g = faces({ x, y, z: -0.14, w, d, h: 0.14 }, unit);
  const lines: React.ReactNode[] = [];
  const cols = Math.max(4, Math.round(w));
  for (let i = 1; i < cols; i++) {
    const gx = x + (w * i) / cols;
    const a = project(gx, y, 0, unit);
    const b = project(gx, y + d, 0, unit);
    lines.push(<line key={`gx${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
  }
  const rows = Math.max(4, Math.round(d));
  for (let i = 1; i < rows; i++) {
    const gy = y + (d * i) / rows;
    const a = project(x, gy, 0, unit);
    const b = project(x + w, gy, 0, unit);
    lines.push(<line key={`gy${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
  }
  return (
    <g>
      <polygon points={points(g.left)} fill={shade(color, -0.3)} opacity="0.9" />
      <polygon points={points(g.right)} fill={shade(color, -0.44)} opacity="0.9" />
      <polygon points={points(g.top)} fill={shade(color, 0.04)} />
      <polygon points={points(g.top)} fill={`url(#iso-shine)`} opacity="0.18" />
      <g stroke={shade(color, -0.3)} strokeWidth="0.6" opacity="0.35">
        {lines}
      </g>
    </g>
  );
}
