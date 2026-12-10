import type { DiagramInput, DiagramItem, DiagramLink, DiagramSpec } from "../types";
import { link, spec, stepColor, stepCount, stepInputs, stepList } from "./_shared";

/**
 * Split — two islands, a client on the left and a server on the right, joined
 * by a live wire that carries requests across and answers back.
 */
export function splitLayout(input: DiagramInput): DiagramSpec {
  const n = stepCount(input);
  const accent = input.accent;
  const stepInputsList = stepInputs(input, n);
  const stepAt = (i: number) => stepInputsList[Math.max(0, Math.min(n - 1, i))];

  // Reveal each part on the step that lights it, whatever n is. Messages all
  // land before the server step so the wire is complete when it lights up.
  const serverReveal = n === 2 ? n - 1 : n - 2;
  const msgReveal = (k: number) => Math.min(k + 1, serverReveal);
  const sessionReveal = n - 1;

  const activeAt = (i: number): string[] => {
    if (i === 0) return ["client"];
    if (i === n - 1) return n === 2 ? ["server", "session"] : ["session"];
    if (i === n - 2) return ["server"];
    return [`msg${Math.min(2, i - 1)}`];
  };

  const steps = stepList(input, (i) => activeAt(i));

  const messages: DiagramItem[] = [0, 1, 2].map((k) => ({
    id: `msg${k}`,
    type: "token",
    x: 3.5 + k * 0.65,
    y: 2.35,
    z: 0.45,
    w: 0.55,
    d: 0.4,
    h: 0.18,
    color: accent,
    sub: stepAt(msgReveal(k)).body,
    href: stepAt(msgReveal(k)).href,
    kind: "concept",
    revealAt: msgReveal(k),
    draggable: true
  }));

  const items: DiagramItem[] = [
    {
      id: "padL",
      type: "pad",
      x: 0.2,
      y: 1.1,
      z: 0,
      w: 3.0,
      d: 3.3,
      h: 0.12,
      color: "#c9c4b8",
      draggable: false,
      revealAt: 0,
      layer: -3
    },
    {
      id: "padR",
      type: "pad",
      x: 5.9,
      y: 1.1,
      z: 0,
      w: 3.0,
      d: 3.3,
      h: 0.12,
      color: "#c9c4b8",
      draggable: false,
      revealAt: 0,
      layer: -3
    },
    {
      id: "client",
      type: "box",
      x: 0.55,
      y: 1.9,
      z: 0.12,
      w: 1.5,
      d: 1.2,
      h: 1.05,
      color: stepColor(input, 0),
      label: "Client",
      sub: stepAt(0).body,
      href: stepAt(0).href,
      kind: "concept",
      revealAt: 0,
      draggable: true
    },
    {
      id: "ui",
      type: "token",
      x: 1.9,
      y: 2.9,
      z: 0.12,
      w: 0.62,
      d: 0.44,
      h: 0.16,
      color: stepColor(input, 0),
      label: "UI",
      draggable: false,
      revealAt: 0
    },
    ...messages,
    {
      id: "server",
      type: "box",
      x: 6.15,
      y: 1.9,
      z: 0.12,
      w: 1.6,
      d: 1.25,
      h: 1.15,
      color: stepColor(input, serverReveal),
      label: "Server",
      sub: stepAt(serverReveal).body,
      href: stepAt(serverReveal).href,
      kind: "concept",
      revealAt: serverReveal,
      draggable: true
    },
    {
      id: "session",
      type: "disc",
      x: 6.6,
      y: 3.1,
      z: 0.12,
      w: 1.1,
      d: 1.1,
      h: 0.75,
      color: accent,
      label: "Session",
      sub: stepAt(sessionReveal).body,
      href: stepAt(sessionReveal).href,
      kind: "concept",
      revealAt: sessionReveal,
      draggable: true
    }
  ];

  const revealOf = (id: string) => {
    if (id === "client") return 0;
    if (id === "server") return serverReveal;
    if (id === "session") return sessionReveal;
    return msgReveal(Number(id.slice(3)));
  };

  const chain = ["client", "msg0", "msg1", "msg2", "server"];
  const links: DiagramLink[] = chain.slice(0, -1).map((from, i) => {
    const to = chain[i + 1];
    return link(from, to, { style: "wire", curve: 10, revealAt: revealOf(to) });
  });
  links.push(link("server", "client", { style: "dashed", curve: 34, revealAt: sessionReveal }));

  return spec(
    input,
    60,
    items,
    links,
    steps,
    null,
    "Two machines, one wire between them."
  );
}
