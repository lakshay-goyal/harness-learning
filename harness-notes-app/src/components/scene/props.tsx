import React from "react";
import type { ActorState, PropKind } from "./types";
import { Ball, Box, CELL, Cyl, P, PanelY, faceX, faceY, floor, pts, shade } from "./iso";

/* ------------------------------------------------------------------ */
/* Palette: one hue per family so the eye groups objects by role.      */
/* ------------------------------------------------------------------ */

export const PAL = {
  person: "#e8704f",
  brain: "#7c5cff",
  harness: "#3d72e6",
  helper: "#3fa06a",
  data: "#14a3a3",
  action: "#e38b2c",
  safety: "#d63f6c",
  time: "#d4a02f",
  slate: "#5d6b80",
  dark: "#2a2f37",
  paper: "#f7f3ea",
  wood: "#c9a27a",
  glass: "#a9dcff",
  good: "#2f9e6e",
  bad: "#d64545"
};

export const PROP_FAMILY: Record<PropKind, { family: string; color: string; label: string }> = {
  user: { family: "People", color: PAL.person, label: "Person" },
  agent: { family: "Agents", color: PAL.harness, label: "Coding agent" },
  harness: { family: "Agents", color: PAL.harness, label: "Harness" },
  helper: { family: "Agents", color: PAL.helper, label: "Helper agent" },
  router: { family: "Agents", color: PAL.harness, label: "Router" },
  server: { family: "Agents", color: PAL.slate, label: "Server" },
  model: { family: "AI", color: PAL.brain, label: "AI model" },
  provider: { family: "AI", color: PAL.brain, label: "AI provider" },
  screen: { family: "Interfaces", color: PAL.slate, label: "App window" },
  terminal: { family: "Actions", color: PAL.dark, label: "Terminal" },
  tool: { family: "Actions", color: PAL.action, label: "Tool" },
  editor: { family: "Actions", color: PAL.action, label: "Editor" },
  search: { family: "Actions", color: PAL.action, label: "Search" },
  network: { family: "Actions", color: PAL.data, label: "Internet" },
  plugin: { family: "Actions", color: "#9b59d0", label: "Plugin" },
  file: { family: "Data", color: PAL.paper, label: "File" },
  folder: { family: "Data", color: "#e2b04a", label: "Folder" },
  database: { family: "Data", color: PAL.data, label: "Database" },
  log: { family: "Data", color: "#8a6a4a", label: "Log book" },
  queue: { family: "Data", color: PAL.data, label: "Queue" },
  message: { family: "Data", color: PAL.data, label: "Message" },
  prompt: { family: "Data", color: PAL.wood, label: "Instructions" },
  book: { family: "Data", color: "#2f7d63", label: "Book" },
  checklist: { family: "Data", color: PAL.paper, label: "Checklist" },
  context: { family: "Memory", color: PAL.data, label: "Context window" },
  compressor: { family: "Memory", color: PAL.slate, label: "Compressor" },
  cache: { family: "Memory", color: "#0e8fa0", label: "Cache" },
  budget: { family: "Limits", color: PAL.time, label: "Budget" },
  clock: { family: "Limits", color: PAL.time, label: "Timer" },
  shield: { family: "Safety", color: PAL.safety, label: "Shield" },
  gate: { family: "Safety", color: PAL.safety, label: "Gate" },
  lock: { family: "Safety", color: PAL.time, label: "Lock" },
  sandbox: { family: "Safety", color: PAL.glass, label: "Sandbox" },
  key: { family: "Safety", color: PAL.time, label: "Key" },
  alarm: { family: "Safety", color: PAL.bad, label: "Alarm" },
  branch: { family: "History", color: "#4f8a3c", label: "Branches" },
  camera: { family: "History", color: PAL.dark, label: "Snapshot" },
  trash: { family: "History", color: PAL.slate, label: "Bin" }
};

export interface PropArgs {
  state: ActorState;
  level: number;
  uid: string;
  busy: boolean;
}

/* ------------------------------ helpers ------------------------------ */

const at = (z: number) => P(0, 0, z);

function Lines({ n, w, gap = 6, color = "#b9b2a2", x = 0, y = 0, widths }: { n: number; w: number; gap?: number; color?: string; x?: number; y?: number; widths?: number[] }) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <line key={i} x1={x} y1={y + i * gap} x2={x + (widths?.[i] ?? (i % 3 === 2 ? w * 0.6 : w))} y2={y + i * gap} stroke={color} strokeWidth={2} strokeLinecap="round" />
      ))}
    </g>
  );
}

function Shadow({ r = 0.36 }: { r?: number }) {
  const [cx, cy] = at(0);
  return <ellipse cx={cx} cy={cy} rx={r * CELL * 1.2} ry={r * CELL * 0.6} fill="#000" opacity={0.1} />;
}

/* ------------------------------ the props ------------------------------ */

function User({ uid }: PropArgs) {
  const [, hy] = P(-0.12, -0.1, 45);
  return (
    <g>
      {/* small desk + laptop */}
      <Box x={0.16} y={0.14} w={0.36} d={0.26} h={16} color={PAL.wood} />
      <Box x={0.16} y={0.14} z={16} w={0.24} d={0.18} h={2} color="#cfd5de" />
      <g transform={faceX(0.28, 0.23, 18)}>
        <rect x={0} y={-16} width={20} height={16} rx={1.5} fill="#2b3442" stroke="#151a22" strokeWidth={0.8} />
        <rect x={3} y={-13} width={14} height={10} fill="#7fb4ff" opacity={0.85} />
      </g>
      {/* body */}
      <Cyl x={-0.12} y={-0.1} r={0.12} h={30} color={PAL.person} />
      <Cyl x={-0.12} y={-0.1} z={30} r={0.07} h={4} color="#f2c9a5" />
      <Ball x={-0.12} y={-0.1} z={34} r={11} color="#f2c9a5" id={`${uid}-head`} />
      <path d={`M ${P(-0.12, -0.1, 0)[0] - 11} ${hy - 9} a 11 11 0 0 1 22 0 q -11 -6 -22 0 z`} fill="#4a3426" />
    </g>
  );
}

function Robot({ uid, scale = 1, color, busy }: PropArgs & { scale?: number; color: string }) {
  const s = scale;
  const [ex, ey] = P(0, 0.12 * s, 0);
  return (
    <g>
      <Box w={0.34 * s} d={0.28 * s} h={24 * s} color={color} />
      <Box z={24 * s} w={0.2 * s} d={0.18 * s} h={3 * s} color={shade(color, -0.3)} />
      <Box z={27 * s} w={0.32 * s} d={0.28 * s} h={18 * s} color={shade(color, 0.15)} />
      <g transform={faceY(-0.12 * s, 0.14 * s, 27 * s + 14 * s)}>
        <rect x={0} y={0} width={19 * s} height={9 * s} rx={4 * s} fill="#10213f" />
        <circle cx={5 * s} cy={4.5 * s} r={2.2 * s} fill="#8ff0ff" className={busy ? "sc-blink" : ""} />
        <circle cx={14 * s} cy={4.5 * s} r={2.2 * s} fill="#8ff0ff" className={busy ? "sc-blink" : ""} />
      </g>
      <line x1={P(0, 0, 45 * s)[0]} y1={P(0, 0, 45 * s)[1]} x2={P(0, 0, 54 * s)[0]} y2={P(0, 0, 54 * s)[1]} stroke={shade(color, -0.4)} strokeWidth={1.6} />
      <Ball z={52 * s} r={3.6 * s} color={PAL.time} id={`${uid}-ant`} />
      <g transform={faceY(-0.1 * s, 0.14 * s, 18 * s)} opacity={0.8}>
        <rect x={0} y={0} width={16 * s} height={5 * s} rx={2} fill={shade(color, 0.45)} />
      </g>
      <circle cx={ex} cy={ey} r={0} />
    </g>
  );
}

function Harness({ busy }: PropArgs) {
  const c = PAL.harness;
  return (
    <g>
      <Box w={0.56} d={0.56} h={30} color={c} />
      <Box z={30} w={0.4} d={0.4} h={4} color={shade(c, -0.25)} />
      {/* gear on top */}
      <g transform={floor(0, 0, 34, 1)}>
        <g className={busy ? "sc-spin" : "sc-spin-slow"}>
          <Gear r={13} teeth={8} color={PAL.time} />
        </g>
      </g>
      {/* status lights on the front walls */}
      <g transform={faceY(-0.22, 0.28, 22)}>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={6 + i * 9} cy={0} r={2.4} fill={i === 1 ? "#ffd166" : "#7ef0b0"} className={busy ? "sc-blink" : ""} style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </g>
      <g transform={faceX(0.28, 0.2, 22)}>
        <rect x={2} y={-4} width={22} height={10} rx={2} fill={shade(c, -0.45)} />
        <path d="M 5 1 l 4 0 l 2 -3 l 3 6 l 2 -3 l 4 0" stroke="#7ef0b0" strokeWidth={1.2} fill="none" />
      </g>
    </g>
  );
}

function Gear({ r, teeth, color }: { r: number; teeth: number; color: string }) {
  const parts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.78;
    parts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return (
    <g>
      <polygon points={parts.join(" ")} fill={color} stroke={shade(color, -0.4)} strokeWidth={0.8} />
      <circle r={r * 0.32} fill={shade(color, -0.45)} />
    </g>
  );
}

function Model({ busy, uid }: PropArgs) {
  const pins: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const o = -0.18 + i * 0.12;
    pins.push(<Box key={`a${i}`} x={o} y={0.3} w={0.05} d={0.06} h={3} color="#c8ccd3" />);
    pins.push(<Box key={`b${i}`} x={0.3} y={o} w={0.06} d={0.05} h={3} color="#c8ccd3" />);
  }
  return (
    <g>
      {pins}
      <Box w={0.54} d={0.54} h={9} color={PAL.dark} />
      <Box z={9} w={0.3} d={0.3} h={7} color={PAL.brain} top={shade(PAL.brain, 0.35)} />
      <g transform={floor(0, 0, 16.2, 1)}>
        <text x={0} y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff" fontFamily="var(--sans)">AI</text>
      </g>
      <g className={busy ? "sc-glow-fast" : "sc-glow"}>
        <ellipse cx={at(18)[0]} cy={at(18)[1]} rx={30} ry={15} fill={PAL.brain} opacity={0.18} />
      </g>
      <g className="sc-float">
        <Sparkle x={P(0.12, -0.1, 40)[0]} y={P(0.12, -0.1, 40)[1]} s={7} color={shade(PAL.brain, 0.3)} />
        <Sparkle x={P(-0.14, 0.05, 30)[0]} y={P(-0.14, 0.05, 30)[1]} s={4.5} color={shade(PAL.brain, 0.5)} />
      </g>
      <defs>
        <linearGradient id={`${uid}-g`} />
      </defs>
    </g>
  );
}

function Sparkle({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return <path d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill={color} />;
}

function Provider({ uid, busy }: PropArgs) {
  const c = "#3a3550";
  const [cx, cy] = at(64);
  return (
    <g>
      <Box w={0.4} d={0.4} h={46} color={c} />
      <g transform={faceY(-0.18, 0.2, 40)}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={2} y={i * 9} width={17} height={6} rx={1} fill={shade(c, -0.35)} />
            <circle cx={5} cy={i * 9 + 3} r={1.4} fill={i === 1 && busy ? "#ffd166" : "#9f8bff"} className={busy ? "sc-blink" : ""} style={{ animationDelay: `${i * 0.15}s` }} />
          </g>
        ))}
      </g>
      <g transform={faceX(0.2, 0.18, 40)}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={2} y={i * 9} width={17} height={6} rx={1} fill={shade(c, -0.25)} />
        ))}
      </g>
      <g className="sc-float">
        <g transform={`translate(${cx} ${cy})`}>
          <path d="M -26 6 a 10 10 0 0 1 4 -18 a 14 14 0 0 1 26 -4 a 11 11 0 0 1 18 10 a 8 8 0 0 1 -2 12 z" fill="#fff" stroke={PAL.brain} strokeWidth={1.4} />
          <circle cx={-2} cy={-2} r={3} fill={PAL.brain} />
          <circle cx={8} cy={-2} r={3} fill={PAL.brain} opacity={0.6} />
        </g>
      </g>
      <defs>
        <linearGradient id={`${uid}-p`} />
      </defs>
    </g>
  );
}

function Router({ busy }: PropArgs) {
  const c = PAL.harness;
  return (
    <g>
      <Box w={0.46} d={0.46} h={16} color={shade(c, -0.1)} />
      <g transform={floor(0, 0, 16, 1)}>
        <g className={busy ? "sc-pulse" : ""}>
          <path d="M -12 0 L 2 0 M 2 0 L 12 -9 M 2 0 L 12 9 M 2 0 L 14 0" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <circle cx={-12} cy={0} r={3} fill={PAL.time} />
        </g>
      </g>
    </g>
  );
}

function Server({ busy }: PropArgs) {
  const c = PAL.slate;
  return (
    <g>
      <Box w={0.3} d={0.4} h={56} color={c} />
      <g transform={faceY(-0.13, 0.2, 52)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={1} y={i * 10} width={14} height={6} rx={1} fill={shade(c, -0.4)} />
            <circle cx={12} cy={i * 10 + 3} r={1.4} fill={i % 2 ? "#7ef0b0" : "#ffd166"} className={busy ? "sc-blink" : ""} style={{ animationDelay: `${i * 0.12}s` }} />
          </g>
        ))}
      </g>
    </g>
  );
}

function Screen({ busy }: PropArgs) {
  return (
    <g>
      <Box w={0.28} d={0.18} h={4} color="#9aa3af" />
      <Box z={4} w={0.05} d={0.05} h={10} color="#9aa3af" />
      <PanelY x={0} y={0.02} z={12} w={0.62} h={42} color="#f4f6fa" />
      <g transform={faceY(-0.29, 0.02, 12 + 40)}>
        <rect x={0} y={0} width={60} height={7} fill={PAL.harness} />
        <circle cx={4} cy={3.5} r={1.5} fill="#ff6b6b" />
        <circle cx={9} cy={3.5} r={1.5} fill="#ffd166" />
        <circle cx={14} cy={3.5} r={1.5} fill="#7ef0b0" />
        <rect x={4} y={11} width={14} height={24} rx={1.5} fill="#e3e8f2" />
        <Lines n={4} w={34} x={22} y={14} gap={6} color={busy ? "#7aa2ff" : "#c3cad6"} />
      </g>
    </g>
  );
}

function Terminal({ busy }: PropArgs) {
  return (
    <g>
      <Box w={0.3} d={0.2} h={4} color="#6b7280" />
      <Box z={4} w={0.06} d={0.06} h={8} color="#6b7280" />
      <Box z={12} y={-0.02} w={0.62} d={0.08} h={40} color="#1f242c" />
      <g transform={faceY(-0.27, 0.02, 12 + 37)}>
        <rect x={0} y={0} width={52} height={34} rx={2} fill="#0c1016" />
        <text x={4} y={12} fontSize={10} fontWeight={700} fill="#7ef0b0" fontFamily="var(--mono)">
          &gt;_
        </text>
        <rect x={20} y={5} width={22} height={3} rx={1} fill="#3b5" opacity={0.5} />
        <rect x={4} y={18} width={34} height={3} rx={1} fill="#7ef0b0" opacity={0.35} />
        <rect x={4} y={25} width={24} height={3} rx={1} fill="#7ef0b0" opacity={0.35} className={busy ? "sc-blink" : ""} />
      </g>
    </g>
  );
}

function Tool({ busy }: PropArgs) {
  const c = PAL.action;
  const [a1, b1] = P(-0.12, 0, 26);
  const [a2, b2] = P(0.12, 0, 26);
  const [m1, m2] = P(0, 0, 34);
  return (
    <g className={busy ? "sc-jiggle" : ""}>
      <Box w={0.54} d={0.34} h={22} color={c} />
      <Box z={22} w={0.56} d={0.36} h={4} color={shade(c, -0.15)} />
      <path d={`M ${a1} ${b1} Q ${m1} ${m2 - 8} ${a2} ${b2}`} stroke="#3a2a1a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <g transform={faceY(-0.08, 0.17, 14)}>
        <rect x={0} y={-3} width={14} height={6} rx={1} fill="#fff" opacity={0.85} />
      </g>
      {/* wrench sticking out */}
      <g transform={`translate(${P(0.2, -0.05, 30)[0]} ${P(0.2, -0.05, 30)[1]}) rotate(-35)`}>
        <rect x={-2} y={-16} width={4} height={18} rx={1.5} fill="#9aa3af" />
        <path d="M -6 -16 a 6 6 0 1 1 12 0 l -3 0 l 0 -3 l -6 0 l 0 3 z" fill="#9aa3af" />
      </g>
    </g>
  );
}

function Editor({ busy }: PropArgs) {
  return (
    <g>
      <Box w={0.46} d={0.58} h={3} color={PAL.paper} top="#fffdf7" />
      <g transform={floor(-0.19, -0.24, 3.2, 1)}>
        <rect x={2} y={4} width={16} height={3} fill="#c3bcae" />
        <rect x={2} y={10} width={20} height={3} fill="#f2a3a3" />
        <rect x={2} y={16} width={20} height={3} fill="#a6dfb8" />
        <rect x={2} y={22} width={12} height={3} fill="#c3bcae" />
      </g>
      <g className={busy ? "sc-write" : ""}>
        <g transform={`translate(${P(0.08, 0.04, 6)[0]} ${P(0.08, 0.04, 6)[1]}) rotate(-58)`}>
          <rect x={0} y={-3.5} width={38} height={7} rx={1} fill={PAL.time} stroke={shade(PAL.time, -0.4)} strokeWidth={0.8} />
          <rect x={30} y={-3.5} width={8} height={7} fill="#f19aa5" />
          <path d="M 0 -3.5 L -8 0 L 0 3.5 Z" fill="#f3d9b0" stroke={shade(PAL.time, -0.4)} strokeWidth={0.6} />
          <path d="M -5 -1.2 L -8 0 L -5 1.2 Z" fill="#333" />
        </g>
      </g>
    </g>
  );
}

function Search({ busy }: PropArgs) {
  const [cx, cy] = at(40);
  const [bx, by] = at(4);
  return (
    <g className={busy ? "sc-scan" : ""}>
      <Cyl r={0.12} h={4} color="#8b93a1" />
      <line x1={bx} y1={by} x2={cx + 10} y2={cy + 12} stroke="#5b4636" strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={17} fill={PAL.glass} fillOpacity={0.35} stroke={PAL.action} strokeWidth={5} />
      <path d={`M ${cx - 9} ${cy - 5} a 10 10 0 0 1 8 -6`} stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.9} />
    </g>
  );
}

function Network({ uid, busy }: PropArgs) {
  const [cx, cy] = at(26);
  return (
    <g>
      <Cyl r={0.1} h={6} color="#8b93a1" />
      <g className={busy ? "sc-spin-globe" : ""}>
        <circle cx={cx} cy={cy} r={21} fill={`url(#${uid}-gl)`} stroke={shade(PAL.data, -0.4)} strokeWidth={0.8} />
        <ellipse cx={cx} cy={cy} rx={9} ry={21} fill="none" stroke="#fff" strokeWidth={1.1} opacity={0.7} />
        <ellipse cx={cx} cy={cy} rx={21} ry={7} fill="none" stroke="#fff" strokeWidth={1.1} opacity={0.7} />
        <line x1={cx} y1={cy - 21} x2={cx} y2={cy + 21} stroke="#fff" strokeWidth={1.1} opacity={0.7} />
      </g>
      <defs>
        <radialGradient id={`${uid}-gl`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={shade(PAL.data, 0.5)} />
          <stop offset="100%" stopColor={shade(PAL.data, -0.25)} />
        </radialGradient>
      </defs>
    </g>
  );
}

function Plugin({ busy }: PropArgs) {
  const c = "#9b59d0";
  return (
    <g className={busy ? "sc-bob" : ""}>
      <Box w={0.44} d={0.44} h={14} color={c} />
      <Cyl x={0.27} y={0} r={0.08} h={14} color={c} />
      <Cyl x={0} y={0.27} r={0.08} h={14} color={c} />
      <Cyl x={0} y={0} z={14} r={0.08} h={6} color={shade(c, 0.1)} />
    </g>
  );
}

function File(_: PropArgs) {
  return (
    <g>
      <Box x={0.05} y={0.05} w={0.42} d={0.52} h={3} color="#e9e2d2" />
      <Box x={0.02} y={0.02} z={3} w={0.42} d={0.52} h={3} color="#f1ebdd" />
      <Box z={6} w={0.42} d={0.52} h={3} color={PAL.paper} top="#fffdf7" />
      <g transform={floor(-0.16, -0.2, 9.2, 1)}>
        <Lines n={4} w={18} gap={6} x={2} y={6} />
      </g>
      <polygon points={pts([P(0.21, -0.26, 9.2), P(0.21, -0.12, 9.2), P(0.09, -0.26, 9.2)])} fill="#e3dccb" />
    </g>
  );
}

function Folder(_: PropArgs) {
  const c = "#e2b04a";
  return (
    <g>
      <Box x={-0.1} y={-0.02} z={0} w={0.2} d={0.04} h={30} color={shade(c, -0.1)} />
      <Box y={-0.04} w={0.56} d={0.04} h={26} color={shade(c, -0.05)} />
      <Box y={0.04} w={0.58} d={0.36} h={4} color={c} />
      <Box y={0.06} z={2} w={0.58} d={0.06} h={22} color={shade(c, 0.1)} />
      <g transform={faceY(-0.12, 0.09, 18)}>
        <rect x={0} y={0} width={22} height={4} rx={2} fill="#fff" opacity={0.6} />
      </g>
    </g>
  );
}

function Database({ busy }: PropArgs) {
  const c = PAL.data;
  const [x1, y1] = P(0, 0, 13);
  const [x2, y2] = P(0, 0, 26);
  const rx = 0.24 * (104 / 2) * Math.SQRT2;
  const ry = 0.24 * (52 / 2) * Math.SQRT2;
  return (
    <g>
      <Cyl r={0.24} h={40} color={c} />
      {[
        [x1, y1],
        [x2, y2]
      ].map(([x, y], i) => (
        <path key={i} d={`M ${x - rx} ${y} A ${rx} ${ry} 0 0 0 ${x + rx} ${y}`} stroke={shade(c, 0.45)} strokeWidth={1.6} fill="none" />
      ))}
      <circle cx={P(0, 0, 33)[0] - rx * 0.55} cy={P(0, 0, 33)[1] + ry * 0.6} r={2} fill={busy ? "#ffd166" : "#c9fff5"} className={busy ? "sc-blink" : ""} />
    </g>
  );
}

function Log({ busy }: PropArgs) {
  const c = "#8a6a4a";
  return (
    <g>
      <Box w={0.6} d={0.46} h={6} color={c} />
      <Box x={-0.14} z={6} w={0.27} d={0.4} h={3} color={PAL.paper} top="#fffdf7" />
      <Box x={0.15} z={6} w={0.27} d={0.4} h={3} color={PAL.paper} top="#fffdf7" />
      <g transform={floor(-0.26, -0.17, 9.2, 1)}>
        <Lines n={4} w={11} gap={6} x={1} y={4} color="#b9b2a2" />
      </g>
      <g transform={floor(0.03, -0.17, 9.2, 1)}>
        <Lines n={3} w={11} gap={6} x={1} y={4} color="#b9b2a2" />
        <rect x={1} y={20} width={busy ? 11 : 6} height={2.4} rx={1} fill={PAL.harness} className={busy ? "sc-blink" : ""} />
      </g>
      <Box x={0.08} y={0.2} z={6} w={0.03} d={0.05} h={1} color="#d64545" />
    </g>
  );
}

function Queue({ level }: PropArgs) {
  const c = PAL.data;
  const n = Math.max(0, Math.min(5, Math.round(level * 5)));
  return (
    <g>
      <Box w={0.66} d={0.36} h={4} color={shade(c, -0.15)} />
      <Box x={0} y={-0.16} z={4} w={0.66} d={0.04} h={8} color={c} />
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} className="sc-pop">
          <Box x={-0.24 + i * 0.12} y={0.02} z={4} w={0.07} d={0.24} h={20} color="#fffdf7" stroke="#c8c0ae" />
          <polygon points={pts([P(-0.24 + i * 0.12 + 0.035, -0.1, 24), P(-0.24 + i * 0.12 + 0.035, 0.14, 24), P(-0.24 + i * 0.12 + 0.035, 0.02, 17)])} fill="none" stroke="#d9cdb2" strokeWidth={0.8} />
        </g>
      ))}
    </g>
  );
}

function Message({ busy }: PropArgs) {
  const [cx, cy] = at(34);
  return (
    <g>
      <Shadow r={0.2} />
      <g className="sc-float">
        <path d={`M ${cx - 22} ${cy - 14} h 44 a 6 6 0 0 1 6 6 v 18 a 6 6 0 0 1 -6 6 h -26 l -10 9 l 1 -9 h -9 a 6 6 0 0 1 -6 -6 v -18 a 6 6 0 0 1 6 -6 z`} fill="#fff" stroke={PAL.data} strokeWidth={2} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={cx - 9 + i * 9} cy={cy + 1} r={3} fill={PAL.data} className={busy ? "sc-blink" : ""} style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </g>
    </g>
  );
}

function Prompt(_: PropArgs) {
  return (
    <g>
      <Box w={0.34} d={0.14} h={4} color="#8b93a1" />
      <PanelY y={0.02} z={4} w={0.5} h={52} color={PAL.wood} />
      <g transform={faceY(-0.22, 0.02, 4 + 49)}>
        <rect x={3} y={6} width={39} height={42} fill={PAL.paper} />
        <rect x={14} y={1} width={18} height={8} rx={2} fill="#9aa3af" stroke="#5f6670" strokeWidth={0.8} />
        <Lines n={5} w={28} gap={7} x={7} y={16} color="#a89f8d" />
      </g>
    </g>
  );
}

function Book(_: PropArgs) {
  const c = "#2f7d63";
  return (
    <g>
      <Box w={0.5} d={0.38} h={14} color={c} />
      <Box x={0.01} y={0.01} z={2} w={0.47} d={0.37} h={10} color="#f3eee2" />
      <Box z={12} w={0.5} d={0.38} h={2} color={c} />
      <Box x={0.02} z={14} w={0.44} d={0.34} h={10} color="#c75b3f" />
      <Box x={0.03} y={0.01} z={15} w={0.41} d={0.33} h={8} color="#f3eee2" />
      <Box x={0.02} z={23} w={0.44} d={0.34} h={2} color="#c75b3f" />
      <g transform={floor(-0.12, -0.08, 25.2, 1)}>
        <rect x={0} y={0} width={12} height={10} rx={1.5} fill="#fff" opacity={0.7} />
      </g>
    </g>
  );
}

function Checklist({ busy }: PropArgs) {
  return (
    <g>
      <Box w={0.32} d={0.14} h={4} color="#8b93a1" />
      <PanelY y={0.02} z={4} w={0.52} h={50} color="#ffffff" />
      <g transform={faceY(-0.23, 0.02, 4 + 46)}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={4} y={4 + i * 13} width={8} height={8} rx={1.5} fill="none" stroke="#8a93a2" strokeWidth={1.2} />
            {(i < 2 || busy) && <path d={`M 5.5 ${8 + i * 13} l 2.5 2.5 l 4 -5.5`} stroke={PAL.good} strokeWidth={2} fill="none" strokeLinecap="round" />}
            <rect x={16} y={6.5 + i * 13} width={i === 2 ? 18 : 26} height={3} rx={1} fill="#c3cad6" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Context({ level, state }: PropArgs) {
  const max = 46;
  const h = 3 + Math.max(0, Math.min(1, level)) * max;
  const hot = level > 0.86;
  const paper = hot ? "#ffe0dc" : PAL.paper;
  return (
    <g>
      <Box w={0.66} d={0.56} h={6} color={hot || state === "bad" ? PAL.bad : PAL.data} />
      {/* capacity ghost */}
      <Box z={6} w={0.5} d={0.42} h={max + 3} color="transparent" top="transparent" stroke={hot ? PAL.bad : "#9fb5c0"} opacity={0.55} className="sc-ghost" />
      <g className="sc-level" style={{ transition: "all .5s" }}>
        <Box z={6} w={0.5} d={0.42} h={h} color={paper} top="#fffdf7" stroke="#cfc7b5" />
        <g transform={faceY(-0.24, 0.21, 6 + h)}>
          {Array.from({ length: Math.floor(h / 4) }).map((_, i) => (
            <line key={i} x1={0} x2={50} y1={i * 4 + 2} y2={i * 4 + 2} stroke={hot ? "#f2b0a8" : "#e2dccd"} strokeWidth={0.8} />
          ))}
        </g>
      </g>
      <g transform={faceX(0.33, 0.24, 12)}>
        <rect x={6} y={-4} width={30} height={8} rx={4} fill="#fff" stroke="#cfd6de" />
        <rect x={7} y={-3} width={Math.max(2, 28 * level)} height={6} rx={3} fill={hot ? PAL.bad : level > 0.6 ? PAL.time : PAL.good} />
      </g>
    </g>
  );
}

function Compressor({ busy }: PropArgs) {
  const c = PAL.slate;
  return (
    <g>
      <Box w={0.6} d={0.6} h={8} color={c} />
      <Box x={-0.24} y={-0.24} z={8} w={0.06} d={0.06} h={52} color={shade(c, -0.2)} />
      <Box x={0.24} y={-0.24} z={8} w={0.06} d={0.06} h={52} color={shade(c, -0.2)} />
      <Box x={-0.24} y={0.24} z={8} w={0.06} d={0.06} h={52} color={shade(c, -0.2)} />
      <Box z={8} w={0.4} d={0.4} h={busy ? 5 : 14} color={PAL.paper} stroke="#cfc7b5" />
      <g className={busy ? "sc-press" : ""}>
        <Box z={44} w={0.56} d={0.56} h={8} color={PAL.time} />
        <Box z={52} w={0.08} d={0.08} h={8} color={shade(c, -0.3)} />
      </g>
      <Box x={0.24} y={0.24} z={8} w={0.06} d={0.06} h={52} color={shade(c, -0.2)} />
    </g>
  );
}

function Cache({ level }: PropArgs) {
  const c = "#0e8fa0";
  const n = Math.round(Math.max(0, Math.min(1, level)) * 6);
  const slots: [number, number][] = [
    [-0.16, 8],
    [0.02, 8],
    [0.18, 8],
    [-0.16, 30],
    [0.02, 30],
    [0.18, 30]
  ];
  return (
    <g>
      <Box y={-0.18} w={0.62} d={0.06} h={52} color={shade(c, -0.15)} />
      <Box w={0.62} d={0.36} h={4} color={c} />
      <Box z={24} w={0.62} d={0.36} h={3} color={c} />
      <Box z={48} w={0.62} d={0.36} h={3} color={c} />
      {slots.slice(0, n).map(([x, z], i) => (
        <g key={i} className="sc-pop">
          <Box x={x} y={0.02} z={z - 4} w={0.13} d={0.2} h={14} color={i % 2 ? "#e8c27a" : "#d9a95f"} />
        </g>
      ))}
      <Box x={-0.3} y={0} w={0.03} d={0.36} h={52} color={shade(c, -0.1)} />
      <Box x={0.3} y={0} w={0.03} d={0.36} h={52} color={shade(c, -0.1)} />
    </g>
  );
}

function Budget({ level }: PropArgs) {
  const c = PAL.time;
  const l = Math.max(0, Math.min(1, level));
  const stacks: [number, number, number][] = [
    [-0.15, -0.05, 1],
    [0.12, -0.12, 0.75],
    [0.02, 0.17, 0.5]
  ];
  return (
    <g>
      {stacks.map(([x, y, k], i) => {
        const coins = Math.max(0, Math.round(l * k * 9));
        return (
          <g key={i}>
            {Array.from({ length: coins }).map((_, j) => (
              <Cyl key={j} x={x} y={y} z={j * 4} r={0.11} h={3.4} color={j % 2 ? c : shade(c, 0.08)} />
            ))}
          </g>
        );
      })}
      {l < 0.08 && (
        <g transform={floor(0, 0, 0.5, 1)}>
          <ellipse rx={16} ry={16} fill="none" stroke={PAL.bad} strokeWidth={2} strokeDasharray="3 3" />
        </g>
      )}
    </g>
  );
}

function Clock({ level, busy }: PropArgs) {
  const [cx, cy] = at(34);
  const l = Math.max(0, Math.min(1, level));
  const a = l * Math.PI * 2;
  const r = 18;
  const large = l > 0.5 ? 1 : 0;
  const ex = cx + Math.sin(a) * r;
  const ey = cy - Math.cos(a) * r;
  return (
    <g>
      <Cyl r={0.14} h={6} color="#8b93a1" />
      <Box z={6} w={0.04} d={0.04} h={8} color="#8b93a1" />
      <circle cx={cx} cy={cy} r={r + 4} fill="#fff" stroke={PAL.dark} strokeWidth={3} />
      {l > 0 && l < 1 && <path d={`M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`} fill={PAL.time} opacity={0.55} />}
      {l >= 1 && <circle cx={cx} cy={cy} r={r} fill={PAL.bad} opacity={0.4} />}
      <g className={busy ? "sc-tick" : ""} style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy - r + 3} stroke={PAL.dark} strokeWidth={2.4} strokeLinecap="round" />
      </g>
      <line x1={cx} y1={cy} x2={cx + 8} y2={cy + 4} stroke={PAL.dark} strokeWidth={2} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={2.4} fill={PAL.dark} />
      <rect x={cx - 4} y={cy - r - 10} width={8} height={5} rx={1} fill={PAL.dark} />
    </g>
  );
}

function Shield({ uid, state }: PropArgs) {
  const [cx, cy] = at(30);
  const c = state === "off" ? "#9aa3af" : PAL.safety;
  return (
    <g>
      <Cyl r={0.16} h={5} color="#8b93a1" />
      <path d={`M ${cx} ${cy - 28} L ${cx + 22} ${cy - 20} L ${cx + 20} ${cy + 4} Q ${cx + 16} ${cy + 20} ${cx} ${cy + 28} Q ${cx - 16} ${cy + 20} ${cx - 20} ${cy + 4} L ${cx - 22} ${cy - 20} Z`} fill={`url(#${uid}-sh)`} stroke={shade(c, -0.4)} strokeWidth={1.2} />
      <path d={`M ${cx} ${cy - 22} L ${cx} ${cy + 22} Q ${cx + 12} ${cy + 16} ${cx + 15} ${cy + 3} L ${cx + 16} ${cy - 16} Z`} fill="#fff" opacity={0.16} />
      <path d={`M ${cx - 8} ${cy} l 6 6 l 11 -13`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id={`${uid}-sh`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shade(c, 0.25)} />
          <stop offset="100%" stopColor={shade(c, -0.15)} />
        </linearGradient>
      </defs>
    </g>
  );
}

function Gate({ state }: PropArgs) {
  const open = state === "open" || state === "ok";
  const segs = 6;
  const len = 0.78;
  return (
    <g>
      <Box x={-0.36} y={0} w={0.14} d={0.14} h={30} color="#6b7280" />
      <Box x={-0.36} z={30} w={0.16} d={0.16} h={4} color={PAL.safety} />
      <Box x={0.4} y={0} w={0.08} d={0.08} h={16} color="#6b7280" />
      {open ? (
        <g className="sc-swing">
          {Array.from({ length: segs }).map((_, i) => (
            <Box key={i} x={-0.36} y={0} z={30 + i * 9} w={0.05} d={0.05} h={9} color={i % 2 ? "#fff" : PAL.safety} />
          ))}
        </g>
      ) : (
        <g className="sc-swing">
          {Array.from({ length: segs }).map((_, i) => (
            <Box key={i} x={-0.29 + i * (len / segs) + len / segs / 2} y={0} z={24} w={len / segs} d={0.05} h={5} color={i % 2 ? "#fff" : PAL.safety} />
          ))}
        </g>
      )}
      <g transform={faceY(-0.43, 0.08, 18)}>
        <circle cx={7} cy={0} r={3.4} fill={open ? "#41d18a" : "#ff5a5a"} className="sc-blink-soft" />
      </g>
    </g>
  );
}

function Lock({ state }: PropArgs) {
  const open = state === "open" || state === "ok";
  const c = PAL.time;
  const [sx, sy] = P(0, 0, 28);
  const lift = open ? 10 : 0;
  return (
    <g>
      <path
        d={`M ${sx - 10} ${sy + 2} v ${-8 - lift} a 10 10 0 0 1 20 0 v ${open ? -2 : 8 + lift}`}
        transform={open ? `translate(6 0)` : undefined}
        stroke="#9aa3af"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        className="sc-shackle"
      />
      <Box w={0.36} d={0.22} h={28} color={c} />
      <g transform={faceY(-0.03, 0.11, 18)}>
        <circle cx={0} cy={0} r={3} fill={shade(c, -0.55)} />
        <rect x={-1.2} y={0} width={2.4} height={7} fill={shade(c, -0.55)} />
      </g>
    </g>
  );
}

function Sandbox({ state, busy }: PropArgs) {
  const open = state === "open";
  const bad = state === "bad";
  const glass = bad ? "#ffb3b3" : PAL.glass;
  const w = 0.72;
  const h = 46;
  const x0 = -w / 2;
  const x1 = w / 2;
  const back = [P(x0, x0, 0), P(x1, x0, 0), P(x1, x0, h), P(x0, x0, h)];
  const backL = [P(x0, x0, 0), P(x0, x1, 0), P(x0, x1, h), P(x0, x0, h)];
  const front = [P(x0, x1, 0), P(x1, x1, 0), P(x1, x1, h), P(x0, x1, h)];
  const right = [P(x1, x0, 0), P(x1, x1, 0), P(x1, x1, h), P(x1, x0, h)];
  const lidZ = open ? h + 16 : h;
  const lid = [P(x0, x0, lidZ), P(x1, x0, lidZ), P(x1, x1, lidZ), P(x0, x1, lidZ)];
  return (
    <g>
      <Box w={w + 0.06} d={w + 0.06} h={4} color="#9fb4c8" />
      <polygon points={pts(back)} fill={glass} opacity={0.18} stroke="#7fb5e0" strokeWidth={0.8} />
      <polygon points={pts(backL)} fill={glass} opacity={0.18} stroke="#7fb5e0" strokeWidth={0.8} />
      {/* the thing being contained: a small running process */}
      <g className={busy ? "sc-jiggle" : ""}>
        <Box z={4} w={0.24} d={0.24} h={18} color={PAL.dark} />
        <g transform={faceY(-0.1, 0.12, 4 + 15)}>
          <text x={2} y={9} fontSize={8} fontWeight={700} fill="#7ef0b0" fontFamily="var(--mono)">&gt;_</text>
        </g>
      </g>
      <polygon points={pts(front)} fill={glass} opacity={0.26} stroke="#7fb5e0" strokeWidth={1} />
      <polygon points={pts(right)} fill={glass} opacity={0.34} stroke="#7fb5e0" strokeWidth={1} />
      <polygon points={pts(lid)} fill={glass} opacity={open ? 0.3 : 0.4} stroke="#7fb5e0" strokeWidth={1} className="sc-lid" />
      <line x1={P(x0 + 0.08, x1, 8)[0]} y1={P(x0 + 0.08, x1, 8)[1]} x2={P(x0 + 0.08, x1, h - 6)[0]} y2={P(x0 + 0.08, x1, h - 6)[1]} stroke="#fff" strokeWidth={2} opacity={0.7} />
    </g>
  );
}

function Key({ uid }: PropArgs) {
  const [cx, cy] = at(26);
  const c = PAL.time;
  return (
    <g>
      <Shadow r={0.22} />
      <g className="sc-float">
        <g transform={`translate(${cx} ${cy}) rotate(-28)`}>
          <circle cx={-14} cy={0} r={10} fill={`url(#${uid}-k)`} stroke={shade(c, -0.45)} strokeWidth={1.2} />
          <circle cx={-14} cy={0} r={4} fill="var(--scene-bg, #f1ede3)" />
          <rect x={-4} y={-3} width={30} height={6} rx={2} fill={c} stroke={shade(c, -0.45)} strokeWidth={1} />
          <rect x={14} y={3} width={4} height={6} fill={c} stroke={shade(c, -0.45)} strokeWidth={0.8} />
          <rect x={21} y={3} width={4} height={8} fill={c} stroke={shade(c, -0.45)} strokeWidth={0.8} />
        </g>
      </g>
      <defs>
        <radialGradient id={`${uid}-k`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={shade(c, 0.5)} />
          <stop offset="100%" stopColor={shade(c, -0.15)} />
        </radialGradient>
      </defs>
    </g>
  );
}

function Alarm({ uid, state, busy }: PropArgs) {
  const [cx, cy] = at(30);
  const loud = state === "bad" || busy;
  return (
    <g>
      <Cyl r={0.17} h={8} color={PAL.dark} />
      <Cyl z={8} r={0.13} h={14} color={PAL.bad} top={shade(PAL.bad, 0.3)} />
      <Ball z={20} r={8} color={PAL.bad} id={`${uid}-dome`} />
      <g className={loud ? "sc-blink" : "sc-blink-soft"}>
        {[-1, 1].map((s) => (
          <g key={s} stroke={PAL.bad} strokeWidth={2.4} strokeLinecap="round">
            <line x1={cx + s * 18} y1={cy - 6} x2={cx + s * 26} y2={cy - 10} />
            <line x1={cx + s * 18} y1={cy + 2} x2={cx + s * 27} y2={cy + 2} />
          </g>
        ))}
        <line x1={cx} y1={cy - 22} x2={cx} y2={cy - 30} stroke={PAL.bad} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </g>
  );
}

function Branch(_: PropArgs) {
  const c = "#4f8a3c";
  const pt = (x: number, y: number, z: number) => P(x, y, z);
  const nodes: [number, number, number, string][] = [
    [0, 0, 10, c],
    [0, 0, 28, c],
    [0, 0, 46, c],
    [0.22, -0.16, 38, PAL.harness],
    [0.24, -0.18, 56, PAL.harness],
    [-0.22, 0.16, 40, PAL.action]
  ];
  const ln = (a: number, b: number) => {
    const [x1, y1] = pt(nodes[a][0], nodes[a][1], nodes[a][2]);
    const [x2, y2] = pt(nodes[b][0], nodes[b][1], nodes[b][2]);
    return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a8a70" strokeWidth={3} strokeLinecap="round" />;
  };
  return (
    <g>
      <Cyl r={0.18} h={5} color="#8b93a1" />
      {[ln(0, 1), ln(1, 2), ln(1, 3), ln(3, 4), ln(1, 5)]}
      {nodes.map(([x, y, z, col], i) => {
        const [px, py] = pt(x, y, z);
        return <circle key={i} cx={px} cy={py} r={5.5} fill={col} stroke="#fff" strokeWidth={1.6} />;
      })}
    </g>
  );
}

function Camera({ busy }: PropArgs) {
  const c = PAL.dark;
  return (
    <g>
      <Box w={0.44} d={0.3} h={24} color={c} />
      <Box x={-0.1} z={24} w={0.14} d={0.14} h={5} color={shade(c, 0.2)} />
      <g transform={faceY(-0.08, 0.15, 12)}>
        <circle cx={8} cy={0} r={9} fill="#3a4250" stroke="#8b93a1" strokeWidth={1.4} />
        <circle cx={8} cy={0} r={4.5} fill="#7fb4ff" />
      </g>
      {busy && (
        <circle cx={P(0, 0, 40)[0]} cy={P(0, 0, 40)[1]} r={16} fill="#fff" className="sc-flash" />
      )}
    </g>
  );
}

function Trash(_: PropArgs) {
  const c = PAL.slate;
  const [x1, y1] = P(-0.09, 0.15, 4);
  const [x2, y2] = P(-0.09, 0.15, 30);
  const [x3, y3] = P(0.12, 0.12, 4);
  const [x4, y4] = P(0.12, 0.12, 30);
  return (
    <g>
      <Cyl r={0.2} h={34} color={c} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={shade(c, 0.35)} strokeWidth={1.6} />
      <line x1={x3} y1={y3} x2={x4} y2={y4} stroke={shade(c, -0.3)} strokeWidth={1.6} />
      <Cyl z={34} r={0.23} h={3} color={shade(c, -0.1)} />
      <Box z={37} w={0.1} d={0.04} h={4} color={shade(c, -0.3)} />
    </g>
  );
}

/* ------------------------------ registry ------------------------------ */

export function PropShape({ kind, ...args }: PropArgs & { kind: PropKind }) {
  switch (kind) {
    case "user":
      return <User {...args} />;
    case "agent":
      return <Robot {...args} color={PAL.harness} />;
    case "helper":
      return <Robot {...args} color={PAL.helper} scale={0.78} />;
    case "harness":
      return <Harness {...args} />;
    case "model":
      return <Model {...args} />;
    case "provider":
      return <Provider {...args} />;
    case "router":
      return <Router {...args} />;
    case "server":
      return <Server {...args} />;
    case "screen":
      return <Screen {...args} />;
    case "terminal":
      return <Terminal {...args} />;
    case "tool":
      return <Tool {...args} />;
    case "editor":
      return <Editor {...args} />;
    case "search":
      return <Search {...args} />;
    case "network":
      return <Network {...args} />;
    case "plugin":
      return <Plugin {...args} />;
    case "file":
      return <File {...args} />;
    case "folder":
      return <Folder {...args} />;
    case "database":
      return <Database {...args} />;
    case "log":
      return <Log {...args} />;
    case "queue":
      return <Queue {...args} />;
    case "message":
      return <Message {...args} />;
    case "prompt":
      return <Prompt {...args} />;
    case "book":
      return <Book {...args} />;
    case "checklist":
      return <Checklist {...args} />;
    case "context":
      return <Context {...args} />;
    case "compressor":
      return <Compressor {...args} />;
    case "cache":
      return <Cache {...args} />;
    case "budget":
      return <Budget {...args} />;
    case "clock":
      return <Clock {...args} />;
    case "shield":
      return <Shield {...args} />;
    case "gate":
      return <Gate {...args} />;
    case "lock":
      return <Lock {...args} />;
    case "sandbox":
      return <Sandbox {...args} />;
    case "key":
      return <Key {...args} />;
    case "alarm":
      return <Alarm {...args} />;
    case "branch":
      return <Branch {...args} />;
    case "camera":
      return <Camera {...args} />;
    case "trash":
      return <Trash {...args} />;
    default:
      return <Box w={0.4} d={0.4} h={20} color={PAL.slate} />;
  }
}

/** Approximate top of each prop in px above floor, for placing badges and bubbles. */
export const PROP_HEIGHT: Partial<Record<PropKind, number>> = {
  user: 58,
  agent: 58,
  helper: 46,
  harness: 46,
  model: 36,
  provider: 82,
  router: 26,
  server: 60,
  screen: 58,
  terminal: 56,
  tool: 40,
  editor: 26,
  search: 62,
  network: 52,
  plugin: 26,
  file: 16,
  folder: 34,
  database: 46,
  log: 16,
  queue: 30,
  message: 58,
  prompt: 60,
  book: 30,
  checklist: 58,
  context: 60,
  compressor: 64,
  cache: 58,
  budget: 40,
  clock: 60,
  shield: 62,
  gate: 40,
  lock: 46,
  sandbox: 54,
  key: 40,
  alarm: 40,
  branch: 64,
  camera: 32,
  trash: 42
};
