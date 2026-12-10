import type { Scene } from "../components/scene/types";

/* ------------------------------------------------------------------ */
/* Authored content that sits next to the generated vault.json.        */
/* Every file is optional: the app renders without any of them.        */
/* ------------------------------------------------------------------ */

import contentData from "../data/content.json";

const content = contentData as unknown as { scenes: Record<string, Scene>; learn: Record<string, any>; profiles: any };

export const scenes = new Map<string, Scene>(Object.entries(content.scenes || {}));

export const conceptScene = (slug: string) => scenes.get(slug);
export const stageScene = (slug: string) => scenes.get(`stage:${slug}`);

/* ---------------------------- learn ---------------------------- */

export interface LearnTopic {
  slug: string;
  title: string;
  kicker?: string;
  question?: string;
  summary?: string;
  sections: { heading: string; body: string }[];
  scene?: Scene;
  related?: string[];
  source?: string;
}

export interface GlossaryTerm {
  term: string;
  meaning: string;
  example?: string;
  related?: string[];
}

function learnFile(name: string): any {
  return content.learn?.[name] || null;
}

export const foundations: LearnTopic[] = (learnFile("foundations")?.topics || []).filter((t: LearnTopic) => t?.slug);
export const insights: LearnTopic[] = (learnFile("insights")?.topics || []).filter((t: LearnTopic) => t?.slug);
export const glossary: GlossaryTerm[] = [...(learnFile("glossary")?.terms || [])]
  .filter((t: GlossaryTerm) => t?.term)
  .sort((a: GlossaryTerm, b: GlossaryTerm) => a.term.localeCompare(b.term));

export const foundationBySlug = new Map(foundations.map((t) => [t.slug, t]));
export const insightBySlug = new Map(insights.map((t) => [t.slug, t]));

/* ---------------------------- harness profiles ---------------------------- */

export interface HarnessProfile {
  org: string;
  repo: string;
  tagline: string;
  intro: string;
  stats: { label: string; value: string; note?: string }[];
  stack: { layer: string; tech: string; role: string; evidence?: string }[];
  ideology: { title: string; body: string; concepts?: string[] }[];
  organs: { organ: string; plain: string; concepts?: string[] }[];
  architecture?: Scene;
  timeline: { date: string; title: string; text: string }[];
  stageApproach: Record<string, string>;
  distinctive: { title: string; body: string; concepts?: string[] }[];
  lessons: { title: string; body: string }[];
}

export interface ComparisonRow {
  aspect: string;
  plain?: string;
  pi?: string;
  opencode?: string;
  codex?: string;
}

const profilesRaw: any = content.profiles || {};
export const harnessProfiles: Record<string, HarnessProfile> = {};
for (const k of ["pi", "opencode", "codex"]) if (profilesRaw[k]) harnessProfiles[k] = profilesRaw[k];
export const harnessComparison: ComparisonRow[] = Array.isArray(profilesRaw.comparison) ? profilesRaw.comparison : [];

/* ---------------------------- glossary auto-linking ---------------------------- */

const termIndex = glossary
  .map((t) => ({ term: t.term, key: t.term.toLowerCase(), meaning: t.meaning }))
  .sort((a, b) => b.key.length - a.key.length);

export function findTerms(text: string, limit = 6) {
  const low = text.toLowerCase();
  const out: GlossaryTerm[] = [];
  for (const t of termIndex) {
    if (out.length >= limit) break;
    const re = new RegExp(`\\b${t.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`);
    if (re.test(low)) {
      const g = glossary.find((x) => x.term === t.term);
      if (g) out.push(g);
    }
  }
  return out;
}
