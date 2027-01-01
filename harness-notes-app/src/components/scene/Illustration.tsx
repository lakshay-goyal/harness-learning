import React, { useEffect, useId, useRef, useState } from "react";
import type { Scene } from "../../content/types";
import type { ActorState, FlowKind } from "./types";
import { Box, P, TH, TW, pts, shade } from "./iso";
import { PROP_HEIGHT, PropShape } from "./props";
import { useTheme } from "../../lib/theme";

const FLOW_COLOR: Record<FlowKind, string> = {
  request: "#3d72e6",
  result: "#2f9e6e",
  data: "#0f8f8f",
  error: "#d64545",
  control: "#a87414"
};
const GAP = 2.5; // board slots sit this many tiles apart, so objects never cover each other
const SCALE = 1.2;
const STEP_MS = 4500;

type Pt = [number, number];
const slot = ([c, r]: Pt): Pt => [c * GAP, r * GAP];
const height = (prop: keyof typeof PROP_HEIGHT) => (PROP_HEIGHT[prop] ?? 50) * SCALE;

/** Screen path for a flow: straight when its ends line up, otherwise round a free corner. */
function route(scene: Scene, flow: Scene["flows"][number]) {
  const a = scene.actors.find((x) => x.id === flow.from)!.at;
  const b = scene.actors.find((x) => x.id === flow.to)!.at;
  const taken = new Set(scene.actors.map((x) => x.at.join()));
  const same = (x: string, y: string) => (x === flow.from && y === flow.to) || (x === flow.to && y === flow.from);
  // two flows between the same pair run side by side
  const siblings = scene.flows.filter((f) => same(f.from, f.to));
  const off = siblings.length > 1 ? (siblings.indexOf(flow) - (siblings.length - 1) / 2) * 0.34 : 0;

  let cells: Pt[] = [slot(a), slot(b)];
  if (a[0] === b[0]) cells = cells.map(([x, y]) => [x + off, y]);
  else if (a[1] === b[1]) cells = cells.map(([x, y]) => [x, y + off]);
  else {
    const corner: Pt = taken.has(`${b[0]},${a[1]}`) ? [a[0], b[1]] : [b[0], a[1]];
    cells = [slot(a), slot(corner), slot(b)].map(([x, y]) => [x + off, y + off]);
  }
  const trim = (p: Pt, q: Pt, by: number): Pt => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [p[0] + ((q[0] - p[0]) / len) * by, p[1] + ((q[1] - p[1]) / len) * by];
  };
  const n = cells.length - 1;
  const first = trim(cells[0], cells[1], 0.56);
  // a path arriving from behind stops earlier, so a tall object does not hide its arrowhead
  const fromBehind = cells[n][0] + cells[n][1] > cells[n - 1][0] + cells[n - 1][1];
  const last = trim(cells[n], cells[n - 1], fromBehind ? 0.95 : 0.78);
  cells[0] = first;
  cells[n] = last;
  const screen = cells.map(([x, y]) => P(x, y, 2));
  const mid: Pt = n === 2 ? screen[1] : [(screen[0][0] + screen[1][0]) / 2, (screen[0][1] + screen[1][1]) / 2];
  // the front end of a straight path is clear of the back object's name tag, so the step number goes there
  const t = n === 2 ? 0 : screen[1][1] > screen[0][1] ? 0.7 : 0.3;
  const badge: Pt = n === 2 ? mid : [screen[0][0] + (screen[1][0] - screen[0][0]) * t, screen[0][1] + (screen[1][1] - screen[0][1]) * t - 3];
  const length = screen.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - screen[i][0], p[1] - screen[i][1]), 0);
  return { flow, off, mid, badge, length, d: "M " + screen.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ") };
}

/** The picture. `step` -1 shows the whole scene at rest, with numbers marking the order of events. */
function Board({ scene, step, thumb = false }: { scene: Scene; step: number; thumb?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dark = useTheme().theme === "dark";
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(700);

  useEffect(() => {
    if (thumb || !svg.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(svg.current);
    return () => ro.disconnect();
  }, [thumb]);

  const xs = scene.actors.map((a) => slot(a.at)[0]);
  const ys = scene.actors.map((a) => slot(a.at)[1]);
  const x0 = Math.min(...xs) - 0.8;
  const x1 = Math.max(...xs) + 0.8;
  const y0 = Math.min(...ys) - 0.8;
  const y1 = Math.max(...ys) + 0.8;
  const top = Math.min(P(x0, y0)[1], ...scene.actors.map((a) => P(...slot(a.at), height(a.prop) + (thumb ? 18 : 30))[1]));
  const left = P(x0, y1)[0] - 24;
  const vbW = P(x1, y0)[0] + 24 - left;
  const vbH = P(x1, y1)[1] + (thumb ? 16 : 34) - top;
  const text = Math.min(1.45, Math.max(1, vbW / width)); // keep labels readable on phones

  const current = scene.steps[step];
  const states = current?.states ?? {};
  const levels: Record<string, number> = {};
  for (const s of scene.steps.slice(0, step + 1)) Object.assign(levels, s.levels);
  const routes = scene.flows.map((f) => route(scene, f));
  const actors = [...scene.actors].sort((a, b) => a.at[0] + a.at[1] - b.at[0] - b.at[1]);
  const dim = (id: string) => (current && !current.focus.includes(id) ? "sc-dim" : "");

  const ground = dark ? "#2c3440" : "#eceef2";
  const pedestal = dark ? "#3d4757" : "#ffffff";
  const edge = dark ? "#56627a" : "#d3d8e0";

  return (
    <svg
      ref={svg}
      className={thumb ? "board thumb" : "board"}
      viewBox={[left, top, vbW, vbH].map((n) => n.toFixed(0)).join(" ")}
      role={thumb ? undefined : "img"}
      aria-hidden={thumb || undefined}
      aria-label={thumb ? undefined : current?.text ?? scene.steps.map((s) => s.text).join(" ")}
    >
      <defs>
        {[...new Set(scene.flows.map((f) => f.kind))].map((k) => (
          <marker key={k} id={`${uid}-${k}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={FLOW_COLOR[k]} />
          </marker>
        ))}
      </defs>

      <polygon points={pts([P(x0, y1), P(x1, y1), P(x1, y1, -10), P(x0, y1, -10)])} fill={shade(ground, dark ? -0.3 : -0.08)} />
      <polygon points={pts([P(x1, y0), P(x1, y1), P(x1, y1, -10), P(x1, y0, -10)])} fill={shade(ground, dark ? -0.4 : -0.14)} />
      <polygon points={pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])} fill={ground} />

      {routes.map(({ flow, d }) => {
        const on = current?.flows?.includes(flow.id);
        return (
          <path
            key={flow.id}
            d={d}
            fill="none"
            stroke={FLOW_COLOR[flow.kind]}
            strokeWidth={on ? 4 : 3}
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray={on ? "7 7" : undefined}
            opacity={current && !on ? 0.18 : 0.9}
            className={on ? "sc-flow-anim" : undefined}
            markerEnd={`url(#${uid}-${flow.kind})`}
          />
        );
      })}

      {actors.map((a) => {
        const [x, y] = P(...slot(a.at));
        const state: ActorState = states[a.id] ?? "idle";
        const focused = current?.focus.includes(a.id);
        return (
          <g key={a.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className={dim(a.id)}>
            <Box w={0.98} d={0.98} h={5} color={pedestal} stroke={focused ? "var(--accent)" : edge} />
            <g transform={`translate(0 -5) scale(${SCALE})`}>
              <g className={state === "off" ? "sc-off" : focused ? "sc-lift" : ""}>
                <g className={state === "bad" ? "sc-shake" : ""}>
                  <PropShape kind={a.prop} state={state} level={levels[a.id] ?? a.level ?? 0.5} uid={uid + a.id.replace(/[^a-zA-Z0-9]/g, "")} busy={state === "busy"} />
                </g>
              </g>
            </g>
          </g>
        );
      })}

      {!thumb &&
        routes.map(({ flow, d, length }) => {
          if (!current?.flows?.includes(flow.id)) return null;
          const dur = Math.max(1.4, length / 70);
          return [0, 1].map((i) => (
            <circle key={`${flow.id}-${step}-${i}`} className="sc-packet" r={6.5} fill={FLOW_COLOR[flow.kind]} stroke="#fff" strokeWidth={2} opacity={0}>
              <animateMotion dur={`${dur}s`} begin={`${(i * dur) / 2}s`} repeatCount="indefinite" path={d} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${dur}s`} begin={`${(i * dur) / 2}s`} repeatCount="indefinite" />
            </circle>
          ));
        })}

      {!thumb &&
        actors.map((a) => {
          const [x, y] = P(...slot(a.at));
          const w = a.label.length * 6.7 + 14;
          return (
            <g key={a.id} className={dim(a.id)} transform={`translate(${x.toFixed(1)} ${(y + TH / 2 + 12).toFixed(1)}) scale(${text.toFixed(2)})`}>
              <rect x={-w / 2} y={-11} width={w} height={22} rx={6} fill={dark ? "#14171c" : "#fff"} stroke={edge} />
              <text y={4.5} textAnchor="middle" fontSize={12.5} fontWeight={600} fill={dark ? "#e8ebf0" : "#1c2026"}>
                {a.label}
              </text>
            </g>
          );
        })}

      {!thumb &&
        routes.map(({ flow, mid, badge, off }) => {
          const color = FLOW_COLOR[flow.kind];
          if (!current) {
            const n = scene.steps.findIndex((s) => s.flows?.includes(flow.id)) + 1;
            return (
              <g key={flow.id} transform={`translate(${badge[0].toFixed(1)} ${badge[1].toFixed(1)}) scale(${Math.min(text, 1.2).toFixed(2)})`}>
                <circle r={10} fill={color} stroke="#fff" strokeWidth={2} />
                <text y={4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#fff">
                  {n}
                </text>
              </g>
            );
          }
          if (!current.flows?.includes(flow.id)) return null;
          const w = flow.label.length * 6.7 + 16;
          const both = current.flows.some((id) => id !== flow.id && routes.some((r) => r.flow.id === id && Math.hypot(r.mid[0] - mid[0], r.mid[1] - mid[1]) < TW / 2));
          const above = off < 0 || (off === 0 && current.flows[0] === flow.id);
          const dy = both ? (above ? -22 : 20) : -18;
          return (
            <g key={flow.id} transform={`translate(${mid[0].toFixed(1)} ${(mid[1] + dy).toFixed(1)}) scale(${text.toFixed(2)})`}>
              <rect x={-w / 2} y={-10} width={w} height={20} rx={6} fill={color} />
              <text y={4} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff">
                {flow.label}
              </text>
            </g>
          );
        })}
      {actors.map((a) => {
        const state = states[a.id];
        if (state !== "ok" && state !== "bad") return null;
        const [x, y] = P(...slot(a.at));
        return (
          <g key={a.id} className={dim(a.id)} transform={`translate(${(x + 32).toFixed(1)} ${(y - height(a.prop) - 6).toFixed(1)})`}>
            <g className="sc-badge">
              <circle r={11} fill={FLOW_COLOR[state === "ok" ? "result" : "error"]} stroke="#fff" strokeWidth={2} />
              <path d={state === "ok" ? "M -5 0 l 3.5 3.5 l 6.5 -7.5" : "M -4 -4 l 8 8 M 4 -4 l -8 8"} stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export const Thumb = ({ scene }: { scene: Scene }) => <Board scene={scene} step={-1} thumb />;

export function Illustration({ scene }: { scene: Scene }) {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const last = scene.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step < last) setStep(step + 1);
      else {
        setPlaying(false);
        setStep(-1);
      }
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [playing, step, last]);

  return (
    <figure className="figure">
      <div className="figure-picture">
        <Board scene={scene} step={step} />
        <button
          className="play"
          onClick={() => {
            if (!playing && step < 0) setStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <ol className="figure-steps">
        {scene.steps.map((s, i) => (
          <li key={i}>
            <button
              aria-pressed={i === step}
              onClick={() => {
                setPlaying(false);
                setStep(i === step ? -1 : i);
              }}
            >
              <span className="num">{i + 1}</span>
              <span>{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </figure>
  );
}
