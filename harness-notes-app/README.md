# Harness Atlas — visual field guide

A React notes application built from the research vault in this repository. It turns
205 concepts, 433 failure patterns, 23 tradeoffs and 67 deliberate absences into a
beginner-friendly, visual atlas of how coding-agent harnesses work.

## Run it

```bash
cd harness-notes-app
npm install
npm run dev
```

Open <http://localhost:5180>.

`npm run dev` first rebuilds `src/data/vault.json` from the vault notes, then starts Vite.
For a production build:

```bash
npm run build
npm run preview
```

## What is inside

- **Overview** — a 60-second explanation and an isometric anatomy of a coding agent.
- **Ten stages** — Loop, Model Interface, Tools, Prompting, Context, Caching, Safety,
  State, Subagents, Platform. Each has its own kind of isometric machine, idea cards, a
  hands-on interactive lab, failure patterns and tradeoffs.
- **205 concept pages** — plain-English explanation, an everyday analogy, a
  step-by-step mechanism, a bespoke interactive diagram, a neighbourhood map,
  harness-by-harness comparison, gotchas, failure links and the original research
  evidence.
- **Fourteen diagram archetypes** — assembly line, loop, layered stack, checkpoints,
  tree, timeline, fan-out, sorting bins, two islands, filling tank, grid, containment,
  socket, and workbench. Each idea is matched to the shape that explains it, and every
  diagram can be walked through step by step, pulled apart and dragged.
- **Harness profiles** — pi, opencode and codex side by side, with stage coverage and
  the full source note.
- **Failure library** — every documented symptom, root cause and lesson, searchable
  and filterable.
- **Tradeoffs and deliberate absences** — the choices where smart teams disagree, and
  the features missing on purpose.
- **Concept map** — an interactive network of all 205 concepts. Drag, hover, filter,
  click to inspect.
- **Light / dark theme** and a command palette (`⌘K` or `/`).

## Data pipeline

`scripts/extract.mjs` reads the vault at `..` and writes `src/data/vault.json`.
It parses:

- `Concepts/` frontmatter, summaries, design space, related links, failures, tradeoffs
- `Implementations/` evidence (commit, files, mechanism snippet)
- `Failures/`, `Tradeoffs/`, `Absences/`, `Harnesses/`

Beginner-facing copy lives in `src/data/copy/*.json`, one file per stage. The extractor
merges it by slug, so the app works even if a stage file is missing (it falls back to the
source summary).

To point at a different vault:

```bash
VAULT_ROOT=/path/to/vault npm run extract
```

## Layout

```
src/
  components/
    iso/        isometric SVG primitives, anatomy, neighbourhood maps
    diagram/    interactive diagram engine + one layout per archetype
    labs/       ten interactive stage labs
    charts/     (shared chart atoms live in components/ui.tsx)
  pages/        overview, stages, concepts, harnesses, failures, tradeoffs, graph, about
  lib/          data access, theme, reveal hooks, scene definitions
  data/         generated vault.json + authored beginner copy
```

## Notes

- The app is read-only and makes no commits. It reads the vault; it never writes to it.
- Every claim on a concept page links back to the source note or implementation
  evidence under “Under the hood”.
- The tone is deliberately beginner-first: everyday analogies carry the idea, and the
  dense engineering detail stays available one click deeper.
