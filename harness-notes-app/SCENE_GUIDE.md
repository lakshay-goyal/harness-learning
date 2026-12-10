# Scene guide — interactive isometric stories

Every concept page opens with a **scene**: a small isometric world of recognisable
objects (a person at a laptop, a glowing model chip, a toolbox, a padlock…) that plays
out the idea as a **step-by-step story**. The reader presses play or steps through; on
each step some objects light up, packets travel along the paths between them, and one
plain sentence says what is happening. Readers can switch to a **"what goes wrong"**
scenario and to a **harness lens** (pi / opencode / codex) to see how each team does it.

The engine draws everything. You only write data. Pick objects that make the idea
obvious at a glance: a beginner should understand the picture before reading any text.

## File shape

One JSON file per stage: `src/data/scenes/<stage-slug>.json` (e.g. `loop.json`,
`model-interface.json`). Top level is an object keyed by concept slug, plus one
`"stage:<stage-slug>"` key for the stage overview scene.

```json
{
  "stage:loop": { ...Scene },
  "turn-loop": { ...Scene },
  "auto-retry-backoff": { ...Scene }
}
```

## Scene

```jsonc
{
  "simple": {
    "oneLiner": "≤ 18 words. What it is, in words a 12-year-old knows.",
    "eli5": "2–3 short sentences. Explain like the reader has never coded. Use an everyday comparison.",
    "plain": "60–120 words. The idea in simple words: the problem, what the harness does, why it matters. Define every technical word inside the sentence that first uses it.",
    "terms": [ { "term": "Token", "meaning": "A small chunk of text, about ¾ of a word. Models read and bill by tokens." } ]
  },
  "zones": [ { "id": "local", "label": "Your computer", "from": [0, 0], "to": [3, 3], "tone": "local" } ],
  "actors": [
    { "id": "you",     "prop": "user",    "label": "You",     "at": [0, 1], "note": "One sentence: what this object is in the story." },
    { "id": "harness", "prop": "harness", "label": "Harness", "at": [2, 1], "note": "…" }
  ],
  "flows": [
    { "id": "ask", "from": "you", "to": "harness", "label": "your message", "kind": "request" }
  ],
  "scenarios": [
    {
      "id": "normal", "title": "How it works", "kind": "normal",
      "steps": [
        { "title": "You ask", "text": "One or two plain sentences.",
          "show": ["you", "harness"], "focus": ["you"], "flows": ["ask"],
          "states": { "harness": "busy" }, "levels": { "desk": 0.4 },
          "say": { "actor": "you", "text": "Fix the failing test" } }
      ]
    },
    { "id": "broken", "title": "Without it", "kind": "failure", "steps": [ ... ] }
  ],
  "lens": {
    "pi":       { "note": "1–2 sentences: how pi does it differently.", "highlight": ["harness"], "missing": [] },
    "opencode": { "note": "…", "highlight": [], "missing": ["gate"] },
    "codex":    { "note": "…", "highlight": ["sandbox"], "missing": [] }
  },
  "numbers": [
    { "label": "Max retries", "unit": "tries", "values": { "pi": 3, "opencode": 5, "codex": 5 },
      "note": "How many times each harness retries a failed request before giving up." }
  ]
}
```

### Fields

- **simple** (required). Beginner copy. No markdown, no wikilinks, no file paths, no
  commit hashes. Never "simply", "just", "obviously", "trivially". 1–4 `terms`.
- **zones** (optional, 0–3). Coloured floor areas that group objects. `tone` is one of
  `local` (the user's machine), `cloud` (AI provider / remote), `safe` (sandbox / allowed),
  `danger` (blocked / risky), `neutral`. `from` and `to` are inclusive grid corners.
- **actors** (required, 3–8). Each object in the world.
  - `id`: short kebab id, unique in the scene.
  - `prop`: one of the props below. **Choose the most literal object.**
  - `label`: 1–3 words, shown on the object.
  - `at`: `[col, row]` grid cell. Grid is **7 columns (0–6) × 5 rows (0–4)**. One actor per cell.
    Leave at least one empty cell between actors that have a flow between them when you can,
    so the path and moving packet are visible. Read order: col grows to the lower-right,
    row grows to the lower-left. Put the story's start at low col, the end at high col.
  - `note`: one sentence shown when the reader clicks the object.
  - `level` (optional, 0..1): initial fill for `context`, `budget`, `cache`, `queue`.
- **flows** (0–10). Paths between actors. `kind` is one of `request` (asking for something),
  `result` (an answer coming back), `data` (files, records, text moving),
  `error` (failure travelling), `control` (a signal: stop, approve, cancel).
  `label` ≤ 3 words. A flow is drawn faintly all the time and animates (packets move)
  on steps that list it.
- **scenarios** (required, 1–3). The first is always `kind: "normal"`, titled
  "How it works". Add a `kind: "failure"` scenario ("Without it" / "When it breaks")
  whenever the note documents a failure or a reason the idea exists — this is the most
  useful part for beginners. Optionally a third `kind: "compare"` scenario that contrasts
  two approaches (e.g. "Ask first vs sandbox first").
- **steps** (3–7 per scenario).
  - `title` ≤ 5 words. `text` 1–2 sentences, ≤ 40 words, simple words.
  - `show`: actors that **appear from this step on** (cumulative; actors not yet shown are
    hidden). On the first step, list the actors visible at the start. If you omit `show`
    on every step, all actors are visible all the time.
  - `focus`: actors to spotlight this step (others dim slightly).
  - `flows`: flows that animate this step.
  - `states`: per-actor state for this step: `idle` | `busy` (working, spinner) |
    `ok` (green check) | `bad` (red cross, shakes) | `off` (greyed out / disabled) |
    `open` | `closed` (for `gate`, `lock`, `sandbox`).
    States reset each step; repeat them if they should persist.
  - `levels`: per-actor fill 0..1 for `context`, `budget`, `cache`, `queue`, `clock`.
  - `say`: optional speech bubble `{ "actor": id, "text": "≤ 8 words" }`.
- **lens** (required for every harness listed in the concept note's `harnesses:`
  frontmatter; omit other harnesses). `note` 1–2 sentences on how that harness does it,
  grounded in the implementation note. `highlight`: actors that matter most in that
  harness. `missing`: actors that harness does **not** have (they render ghosted with
  "not in pi"). Use `missing` only when the note says so.
- **numbers** (optional, 0–3). Real numbers from `Constants.md` rows that link this concept
  (or the implementation notes' `## Constants` tables). Use `null` for "none / no limit"
  and omit a harness if the note gives nothing. Only include rows where at least two
  harnesses have a value or `null` — a single number is not a comparison. Convert to one
  unit (seconds, tokens, tries, KB…). Never invent numbers.

## Props

Pick the most literal object. Each is drawn as a recognisable 3D object.

| prop | looks like | use for |
|---|---|---|
| `user` | person at a laptop | the human, the developer, the reader |
| `agent` | friendly robot | the coding agent as a whole |
| `harness` | control box with gears | the harness program around the model |
| `model` | glowing chip | the LLM / AI model itself |
| `provider` | server rack in a cloud | an AI company API (OpenAI, Anthropic, …) |
| `helper` | small robot | a subagent, child agent, reviewer agent |
| `router` | junction box with arrows | something that picks a path (model router, dispatcher) |
| `server` | tower server | a daemon, app-server, backend process |
| `screen` | app window | a UI: terminal UI, IDE, web app, desktop app |
| `terminal` | monitor with `>_` | a shell, a command being run |
| `tool` | toolbox | a tool the model can call |
| `editor` | page with pencil | file edits, patches, diffs |
| `search` | magnifying glass | grep, file search, web search, lookup |
| `network` | globe | the internet, web fetch, remote calls |
| `plugin` | puzzle piece | extensions, plugins, MCP servers, hooks |
| `file` | stack of pages | a file, a document, a tool result |
| `folder` | folder | a project / workspace / directory |
| `database` | cylinder | SQLite, a store, persistent storage |
| `log` | open ledger | an append-only journal, session log, event history |
| `queue` | tray of envelopes | a queue of waiting messages / tasks (`level`) |
| `message` | speech bubble | a single message, an event, a notification |
| `prompt` | clipboard with lines | instructions, system prompt, a template |
| `book` | closed book | AGENTS.md, docs, long-term memory, skills |
| `checklist` | board with ticks | a todo/plan list, a schema, a spec |
| `context` | desk tray of paper (`level`) | the context window: everything the model sees |
| `compressor` | press | summarising, compaction, truncation |
| `cache` | shelf of boxes (`level`) | prompt cache, any reuse of past work |
| `budget` | coin stack + gauge (`level`) | tokens, money, a step budget, a limit |
| `clock` | timer (`level`) | timeouts, backoff, delays, schedules |
| `shield` | shield | a safety policy, a guard, a validator |
| `gate` | barrier arm (`open`/`closed`) | an approval point, a checkpoint you must pass |
| `lock` | padlock (`open`/`closed`) | permissions, a lock, exclusive access |
| `sandbox` | glass box (`open`/`closed`) | OS sandbox, container, isolated workspace |
| `key` | key | credentials, API keys, OAuth tokens |
| `alarm` | warning beacon | an error, an alert, a detected problem |
| `branch` | forked tree | git branches, session forks, worktrees |
| `camera` | camera | a snapshot, a checkpoint you can roll back to |
| `trash` | bin | something dropped, discarded, pruned |

## Writing rules

1. Read the concept note (`Concepts/<nn-stage>/<slug>.md`) and its implementation notes
   (`Implementations/<harness>/<harness>--<slug>.md`). Every step and lens claim must be
   grounded there. No evidence → leave it out.
2. Tell **one concrete story** with a concrete example ("You ask the agent to fix a failing
   test"), not an abstract diagram of boxes. Concrete beats general.
3. Each step changes something visible: a new object appears, a packet moves, a state flips.
   A step where nothing changes on screen is a wasted step.
4. The failure scenario shows the **actual bug** the idea prevents (from the note's
   Failures / Why), ending on a `bad` state or `alarm`.
5. Simple words. Short sentences. Define a term the first time. Second person ("you").
6. Never mention the vault, notes, Obsidian, file paths, or commit hashes in any text field.
7. Valid JSON only. No comments, no trailing commas.
8. Validate: `node scripts/validate-scenes.mjs src/data/scenes/<stage>.json` must print `OK`.
