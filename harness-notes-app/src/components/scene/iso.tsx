import React from "react";

/* ------------------------------------------------------------------ */
/* Isometric projection.                                               */
/* World units: x = column, y = row (one cell = 1), z = height in px.  */
/* ------------------------------------------------------------------ */

export const TW = 104; // tile width in px
export const TH = 52; // tile height in px

export function P(x: number, y: number, z = 0): [number, number] {
  return [((x - y) * TW) / 2, ((x + y) * TH) / 2 - z];
}

export const pts = (list: [number, number][]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

/* ------------------------------ colour ------------------------------ */

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function shade(hex: string, amt: number) {
  // amt -1..1 ; negative darkens, positive lightens
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt >= 0) {
    r += (255 - r) * amt;
    g += (255 - g) * amt;
    b += (255 - b) * amt;
  } else {
    r *= 1 + amt;
    g *= 1 + amt;
    b *= 1 + amt;
  }
  return `#${((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).slice(1)}`;
}

/* ---------------------------- primitives ---------------------------- */
/* All primitives are positioned relative to the actor origin (0,0,0). */

interface BoxProps {
  x?: number;
  y?: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  color: string;
  top?: string;
  stroke?: string;
  opacity?: number;
  className?: string;
}

/** Axis-aligned box centred on (x, y), standing on z. Only the three visible faces are drawn. */
export function Box({ x = 0, y = 0, z = 0, w, d, h, color, top, stroke, opacity, className }: BoxProps) {
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const y0 = y - d / 2;
  const y1 = y + d / 2;
  const z1 = z + h;
  const s = stroke ?? shade(color, -0.35);
  const topFace = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
  const right = [P(x1, y0, z), P(x1, y1, z), P(x1, y1, z1), P(x1, y0, z1)];
  const left = [P(x0, y1, z), P(x1, y1, z), P(x1, y1, z1), P(x0, y1, z1)];
  return (
    <g opacity={opacity} className={className} strokeLinejoin="round">
      {h > 0 && <polygon points={pts(left)} fill={color} stroke={s} strokeWidth={0.8} />}
      {h > 0 && <polygon points={pts(right)} fill={shade(color, -0.2)} stroke={s} strokeWidth={0.8} />}
      <polygon points={pts(topFace)} fill={top ?? shade(color, 0.22)} stroke={s} strokeWidth={0.8} />
    </g>
  );
}

/** Vertical cylinder centred on (x, y). r is in cell units. */
export function Cyl({
  x = 0,
  y = 0,
  z = 0,
  r,
  h,
  color,
  top,
  opacity
}: {
  x?: number;
  y?: number;
  z?: number;
  r: number;
  h: number;
  color: string;
  top?: string;
  opacity?: number;
}) {
  const [cx, cyBottom] = P(x, y, z);
  const cyTop = cyBottom - h;
  const rx = r * (TW / 2) * Math.SQRT2;
  const ry = r * (TH / 2) * Math.SQRT2;
  const s = shade(color, -0.35);
  return (
    <g opacity={opacity}>
      <path
        d={`M ${cx - rx} ${cyTop} L ${cx - rx} ${cyBottom} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cyBottom} L ${cx + rx} ${cyTop} Z`}
        fill={color}
        stroke={s}
        strokeWidth={0.8}
      />
      <path
        d={`M ${cx} ${cyBottom + ry} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cyBottom} L ${cx + rx} ${cyTop} L ${cx} ${cyTop} Z`}
        fill={shade(color, -0.18)}
        opacity={0.55}
      />
      <ellipse cx={cx} cy={cyTop} rx={rx} ry={ry} fill={top ?? shade(color, 0.22)} stroke={s} strokeWidth={0.8} />
    </g>
  );
}

/** A flat panel standing upright, facing +y (towards lower-left of screen). */
export function PanelY({
  x = 0,
  y = 0,
  z = 0,
  w,
  h,
  color,
  children
}: {
  x?: number;
  y?: number;
  z?: number;
  w: number;
  h: number;
  color: string;
  children?: React.ReactNode;
}) {
  const quad = [P(x - w / 2, y, z), P(x + w / 2, y, z), P(x + w / 2, y, z + h), P(x - w / 2, y, z + h)];
  return (
    <g>
      <polygon points={pts(quad)} fill={color} stroke={shade(color, -0.35)} strokeWidth={0.8} />
      {children}
    </g>
  );
}

/** A flat panel standing upright, facing +x (towards lower-right of screen). */
export function PanelX({
  x = 0,
  y = 0,
  z = 0,
  d,
  h,
  color
}: {
  x?: number;
  y?: number;
  z?: number;
  d: number;
  h: number;
  color: string;
}) {
  const quad = [P(x, y - d / 2, z), P(x, y + d / 2, z), P(x, y + d / 2, z + h), P(x, y - d / 2, z + h)];
  return <polygon points={pts(quad)} fill={color} stroke={shade(color, -0.35)} strokeWidth={0.8} />;
}

/** Lays content onto the +y facing wall at (x, y, z). Content x → world +x, content y → screen down. */
export function faceY(x: number, y: number, z: number) {
  const [ox, oy] = P(x, y, z);
  return `matrix(0.894 0.447 0 1 ${ox.toFixed(1)} ${oy.toFixed(1)})`;
}

/** Lays content onto the +x facing wall at (x, y, z). Content x → world −y (reads left to right), y → down. */
export function faceX(x: number, y: number, z: number) {
  const [ox, oy] = P(x, y, z);
  return `matrix(0.894 -0.447 0 1 ${ox.toFixed(1)} ${oy.toFixed(1)})`;
}

/** Lays content flat on the floor at (x, y, z). Content x → world x, content y → world y. 1 content px = s screen px along the axis. */
export function floor(x: number, y: number, z = 0, s = 1) {
  const [ox, oy] = P(x, y, z);
  return `matrix(${(0.894 * s).toFixed(3)} ${(0.447 * s).toFixed(3)} ${(-0.894 * s).toFixed(3)} ${(0.447 * s).toFixed(3)} ${ox.toFixed(1)} ${oy.toFixed(1)})`;
}

/** One world cell along an axis, in screen px. */
export const CELL = Math.hypot(TW / 2, TH / 2);

/** Simple sphere-ish ball (screen-space circle with gradient). */
export function Ball({ x = 0, y = 0, z = 0, r, color, id }: { x?: number; y?: number; z?: number; r: number; color: string; id: string }) {
  const [cx, cy] = P(x, y, z);
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={shade(color, 0.55)} />
          <stop offset="60%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, -0.35)} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy - r} r={r} fill={`url(#${id})`} stroke={shade(color, -0.4)} strokeWidth={0.6} />
    </g>
  );
}
