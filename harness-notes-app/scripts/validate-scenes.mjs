// Validate scene JSON files against SCENE_GUIDE.md.
// Usage: node scripts/validate-scenes.mjs [file.json ...]   (no args = every file in src/data/scenes)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(__dirname, "..");
const VAULT = process.env.VAULT_ROOT || path.resolve(APP, "..");

export const PROPS = [
  "user", "agent", "harness", "model", "provider", "helper", "router", "server", "screen",
  "terminal", "tool", "editor", "search", "network", "plugin", "file", "folder", "database",
  "log", "queue", "message", "prompt", "book", "checklist", "context", "compressor", "cache",
  "budget", "clock", "shield", "gate", "lock", "sandbox", "key", "alarm", "branch", "camera", "trash"
];
const FLOW_KINDS = ["request", "result", "data", "error", "control"];
const STATES = ["idle", "busy", "ok", "bad", "off", "open", "closed"];
const TONES = ["local", "cloud", "safe", "danger", "neutral"];
const SCEN_KINDS = ["normal", "failure", "compare"];
const HARNESSES = ["pi", "opencode", "codex"];
const BANNED = /\b(simply|obviously|trivially)\b|\[\[|`|[0-9a-f]{9,10}\b|packages\/|codex-rs\/|\.ts:\d|\.rs:\d/i;

// concept slug -> { stage, harnesses }
function conceptIndex() {
  const idx = new Map();
  const root = path.join(VAULT, "Concepts");
  if (!fs.existsSync(root)) return idx;
  for (const d of fs.readdirSync(root)) {
    const dir = path.join(root, d);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".md")) continue;
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      if (!/^type:\s*concept/m.test(raw)) continue;
      const h = raw.match(/^harnesses:\s*\[([^\]]*)\]/m);
      idx.set(f.replace(/\.md$/, "").toLowerCase(), {
        stage: d.replace(/^\d+-/, ""),
        harnesses: h ? h[1].split(",").map((s) => s.trim()).filter(Boolean) : []
      });
    }
  }
  return idx;
}

function validateScene(key, s, concept, errs, warns) {
  const e = (m) => errs.push(`${key}: ${m}`);
  const w = (m) => warns.push(`${key}: ${m}`);
  const txt = (v, where, max) => {
    if (typeof v !== "string" || !v.trim()) return e(`${where} missing`);
    if (BANNED.test(v)) e(`${where} contains banned word/path/hash/markdown: "${v.match(BANNED)[0]}"`);
    if (max && v.split(/\s+/).length > max) w(`${where} over ${max} words`);
  };
  if (!s || typeof s !== "object") return e("not an object");
  if (!s.simple) e("simple missing");
  else {
    txt(s.simple.oneLiner, "simple.oneLiner", 22);
    txt(s.simple.eli5, "simple.eli5", 70);
    txt(s.simple.plain, "simple.plain", 140);
    if (!Array.isArray(s.simple.terms)) e("simple.terms must be array");
    else s.simple.terms.forEach((t, i) => { txt(t.term, `terms[${i}].term`); txt(t.meaning, `terms[${i}].meaning`, 40); });
  }
  const ids = new Set();
  const cells = new Set();
  if (!Array.isArray(s.actors) || s.actors.length < 2 || s.actors.length > 9) e("actors must be 2..9");
  for (const a of s.actors || []) {
    if (!a.id) e("actor without id");
    if (ids.has(a.id)) e(`duplicate actor id ${a.id}`);
    ids.add(a.id);
    if (!PROPS.includes(a.prop)) e(`actor ${a.id} unknown prop "${a.prop}"`);
    txt(a.label, `actor ${a.id}.label`, 4);
    txt(a.note, `actor ${a.id}.note`, 40);
    if (!Array.isArray(a.at) || a.at.length !== 2) e(`actor ${a.id}.at must be [col,row]`);
    else {
      const [c, r] = a.at;
      if (!(c >= 0 && c <= 6 && r >= 0 && r <= 4 && Number.isInteger(c) && Number.isInteger(r))) e(`actor ${a.id}.at out of grid 0..6 x 0..4`);
      const k = `${c},${r}`;
      if (cells.has(k)) e(`actor ${a.id} shares cell ${k}`);
      cells.add(k);
    }
  }
  for (const z of s.zones || []) {
    if (!TONES.includes(z.tone)) e(`zone ${z.id} bad tone`);
    txt(z.label, `zone ${z.id}.label`, 4);
  }
  const fids = new Set();
  for (const f of s.flows || []) {
    if (fids.has(f.id)) e(`duplicate flow ${f.id}`);
    fids.add(f.id);
    if (!ids.has(f.from) || !ids.has(f.to)) e(`flow ${f.id} bad endpoint`);
    if (f.from === f.to) e(`flow ${f.id} loops to itself`);
    if (!FLOW_KINDS.includes(f.kind)) e(`flow ${f.id} bad kind`);
    if (f.label) txt(f.label, `flow ${f.id}.label`, 4);
  }
  if (!Array.isArray(s.scenarios) || !s.scenarios.length || s.scenarios.length > 3) e("scenarios must be 1..3");
  (s.scenarios || []).forEach((sc, si) => {
    if (!SCEN_KINDS.includes(sc.kind)) e(`scenario ${si} bad kind`);
    if (si === 0 && sc.kind !== "normal") e("first scenario must be normal");
    txt(sc.title, `scenario ${si}.title`, 5);
    if (!Array.isArray(sc.steps) || sc.steps.length < 2 || sc.steps.length > 8) e(`scenario ${sc.id} steps must be 2..8`);
    (sc.steps || []).forEach((st, i) => {
      const where = `${sc.id}.step${i}`;
      txt(st.title, `${where}.title`, 6);
      txt(st.text, `${where}.text`, 45);
      for (const k of ["show", "focus"]) for (const id of st[k] || []) if (!ids.has(id)) e(`${where}.${k} unknown actor ${id}`);
      for (const id of st.flows || []) if (!fids.has(id)) e(`${where}.flows unknown flow ${id}`);
      for (const [id, v] of Object.entries(st.states || {})) {
        if (!ids.has(id)) e(`${where}.states unknown actor ${id}`);
        if (!STATES.includes(v)) e(`${where}.states bad state ${v}`);
      }
      for (const [id, v] of Object.entries(st.levels || {})) {
        if (!ids.has(id)) e(`${where}.levels unknown actor ${id}`);
        if (typeof v !== "number" || v < 0 || v > 1) e(`${where}.levels ${id} must be 0..1`);
      }
      if (st.say) {
        if (!ids.has(st.say.actor)) e(`${where}.say unknown actor`);
        txt(st.say.text, `${where}.say.text`, 10);
      }
    });
  });
  const expected = concept ? concept.harnesses : [];
  for (const h of Object.keys(s.lens || {})) {
    if (!HARNESSES.includes(h)) e(`lens unknown harness ${h}`);
    if (concept && !expected.includes(h)) e(`lens has ${h} but concept harnesses are [${expected}]`);
    const l = s.lens[h];
    txt(l.note, `lens.${h}.note`, 50);
    for (const id of [...(l.highlight || []), ...(l.missing || [])]) if (!ids.has(id)) e(`lens.${h} unknown actor ${id}`);
  }
  if (concept) for (const h of expected) if (!s.lens || !s.lens[h]) e(`lens missing ${h}`);
  for (const [i, n] of (s.numbers || []).entries()) {
    txt(n.label, `numbers[${i}].label`, 8);
    const vals = Object.entries(n.values || {});
    if (vals.length < 2) e(`numbers[${i}] needs >=2 harness values`);
    for (const [h, v] of vals) {
      if (!HARNESSES.includes(h)) e(`numbers[${i}] unknown harness ${h}`);
      if (v !== null && typeof v !== "number") e(`numbers[${i}].${h} must be number or null`);
    }
  }
}

export function validateFile(file, idx = conceptIndex()) {
  const errs = [];
  const warns = [];
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    return { errs: [`${path.basename(file)}: invalid JSON: ${err.message}`], warns, keys: [] };
  }
  const stage = path.basename(file, ".json");
  if (Array.isArray(data.topics)) {
    for (const t of data.topics) {
      if (!t.slug || !t.title) errs.push(`topic without slug/title`);
      if (!Array.isArray(t.sections) || !t.sections.length) errs.push(`${t.slug}: sections missing`);
      for (const r of t.related || []) if (!idx.has(r)) errs.push(`${t.slug}: related "${r}" is not a concept slug`);
      validateScene(`topic:${t.slug}`, t.scene, null, errs, warns);
    }
    return { errs, warns, keys: data.topics.map((t) => t.slug) };
  }
  if (Array.isArray(data.terms)) {
    for (const t of data.terms) {
      if (!t.term || !t.meaning) errs.push(`glossary entry missing term/meaning`);
      for (const r of t.related || []) if (!idx.has(r)) errs.push(`${t.term}: related "${r}" is not a concept slug`);
    }
    return { errs, warns, keys: data.terms.map((t) => t.term) };
  }
  for (const [key, scene] of Object.entries(data)) {
    if (key.startsWith("stage:")) {
      validateScene(key, scene, null, errs, warns);
      continue;
    }
    const c = idx.get(key);
    if (!c) errs.push(`${key}: not a concept slug`);
    else if (c.stage !== stage) warns.push(`${key}: concept is in stage ${c.stage}, file is ${stage}`);
    validateScene(key, scene, c, errs, warns);
  }
  const missing = [...idx.entries()].filter(([, c]) => c.stage === stage).map(([k]) => k).filter((k) => !data[k]);
  if (missing.length) warns.push(`${stage}: ${missing.length} concepts without a scene: ${missing.join(", ")}`);
  if (!data[`stage:${stage}`]) warns.push(`${stage}: no stage:${stage} overview scene`);
  return { errs, warns, keys: Object.keys(data) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(APP, "src/data/scenes");
  const files = process.argv.slice(2).length
    ? process.argv.slice(2)
    : fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
  const idx = conceptIndex();
  let bad = 0;
  for (const f of files) {
    const { errs, warns, keys } = validateFile(f, idx);
    console.log(`${path.basename(f)}: ${keys.length} scenes, ${errs.length} errors, ${warns.length} warnings`);
    for (const m of errs) console.log("  ERROR " + m);
    for (const m of warns) console.log("  warn  " + m);
    bad += errs.length;
  }
  console.log(bad ? `FAILED (${bad} errors)` : "OK");
  process.exit(bad ? 1 : 0);
}
