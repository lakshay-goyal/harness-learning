# Writing guide

Each file in `src/content/` is one blog category: a handful of short posts and one cheatsheet.
`start.json` is the model to copy. The exact shape is in `src/content/types.ts`.

Check your work with `npm run check` (or `node scripts/check-content.mjs loop`).

## The reader

New to AI engineering and easily overwhelmed. They want to finish a post in about a minute
and be able to explain it to a friend.

## Posts

- 150–250 words in total. **One idea per post.** If a detail does not help that idea, leave it out.
- `title`: plain words a beginner would understand, 7 words at most. Not the internal concept name.
- `summary`: one sentence that already teaches something.
- `intro`: the problem, in 2–3 short sentences. Use a concrete example.
- `sections`: 2 or 3. Headings say something. Use `list` only for real lists (2–4 items).
- `compare`: how pi, OpenCode and Codex differ on this idea, one short sentence each. Leave out a
  harness the notes say nothing about, or the whole field if they do not differ in an interesting way.
- `remember`: the one sentence worth keeping.
- `covers`: the concept notes the post draws on.

Explain a term the first time it appears. Short sentences, active voice, no hype, no stacked jargon,
no function names, file paths or commit hashes. `**bold**` for a new term and `` `code` `` are the
only markup. Never write "simply", "just" or "obviously".

Every fact must come from the vault notes (`../Concepts`, `../Implementations`, `../Constants.md`).
Do not add numbers or behaviour from memory.

## Illustrations

Each post has one small isometric picture with 3–4 numbered steps. A reader who only looks at the
picture and its steps should get the main idea.

- **3–6 objects**, all visible from the start. Every object must be needed.
- Board is 3 × 3. `at` is `[col, row]`, each 0–2. Columns run to the lower right, rows to the lower
  left. Start the story at column 0 and move right.
- Line up connected objects in the same column or row, next to each other. An L-shaped path is
  allowed only between diagonal neighbours with a free corner.
- Pick the most literal prop: a padlock for permission, a shelf for a cache, a bin for something
  thrown away. The list is in `src/components/scene/types.ts`.
- Use one concrete example ("Fix the failing test"), the same one through all the steps.
- Each step must change something you can see: a path moves, a level fills, a state flips.
- `states`: `busy` (working), `ok` (tick), `bad` (cross), `off`, and `open` / `closed` for `gate`,
  `lock` and `sandbox`. `levels` (0–1) fills `context`, `budget`, `cache`, `queue` and `clock`.
  States last one step; levels carry on.
- Flow kinds: `request` (asks), `result` (answers), `data` (moves), `error`, `control` (a signal).
- Labels: objects up to 18 characters, paths up to 16. Steps up to 22 words.

## Cheatsheets

A page to glance at, not to read. `idea` is the category in one sentence. Then 5–9 `terms`,
3–6 `rules` (short, each starting with a verb or a plain fact), 3–6 `problems` with their fix, and a
3–6 row `compare` table with cells of 8 words at most.
