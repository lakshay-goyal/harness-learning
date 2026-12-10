import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(__dirname, "..");
const VAULT = process.env.VAULT_ROOT || path.resolve(APP, "..");
const OUT = path.join(APP, "src/data/vault.json");

const read = (p) => fs.readFileSync(p, "utf8");

function parseNote(file) {
  const raw = read(file);
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  let data = {};
  let body = raw;
  if (m) {
    try {
      data = YAML.parse(m[1]) || {};
    } catch (e) {
      console.warn("frontmatter parse failed, using lenient reader:", path.basename(file), e.message);
      data = {};
      for (const line of m[1].split(/\r?\n/)) {
        const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
        if (!kv) continue;
        const [, k, v] = kv;
        if (v.startsWith("[") && v.endsWith("]")) {
          data[k] = v
            .slice(1, -1)
            .split(",")
            .map((s) => s.trim().replace(/^["']|["']$/g, ""))
            .filter(Boolean);
        } else {
          data[k] = v.trim().replace(/^["']|["']$/g, "");
        }
      }
    }
    body = raw.slice(m[0].length);
  }
  return { data, body: body.trim(), raw };
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function firstBoldBullet(body, label) {
  const re = new RegExp(`\\*\\*${label}\\*\\*\\s*([\\s\\S]*?)(?=\\n\\s*\\n\\*\\*|\\n##|$)`, "i");
  const m = body.match(re);
  if (!m) return "";
  const lines = m[1].split(/\r?\n/);
  const bullet = lines.find((l) => /^[-*]\s+/.test(l.trim()));
  const text = bullet ? bullet.replace(/^[-*]\s+/, "") : lines.find((l) => l.trim()) || "";
  return stripLinks(text).replace(/\s+/g, " ").trim();
}

const slugify = (s) =>
  String(s)
    .replace(/\.md$/, "")
    .trim()
    .toLowerCase()
    .replace(/['"`]/g, "")
    .replace(/\s+/g, "-");

const WIKILINK = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g;

function wikilinks(body) {
  const out = [];
  for (const m of body.matchAll(WIKILINK)) {
    out.push({ target: m[1].trim(), label: m[2]?.trim() || m[1].trim() });
  }
  return out;
}

function stripLinks(text) {
  return text
    .replace(WIKILINK, (_all, target, label) => label || target)
    .replace(/\*\*|__|\*|_|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function section(body, names) {
  const lines = body.split(/\r?\n/);
  let capture = false;
  const buf = [];
  for (const line of lines) {
    const h = line.match(/^##+\s+(.*)$/);
    if (h) {
      const title = h[1].trim().toLowerCase();
      if (names.some((n) => title === n.toLowerCase() || title.startsWith(n.toLowerCase()))) {
        capture = true;
        continue;
      }
      if (capture) break;
      continue;
    }
    if (capture) buf.push(line);
  }
  return buf.join("\n").trim();
}

function firstParagraph(body) {
  const clean = body
    .replace(/^#\s+.*$/m, "")
    .replace(/^>\s?/gm, "")
    .trim();
  const blocks = clean.split(/\n\s*\n/);
  for (const b of blocks) {
    const t = b.trim();
    if (!t || t.startsWith("|") || t.startsWith("```")) continue;
    if (/^[-*]\s/.test(t)) continue;
    return stripLinks(t);
  }
  return "";
}

function firstMeaningfulBullet(body) {
  const clean = body.replace(/^#\s+.*$/m, "").trim();
  const bullets = clean.split(/\n/).filter((l) => /^[-*]\s+/.test(l.trim()));
  if (bullets.length) return stripLinks(bullets[0].replace(/^[-*]\s+/, ""));
  return firstParagraph(body);
}

function clip(text, n = 430) {
  if (!text) return "";
  let t = text;
  if (t.length > n) {
    t = t.slice(0, n);
    const cut = Math.max(t.lastIndexOf(". "), t.lastIndexOf("; "));
    if (cut > n * 0.55) t = t.slice(0, cut + 1);
    else t = t.trimEnd() + "…";
  }
  return t;
}

function boldSection(body, label) {
  const re = new RegExp(`\\*\\*${label}\\*\\*\\s*[—–-]?\\s*([\\s\\S]*?)(?=\\n\\s*\\n\\*\\*|\\n##|$)`, "i");
  const m = body.match(re);
  if (!m) return "";
  return stripLinks(m[1].split(/\n?Related:/i)[0])
    .replace(/\s+/g, " ")
    .trim();
}

function softStrip(text) {
  return text.replace(WIKILINK, (_a, t, l) => l || t).replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
}

function mechSteps(mech) {
  if (!mech) return [];
  const out = [];
  for (const line of mech.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:\d+\.|[-*])\s+(.*)$/);
    if (!m) continue;
    let t = m[1];
    const bold = t.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
    let title = "";
    if (bold) {
      title = softStrip(bold[1]).replace(/[:.]$/, "");
      t = bold[2];
    }
    const text = clip(
      softStrip(t.replace(/`[^`]*(?:\/|\.(?:ts|rs|tsx|js|md|py):?\d*)[^`]*`/g, "").replace(/`:?\d+(?:-\d+)?`/g, ""))
        .replace(/\(\s*(?:[,;:]\s*)*(?:and|or|,|;|\s)*\)/g, "")
        .replace(/^[:—–-]\s*/, "")
        .replace(/\s+([,.;:])/g, "$1")
        .replace(/\s{2,}/g, " "),
      300
    );
    if (text.length > 8) out.push({ title, text });
    if (out.length >= 8) break;
  }
  return out;
}

// ---------- stage metadata ----------
const STAGE_ORDER = [
  "loop",
  "model-interface",
  "tools",
  "prompting",
  "context",
  "caching",
  "safety",
  "state",
  "subagents",
  "platform"
];

const STAGE_META = {
  loop: {
    title: "The Loop",
    kicker: "The heartbeat",
    blurb:
      "The repeating cycle that lets an agent think, act, look at the result, and decide what to do next.",
    question: "What happens between your message and the finished answer?"
  },
  "model-interface": {
    title: "Model Interface",
    kicker: "The conversation with the brain",
    blurb:
      "Every harness has to turn many different AI providers into one steady stream of words, tool calls and errors.",
    question: "How does the harness talk to so many different AI models?"
  },
  tools: {
    title: "Tools",
    kicker: "The agent's hands",
    blurb:
      "Reading files, running commands, searching, editing, browsing — tools are how a model turns words into changes in the real world.",
    question: "How does a model actually do things instead of just talking?"
  },
  prompting: {
    title: "Prompting",
    kicker: "The briefing",
    blurb:
      "The instructions, environment facts and context files that tell the model who it is, where it is and what it may do.",
    question: "What is the model told before it starts working?"
  },
  context: {
    title: "Context & Memory",
    kicker: "The desk space",
    blurb:
      "Models only see what fits in their context window. Harnesses compress, prune and summarize so long sessions still fit.",
    question: "What happens when the conversation gets too long?"
  },
  caching: {
    title: "Caching",
    kicker: "Not paying twice",
    blurb:
      "Providers can reuse the beginning of a prompt. Smart harnesses keep that beginning byte-stable so long sessions stay cheap and fast.",
    question: "How do harnesses keep repeated prompts cheap?"
  },
  safety: {
    title: "Safety & Permissions",
    kicker: "The guardrails",
    blurb:
      "Approvals, permission rules, sandboxes and trust gates decide what the agent may touch — and what it must ask about first.",
    question: "How is an agent stopped from doing something destructive?"
  },
  state: {
    title: "State & Sessions",
    kicker: "The diary",
    blurb:
      "Sessions need to survive crashes, resume later, fork into branches, and remember what happened without keeping everything in memory.",
    question: "Where does the conversation actually live?"
  },
  subagents: {
    title: "Subagents & Modes",
    kicker: "The helpers",
    blurb:
      "Harnesses can delegate work to child agents, review agents and read-only planning modes — each with its own context and permissions.",
    question: "How does one agent ask another agent for help?"
  },
  platform: {
    title: "Platform & Integrations",
    kicker: "The harbour",
    blurb:
      "Plugins, SDKs, headless modes, remote hosts, terminals and sharing turn a harness from a script into a product.",
    question: "How does the harness fit into the rest of your tools?"
  }
};

// ---------- collect ----------
const concepts = [];
const groups = [];
const failures = [];
const tradeoffs = [];
const absences = [];
const implementations = [];
const harnesses = [];

const conceptDirs = fs.existsSync(path.join(VAULT, "Concepts"))
  ? fs.readdirSync(path.join(VAULT, "Concepts"), { withFileTypes: true })
  : [];

for (const d of conceptDirs.filter((x) => x.isDirectory())) {
  const key = d.name.replace(/^\d+-/, "");
  for (const file of walk(path.join(VAULT, "Concepts", d.name))) {
    const note = parseNote(file);
    const slug = slugify(path.basename(file));
    if (note.data.type === "group") {
      const links = wikilinks(section(note.body, ["Concepts"]));
      groups.push({
        slug: key,
        folder: d.name,
        title: STAGE_META[key]?.title || key,
        blurb: STAGE_META[key]?.blurb || firstParagraph(note.body),
        scope: section(note.body, ["Scope"]),
        body: note.body,
        concepts: links.map((l) => slugify(l.target)).filter((s) => s !== slug),
        failures: wikilinks(section(note.body, ["Failures"])).map((l) => slugify(l.target))
      });
      continue;
    }
    if (note.data.type !== "concept") continue;
    const related = wikilinks(section(note.body, ["Related"])).map((l) => slugify(l.target));
    const failLinks = wikilinks(section(note.body, ["Failures"])).map((l) => slugify(l.target));
    const tradeLinks = wikilinks(section(note.body, ["Tradeoffs"])).map((l) => slugify(l.target));
    concepts.push({
      slug,
      name: slug.replace(/-/g, " "),
      stage: key,
      substage: note.data.stage || "",
      tier: note.data.tier || "variant",
      harnesses: Array.isArray(note.data.harnesses) ? note.data.harnesses : [],
      aliases: Array.isArray(note.data.aliases) ? note.data.aliases.map(String) : [],
      summary: firstParagraph(note.body),
      design: section(note.body, ["Design space"]),
      related: [...new Set(related.filter((r) => r && r !== slug))],
      failures: failLinks.filter((f) => f && f !== slug),
      tradeoffs: tradeLinks.filter((t) => t && t !== slug)
    });
  }
}

for (const file of walk(path.join(VAULT, "Failures"))) {
  const note = parseNote(file);
  if (note.data.type !== "failure") continue;
  const slug = slugify(path.basename(file));
  failures.push({
    slug,
    name: slug.replace(/-/g, " "),
    stage: dStage(path.dirname(file)),
    concepts: (note.data.concepts || []).map(String).map(slugify),
    harnesses: (note.data.harnesses || []).map(String),
    symptom: clip(boldSection(note.body, "Symptom"), 380),
    rootCause: clip(boldSection(note.body, "Root cause"), 380),
    lesson: clip(boldSection(note.body, "Lesson"), 380),
    body: note.body
  });
}

function dStage(dir) {
  const base = path.basename(dir);
  return base.replace(/^\d+-/, "");
}

for (const file of walk(path.join(VAULT, "Tradeoffs"))) {
  const note = parseNote(file);
  if (note.data.type !== "tradeoff") continue;
  const slug = slugify(path.basename(file));
  tradeoffs.push({
    slug,
    name: slug.replace(/-/g, " "),
    concepts: (note.data.concepts || []).map(String).map(slugify),
    harnesses: (note.data.harnesses || []).map(String),
    summary: firstParagraph(note.body),
    body: note.body
  });
}

for (const file of walk(path.join(VAULT, "Absences"))) {
  const note = parseNote(file);
  if (note.data.type !== "absence") continue;
  const slug = slugify(path.basename(file));
  absences.push({
    slug,
    name: slug.replace(/-/g, " "),
    harnesses: (note.data.harnesses || []).map(String),
    missing:
      firstMeaningfulBullet(section(note.body, ["What's missing", "What’s missing", "Whats missing"])) ||
      firstBoldBullet(note.body, "What's missing") ||
      firstBoldBullet(note.body, "What’s missing") ||
      clip(firstParagraph(note.body), 240),
    body: note.body
  });
}

for (const file of walk(path.join(VAULT, "Implementations"))) {
  const note = parseNote(file);
  if (note.data.type !== "implementation") continue;
  const concept = slugify(note.data.concept || "");
  const harness = String(note.data.harness || "");
  const mech = section(note.body, ["Mechanism"]);
  implementations.push({
    slug: slugify(path.basename(file)),
    concept,
    harness,
    commit: String(note.data.commit || ""),
    files: note.data.files || [],
    excerpt: clip(firstMeaningfulBullet(mech) || firstParagraph(note.body), 480),
    steps: mechSteps(mech),
    body: note.body
  });
}

for (const file of walk(path.join(VAULT, "Harnesses"))) {
  const note = parseNote(file);
  if (note.data.type !== "harness") continue;
  const slug = slugify(path.basename(file));
  harnesses.push({
    slug,
    name: slug,
    repo: note.data.repo || "",
    commit: String(note.data.commit || ""),
    language: note.data.language || "",
    studied: String(note.data.studied || ""),
    summary: firstParagraph(note.body),
    body: note.body
  });
}

// ---------- resolve references ----------
const bySlug = new Map(concepts.map((c) => [c.slug, c]));
for (const c of concepts) {
  c.related = c.related.filter((s) => bySlug.has(s) && s !== c.slug);
}
for (const f of failures) {
  f.concepts = f.concepts.filter((s) => bySlug.has(s));
  for (const c of f.concepts) bySlug.get(c).failures.push(f.slug);
}
for (const c of concepts) c.failures = [...new Set(c.failures)].filter((s) => failures.some((f) => f.slug === s));
for (const t of tradeoffs) {
  t.concepts = t.concepts.filter((s) => bySlug.has(s));
  for (const c of t.concepts) bySlug.get(c).tradeoffs.push(t.slug);
}
for (const c of concepts) c.tradeoffs = [...new Set(c.tradeoffs)].filter((s) => tradeoffs.some((t) => t.slug === s));

for (const c of concepts) {
  c.implementations = implementations
    .filter((i) => i.concept === c.slug)
    .map((i) => ({ harness: i.harness, excerpt: i.excerpt, steps: i.steps, commit: i.commit, files: i.files, slug: i.slug }));
}

// stage stats
const stages = STAGE_ORDER.map((key, idx) => {
  const cs = concepts.filter((c) => c.stage === key);
  const fs = failures.filter((f) => f.stage === key);
  const group = groups.find((g) => g.slug === key);
  return {
    slug: key,
    index: idx + 1,
    ...STAGE_META[key],
    conceptCount: cs.length,
    failureCount: fs.length,
    mustHave: cs.filter((c) => c.tier === "must-have").length,
    harnessCounts: {
      pi: cs.filter((c) => c.harnesses.includes("pi")).length,
      opencode: cs.filter((c) => c.harnesses.includes("opencode")).length,
      codex: cs.filter((c) => c.harnesses.includes("codex")).length
    },
    groupScope: group?.scope || ""
  };
});

concepts.sort((a, b) => {
  const ai = STAGE_ORDER.indexOf(a.stage);
  const bi = STAGE_ORDER.indexOf(b.stage);
  return ai - bi || a.name.localeCompare(b.name);
});

// ---------- generated copy merge ----------
const copyDir = path.join(APP, "src/data/copy");
const copy = {};
if (fs.existsSync(copyDir)) {
  for (const f of fs.readdirSync(copyDir).filter((f) => f.endsWith(".json"))) {
    try {
      const parsed = JSON.parse(read(path.join(copyDir, f)));
      const entries = Array.isArray(parsed) ? parsed : parsed.entries || [];
      for (const e of entries) {
        if (e?.slug) copy[slugify(e.slug)] = e;
      }
    } catch (e) {
      console.warn("copy parse failed:", f, e.message);
    }
  }
}

const stageFallbackAnalogy = {
  loop: "A kitchen pass: the order goes in, the cook works, the plate comes back — and only when the plate is right does the next order start.",
  "model-interface": "A universal power adapter: many different wall sockets on one side, one steady plug on the other.",
  tools: "A craftsperson's belt: each tool does one job well, and the right tool makes an impossible task ordinary.",
  prompting: "A new colleague's first-day briefing: who we are, where the coffee is, what needs doing and what not to touch.",
  context: "A desk that only fits so much paper: you keep the current page close and archive the rest into a short note.",
  caching: "A photocopier that remembers the last document: the unchanged first pages come out at a tenth of the price.",
  safety: "A building's access control: some doors open automatically, some need a badge, and some stay locked.",
  state: "A ship's logbook: you write down what happened as events, so the story can be replayed after a storm.",
  subagents: "A head chef delegating prep to line cooks: each gets a clear task, a station and a report back.",
  platform: "A harbour: many ships, one set of docks, and rules that let everything load and unload in the same place."
};

for (const c of concepts) {
  const g = copy[c.slug];
  c.copy = g
    ? {
        oneLiner: g.oneLiner || c.summary,
        plain: g.plain || "",
        analogy: g.analogy || null,
        why: Array.isArray(g.why) ? g.why : [],
        how: Array.isArray(g.how) ? g.how : [],
        harnesses: g.harnesses && typeof g.harnesses === "object" ? g.harnesses : {},
        gotchas: Array.isArray(g.gotchas) ? g.gotchas : [],
        takeaway: g.takeaway || ""
      }
    : {
        oneLiner: c.summary,
        plain: `${c.summary}\n\nThis note explains the idea in the wider story of the ${STAGE_META[c.stage]?.title || c.stage} stage. Use the diagram and harness cards below to see how each harness approaches it.`,
        analogy: { title: "Think of it like…", body: stageFallbackAnalogy[c.stage] || "" },
        why: [],
        how: [],
        harnesses: {},
        gotchas: [],
        takeaway: ""
      };
}

// ---------- constants ----------
const constantsByConcept = {};
const constFile = path.join(VAULT, "Constants.md");
if (fs.existsSync(constFile)) {
  let stage = "";
  for (const line of read(constFile).split(/\r?\n/)) {
    const h = line.match(/^##\s+\d+-(.+)$/);
    if (h) stage = h[1].trim();
    if (!line.startsWith("|") || /^\|\s*-/.test(line) || /constant \(neutral\)/.test(line)) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
    if (cells.length < 7) continue;
    const links = wikilinks(cells[0]).map((l) => slugify(l.target));
    const name = cells[0].replace(WIKILINK, "").replace(/\*\*|`/g, "").replace(/[·\s]+$/, "").replace(/\s+/g, " ").trim();
    const soft = (c) => (c || "").replace(WIKILINK, (_a, t, l) => l || t).replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
    const val = (c) => clip(soft(c), 160);
    const row = { name, stage, pi: val(cells[1]), opencode: val(cells[3]), codex: val(cells[5]), tradeoff: clip(soft(cells[7]), 220) };
    for (const l of links) (constantsByConcept[l] ||= []).push(row);
  }
}
for (const c of concepts) c.constants = (constantsByConcept[c.slug] || []).slice(0, 8);

// ---------- digests ----------
const digests = [];
for (const file of walk(path.join(VAULT, "Digests"))) {
  const note = parseNote(file);
  digests.push({
    slug: slugify(path.basename(file)),
    harness: String(note.data.harness || ""),
    date: String(note.data.date || ""),
    body: note.body
  });
}
digests.sort((a, b) => a.date.localeCompare(b.date));

// ---------- authored content (scenes, learn, profiles) ----------
// Parsed tolerantly so a half-written file never breaks the app.
const contentOut = path.join(APP, "src/data/content.json");
const content = { scenes: {}, learn: {}, profiles: null, skipped: [] };
const tryJson = (f) => {
  try {
    return JSON.parse(read(f));
  } catch (e) {
    content.skipped.push(path.relative(APP, f));
    console.warn("content skipped (invalid JSON):", path.relative(APP, f));
    return null;
  }
};
const sceneDir = path.join(APP, "src/data/scenes");
if (fs.existsSync(sceneDir)) {
  for (const f of fs.readdirSync(sceneDir).filter((x) => x.endsWith(".json"))) {
    const data = tryJson(path.join(sceneDir, f));
    if (data) for (const [k, v] of Object.entries(data)) if (v && Array.isArray(v.actors) && v.actors.length) content.scenes[k] = v;
  }
}
const learnDir = path.join(APP, "src/data/learn");
if (fs.existsSync(learnDir)) {
  for (const f of fs.readdirSync(learnDir).filter((x) => x.endsWith(".json"))) {
    const data = tryJson(path.join(learnDir, f));
    if (data) content.learn[f.replace(/\.json$/, "")] = data;
  }
}
const profFile = path.join(APP, "src/data/harness-profiles.json");
if (fs.existsSync(profFile)) content.profiles = tryJson(profFile);
fs.writeFileSync(contentOut, JSON.stringify(content));
console.log(`content.json written: ${Object.keys(content.scenes).length} scenes, learn [${Object.keys(content.learn).join(", ")}], profiles ${content.profiles ? "yes" : "no"}`);

const payload = {
  meta: {
    generatedAt: new Date().toISOString(),
    counts: {
      concepts: concepts.length,
      failures: failures.length,
      tradeoffs: tradeoffs.length,
      absences: absences.length,
      implementations: implementations.length,
      harnesses: harnesses.length,
      generatedCopy: Object.keys(copy).length
    }
  },
  stages,
  harnesses,
  concepts,
  failures,
  tradeoffs,
  absences,
  digests
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(payload));
console.log(
  `vault.json written: ${payload.meta.counts.concepts} concepts, ${payload.meta.counts.failures} failures, ` +
    `${payload.meta.counts.tradeoffs} tradeoffs, ${payload.meta.counts.absences} absences, ` +
    `copy ${payload.meta.counts.generatedCopy}/${payload.meta.counts.concepts}`
);
