export type HarnessId = "pi" | "opencode" | "codex";

export interface CopiedHarnessNotes {
  [key: string]: string | undefined;
}

export interface ConceptCopy {
  oneLiner: string;
  plain: string;
  analogy: { title: string; body: string } | null;
  why: string[];
  how: { title: string; body: string }[];
  harnesses: CopiedHarnessNotes;
  gotchas: { title: string; body: string }[];
  takeaway: string;
}

export interface ConstantRow {
  name: string;
  stage: string;
  pi: string;
  opencode: string;
  codex: string;
  tradeoff: string;
}

export interface Digest {
  slug: string;
  harness: string;
  date: string;
  body: string;
}

export interface ImplementationRef {
  harness: string;
  excerpt: string;
  steps?: { title: string; text: string }[];
  commit: string;
  files: string[];
  slug: string;
}

export interface Concept {
  slug: string;
  name: string;
  stage: string;
  substage: string;
  tier: "must-have" | "variant" | string;
  harnesses: string[];
  aliases: string[];
  summary: string;
  design: string;
  related: string[];
  failures: string[];
  tradeoffs: string[];
  implementations: ImplementationRef[];
  constants?: ConstantRow[];
  copy: ConceptCopy;
}

export interface Failure {
  slug: string;
  name: string;
  stage: string;
  concepts: string[];
  harnesses: string[];
  symptom: string;
  rootCause: string;
  lesson: string;
  body: string;
}

export interface Tradeoff {
  slug: string;
  name: string;
  concepts: string[];
  harnesses: string[];
  summary: string;
  body: string;
}

export interface Absence {
  slug: string;
  name: string;
  harnesses: string[];
  missing: string;
  body: string;
}

export interface Stage {
  slug: string;
  index: number;
  title: string;
  kicker: string;
  blurb: string;
  question: string;
  conceptCount: number;
  failureCount: number;
  mustHave: number;
  harnessCounts: Record<HarnessId, number>;
  groupScope: string;
}

export interface Harness {
  slug: string;
  name: string;
  repo: string;
  commit: string;
  language: string;
  studied: string;
  summary: string;
  body: string;
}

export interface Vault {
  meta: {
    generatedAt: string;
    counts: {
      concepts: number;
      failures: number;
      tradeoffs: number;
      absences: number;
      implementations: number;
      harnesses: number;
      generatedCopy: number;
    };
  };
  stages: Stage[];
  harnesses: Harness[];
  concepts: Concept[];
  failures: Failure[];
  tradeoffs: Tradeoff[];
  absences: Absence[];
  digests?: Digest[];
}
