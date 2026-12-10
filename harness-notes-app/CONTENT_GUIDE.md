# Writing guide — beginner copy for the Harness Atlas app

You are writing the reader-facing copy for a visual notes app. The reader is smart but has **no background in AI engineering**. They have never heard of a "turn loop", "prompt cache", "sandbox" or "context window".

Your job: read the dense source note and translate it into warm, plain English that a curious friend could follow. Keep every fact anchored to the note. Do not invent numbers, names or behaviours.

## Voice

- Second person, conversational, calm. “When you type a message, the harness…”
- Short sentences. One idea each.
- Explain a term the first time you use it, in the same sentence. Example: “The *context window* is the model's working desk — everything it can see at once.”
- Prefer concrete nouns and everyday analogies over abstractions.
- Never say “simply”, “just”, “obviously”, “as you know”, or “in order to”.
- No hype. No “game-changer”, “revolutionary”.
- Do not use markdown, wikilinks, bullet characters or emoji inside JSON strings.
- British or American spelling is fine; be consistent within a file.

## Structure per concept

Return a JSON array of entries (no wrapper object needed, but `{ "entries": [...] }` is also accepted).

```json
{
  "slug": "turn-loop",
  "name": "Turn Loop",
  "oneLiner": "The repeating cycle that lets an agent act, look at the result and decide what to do next.",
  "plain": "A coding agent does not write a whole answer in one breath. It takes one step, uses a tool, looks at what came back, and then decides the next step. The turn loop is that rhythm. One trip around the loop is called a turn: the harness sends the conversation to the model, the model streams back text and maybe a request to use a tool, the harness runs that tool, appends the result, and asks the model again. The loop stops when the model has nothing left to do — no pending tool calls and no new message waiting.\n\nWithout a clear rule for when to continue, the harness has to guess from fragile signals like a stop word or the presence of a tool call. Get that wrong and half-finished answers get acted on, or a second request collides with the first. The loop is deliberately boring: one small, well-defined step at a time.",
  "analogy": { "title": "The kitchen pass", "body": "Think of a restaurant kitchen. The order goes in, the cook makes one plate, the pass checks it, and only then does the next order start. The kitchen does not cook the entire menu in one go." },
  "why": [
    "It gives the agent a safe place to stop and check reality after every action.",
    "A clear continue rule prevents half-finished or truncated answers from being executed.",
    "Separating one small turn from the wider session lets retries, queues and cleanup live outside the hot path."
  ],
  "how": [
    { "title": "Send the conversation", "body": "The harness packages the history, the instructions and the available tools into one request." },
    { "title": "Stream the reply", "body": "The model sends text, and sometimes a structured request to use a tool, back in pieces." },
    { "title": "Run the tools", "body": "The harness executes each requested tool and captures the output as a new message." },
    { "title": "Check the exit", "body": "If there are no pending tool calls and nothing new from the user, the turn ends. Otherwise it goes around again." }
  ],
  "harnesses": {
    "pi": "Pi keeps an explicit inner loop for model steps and an outer loop for follow-up messages. It has no hard turn cap and relies on the user or a budget to stop very long runs.",
    "opencode": "OpenCode re-reads the conversation from its database on every step instead of keeping it in memory. Its newer runtime separates the inner model loop from an outer queue of waiting messages.",
    "codex": "Codex nests four loops: a task wrapper, an outer turn loop, a retry loop per request and a stream loop. Tools can start as soon as their call arrives, before the stream finishes."
  },
  "gotchas": [
    { "title": "A stop word is not proof of completion", "body": "Some providers report 'stop' even when they have just asked for a tool. The harness must check for pending work, not trust the label." },
    { "title": "Re-entrancy", "body": "If a second request starts while the first is still running, both can write to the same history. Most harnesses queue new input instead of starting a second loop." }
  ],
  "takeaway": "The loop is the agent's heartbeat: one small step, one check of reality, then decide whether to go again."
}
```

## Rules

1. Cover **every concept note** in the assigned folder. Skip only the group overview file (e.g. `Loop.md`, `Tools.md`).
2. The `slug` must be the note's filename in lowercase with spaces replaced by hyphens (e.g. `os-level-sandbox`).
3. `harnesses` must only include harnesses listed in the note's frontmatter (`pi`, `opencode`, `codex`). If a harness is absent, omit that key. Write 1–2 plain sentences per included harness, focused on *how it differs*, not a feature list.
4. `why`, `how` and `gotchas` must be grounded in the note's “Why”, “Design space” and “Failures” sections. You may simplify, but not change the claim.
5. Keep the whole entry roughly **150–230 words**. The visuals carry detail; the copy carries understanding.
6. If the note is highly technical, lead with the problem it solves, then the mechanism, then the trade-off. Do not enumerate every alias or file path.
7. Never mention the vault, the note, Obsidian, “as stated above”, or the writing process.
8. Output valid JSON. Escape double quotes inside strings. No trailing commas.

## Files

Write exactly one file per assigned stage:

- `harness-notes-app/src/data/copy/01-loop.json`
- `harness-notes-app/src/data/copy/02-model-interface.json`
- … through `10-platform.json`

Use the numbered folder name for the filename. Do not touch any other file.

## Scenes, lessons and profiles

Concept pages now lead with an animated scene instead of the archetype diagram. Scenes
live in `src/data/scenes/<stage>.json` and follow `SCENE_GUIDE.md` (props, flows, steps,
the harness lens, and the numbers block). The same plain-language rules apply: short
sentences, everyday words, no file paths or code in scene text, and every harness claim
backed by the vault note it came from.

After editing any scene, lesson or profile file run:

```bash
node scripts/validate-scenes.mjs            # every scene file
node scripts/validate-scenes.mjs src/data/learn/foundations.json
npm run extract                              # rebuild content.json
```
