import type { ActorState, FlowKind, PropKind } from "../components/scene/types";

/** Format and writing rules: CONTENT_GUIDE.md. Check with `npm run check`. */
export interface Scene {
  actors: { id: string; prop: PropKind; label: string; at: [number, number]; level?: number }[];
  flows: { id: string; from: string; to: string; label: string; kind: FlowKind }[];
  steps: {
    text: string;
    focus: string[];
    flows?: string[];
    states?: Record<string, ActorState>;
    levels?: Record<string, number>;
  }[];
}

export interface Post {
  slug: string;
  title: string;
  summary: string;
  scene: Scene;
  intro: string;
  sections: { heading: string; text: string; list?: string[] }[];
  compare?: { pi?: string; opencode?: string; codex?: string };
  remember: string;
  /** Vault concept slugs this post is based on. */
  covers: string[];
}

export interface Cheatsheet {
  idea: string;
  terms: { term: string; meaning: string }[];
  rules: string[];
  problems: { problem: string; fix: string }[];
  compare: { what: string; pi: string; opencode: string; codex: string }[];
}

export interface Category {
  slug: string;
  title: string;
  summary: string;
  posts: Post[];
  cheatsheet: Cheatsheet;
}
