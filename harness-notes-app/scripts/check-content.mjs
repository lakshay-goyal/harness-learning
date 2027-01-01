// Checks src/content/*.json against CONTENT_GUIDE.md.
// Usage: node scripts/check-content.mjs [category ...]   (no args = all)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(APP, "src/content");
const CONCEPTS = path.resolve(APP, "../Concepts");

const typeSrc = fs.readFileSync(path.join(APP, "src/components/scene/types.ts"), "utf8");
const union = (name) => new Set([...typeSrc.match(new RegExp(`type ${name} =([^;]+);`))[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const PROPS = union("PropKind");
const FLOWS = union("FlowKind");
const STATES = union("ActorState");

const conceptSlugs = new Map();
if (fs.existsSync(CONCEPTS))
  for (const dir of fs.readdirSync(CONCEPTS, { withFileTypes: true }))
    if (dir.isDirectory())
      for (const f of fs.readdirSync(path.join(CONCEPTS, dir.name)))
        if (/^[a-z0-9].*\.md$/.test(f)) conceptSlugs.set(f.slice(0, -3), dir.name);

const words = (s) => String(s ?? "").split(/\s+/).filter(Boolean).length;
const only = process.argv.slice(2);
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && (!only.length || only.includes(f.slice(0, -5))));
const errors = [];
const seenPosts = new Set();
const covered = new Set();

function checkScene(where, s) {
  const err = (m) => errors.push(`${where}: ${m}`);
  const actors = new Map();
  const cells = new Map();
  if (s.actors.length < 3 || s.actors.length > 6) err(`needs 3-6 actors, has ${s.actors.length}`);
  for (const a of s.actors) {
    if (actors.has(a.id)) err(`duplicate actor ${a.id}`);
    actors.set(a.id, a);
    if (!PROPS.has(a.prop)) err(`unknown prop "${a.prop}"`);
    if (a.label.length > 18) err(`label "${a.label}" is over 18 characters`);
    const [c, r] = a.at;
    if (![0, 1, 2].includes(c) || ![0, 1, 2].includes(r)) err(`${a.id} is off the 3x3 board`);
    if (cells.has(`${c},${r}`)) err(`${a.id} shares a cell with ${cells.get(`${c},${r}`)}`);
    cells.set(`${c},${r}`, a.id);
  }
  const flows = new Set();
  for (const f of s.flows) {
    if (flows.has(f.id)) err(`duplicate flow ${f.id}`);
    flows.add(f.id);
    if (!FLOWS.has(f.kind)) err(`unknown flow kind "${f.kind}"`);
    if (!f.label || f.label.length > 16) err(`flow ${f.id} label must be 1-16 characters`);
    const a = actors.get(f.from)?.at;
    const b = actors.get(f.to)?.at;
    if (!a || !b) { err(`flow ${f.id} has an unknown end`); continue; }
    if (a[0] !== b[0] && a[1] !== b[1]) {
      // same corner choice as Illustration.tsx
      const options = [[b[0], a[1]], [a[0], b[1]]];
      if (!options.some(([c, r]) => !cells.has(`${c},${r}`)) || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 2)
        err(`flow ${f.id} would pass through an object; line up its ends or free a corner`);
    } else {
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 2 && cells.has(mid.join(","))) err(`flow ${f.id} passes through ${cells.get(mid.join(","))}`);
    }
  }
  if (s.steps.length < 3 || s.steps.length > 4) err(`needs 3-4 steps, has ${s.steps.length}`);
  const used = new Set();
  const focused = new Set();
  s.steps.forEach((st, i) => {
    if (words(st.text) > 22) err(`step ${i + 1} is ${words(st.text)} words (max 22)`);
    if (!st.focus?.length) err(`step ${i + 1} has no focus`);
    for (const id of st.focus || []) { focused.add(id); if (!actors.has(id)) err(`step ${i + 1} focuses unknown ${id}`); }
    if ((st.flows || []).length > 2) err(`step ${i + 1} animates more than 2 flows`);
    for (const id of st.flows || []) { used.add(id); if (!flows.has(id)) err(`step ${i + 1} uses unknown flow ${id}`); }
    for (const [id, v] of Object.entries(st.states || {})) if (!actors.has(id) || !STATES.has(v)) err(`step ${i + 1} bad state ${id}:${v}`);
    for (const [id, v] of Object.entries(st.levels || {})) if (!actors.has(id) || v < 0 || v > 1) err(`step ${i + 1} bad level ${id}:${v}`);
  });
  for (const id of flows) if (!used.has(id)) err(`flow ${id} is never used in a step`);
  for (const id of actors.keys()) if (!focused.has(id)) err(`actor ${id} is never focused; drop it`);
}

for (const file of files) {
  const name = file.slice(0, -5);
  let cat;
  try { cat = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")); } catch (e) { errors.push(`${file}: ${e.message}`); continue; }
  if (cat.slug !== name) errors.push(`${file}: slug must be "${name}"`);
  let total = 0;
  for (const p of cat.posts) {
    const where = `${name}/${p.slug}`;
    try {
      const err = (m) => errors.push(`${where}: ${m}`);
      if (seenPosts.has(p.slug)) err("duplicate post slug");
      seenPosts.add(p.slug);
      const body = [p.intro, ...p.sections.flatMap((s) => [s.heading, s.text, ...(s.list || [])]), p.compare?.pi, p.compare?.opencode, p.compare?.codex, p.remember].join(" ");
      const n = words(body);
      total += n;
      if (n < 120 || n > 260) err(`${n} words (aim for 150-250)`);
      if (words(p.title) > 7) err("title is over 7 words");
      if (words(p.summary) > 24) err("summary is over 24 words");
      if (p.sections.length < 2 || p.sections.length > 3) err("needs 2-3 sections");
      for (const h of ["pi", "opencode", "codex"]) if (words(p.compare?.[h]) > 20) err(`compare.${h} is over 20 words`);
      if (/\b(simply|obviously|trivially|vault|obsidian)\b|\[\[|\.(rs|ts|md):\d/i.test(body)) err("has a banned word, wikilink or file reference");
      for (const c of p.covers) { covered.add(c); if (conceptSlugs.size && !conceptSlugs.has(c)) err(`covers unknown concept ${c}`); }
      checkScene(where, p.scene);
    } catch (e) { errors.push(`${where}: ${e.message}`); }
  }
  const c = cat.cheatsheet;
  const range = (k, lo, hi) => { if (!c?.[k] || c[k].length < lo || c[k].length > hi) errors.push(`${name}/cheatsheet: ${k} needs ${lo}-${hi} entries`); };
  range("terms", 5, 9); range("rules", 3, 6); range("problems", 3, 6); range("compare", 3, 6);
  for (const row of c?.compare || []) for (const h of ["what", "pi", "opencode", "codex"]) if (!row[h] || words(row[h]) > 8) errors.push(`${name}/cheatsheet: "${row.what}" ${h} must be 1-8 words`);
  console.log(`${name}: ${cat.posts.length} posts, ${total} words`);
}
for (const e of errors) console.log(`  ✗ ${e}`);
if (!only.length) {
  const left = [...conceptSlugs.keys()].filter((c) => !covered.has(c));
  if (left.length) console.log(`Not in any post (left out on purpose): ${left.join(", ")}`);
}
console.log(errors.length ? `${errors.length} problems` : "OK");
process.exit(errors.length ? 1 : 0);
