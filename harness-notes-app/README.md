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

- **Overview** — a 60-second explanation, a playable "one request, start to finish"
  scene, and a twelve-lesson starter track.
- **Learn the basics** (`/learn`) — twelve ordered beginner lessons, from "what a model
  is" to "anatomy of a harness", each with its own scene and a pi / OpenCode / Codex
  comparison.
- **Deep dives** (`/insights`) — agent memory (from the memory atlas), the Forge
  workflow-harness PRD and the A/B eval race, all from `Insights/` in the vault.
- **Glossary** (`/glossary`) — about 80 plain-language terms; concept pages pick up the
  matching ones automatically.
- **Compare** (`/compare`) — the technology each harness is built with, side by side,
  plus shared-idea and per-stage coverage charts.
- **Picture dictionary** (`/legend`) — what every scene object and arrow colour means.
- **Ten stages** — Loop, Model Interface, Tools, Prompting, Context, Caching, Safety,
  State, Subagents, Platform. Each has its own kind of isometric machine, idea cards, a
  hands-on interactive lab, failure patterns and tradeoffs.
- **205 concept pages** — an animated isometric scene (normal flow plus a "what goes
  wrong" story, with a harness lens for pi / OpenCode / Codex), an explain-it-like-I'm-new
  line, key terms, the flow step by step, real numbers from `Constants.md` as a chart and
  table, a radial map of related ideas, harness-by-harness notes with how each one is
  built, evidence and failure bars, gotchas and the original research evidence.
- **Fourteen diagram archetypes** — assembly line, loop, layered stack, checkpoints,
  tree, timeline, fan-out, sorting bins, two islands, filling tank, grid, containment,
  socket, and workbench. Each idea is matched to the shape that explains it, and every
  diagram can be walked through step by step, pulled apart and dragged.
- **Harness profiles** — for pi, opencode and codex: who builds it, key stats, an
  architecture scene, philosophy, a clickable technology-stack tower, the five organs,
  how it handles each stage, a history timeline, distinctive choices and ideas worth
  borrowing.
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

It also parses `Constants.md` (numeric limits per concept), `Digests/`, and the
`## Mechanism` steps of each implementation note.

Authored content is bundled into `src/data/content.json` by the same script, parsed
tolerantly so a half-written file is skipped with a warning instead of breaking the app:

- `src/data/scenes/<stage>.json` — one scene per concept plus `stage:<stage>`.
  Format and writing rules: `SCENE_GUIDE.md`. Check with `node scripts/validate-scenes.mjs`.
- `src/data/learn/{foundations,insights,glossary}.json` — lessons, deep dives, glossary.
- `src/data/harness-profiles.json` — per-harness profile plus the comparison table.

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
    scene/      scene player: iso projection, 38 props, flows, steps, harness lens
    charts.tsx  numbers chart, evidence bars, radial map, stack tower, timeline, matrices
    iso/        older isometric primitives, anatomy, neighbourhood maps
    diagram/    older diagram engine (fallback when a concept has no scene)
    labs/       ten interactive stage labs
    charts/     (shared chart atoms live in components/ui.tsx)
  pages/        overview, learn, insights, glossary, compare, legend, stages, concepts,
                harnesses, failures, tradeoffs, graph, about
  lib/          data access, theme, reveal hooks, scene definitions
  data/         generated vault.json + content.json; authored copy, scenes, learn, profiles
```

## Notes

- The app is read-only and makes no commits. It reads the vault; it never writes to it.
- Every claim on a concept page links back to the source note or implementation
  evidence under “Under the hood”.
- The tone is deliberately beginner-first: everyday analogies carry the idea, and the
  dense engineering detail stays available one click deeper.
