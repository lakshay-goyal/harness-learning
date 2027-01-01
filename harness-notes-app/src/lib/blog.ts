import type { Category, Post } from "../content/types";

/** Reading order: each category builds on the ones before it. */
const ORDER = ["start", "loop", "tools", "prompting", "context", "caching", "model-interface", "safety", "state", "subagents", "platform"];

const files = import.meta.glob<Category>("../content/*.json", { eager: true, import: "default" });
export const categories = Object.values(files).sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

export interface Entry {
  post: Post;
  category: Category;
  minutes: number;
}

const wordCount = (p: Post) =>
  [p.intro, ...p.sections.flatMap((s) => [s.heading, s.text, ...(s.list ?? [])]), ...Object.values(p.compare ?? {}), p.remember, ...p.scene.steps.map((s) => s.text)]
    .join(" ")
    .split(/\s+/).length;

export const entries: Entry[] = categories.flatMap((category) =>
  category.posts.map((post) => ({ post, category, minutes: Math.max(1, Math.round(wordCount(post) / 200)) }))
);

export const entriesIn = (slug: string) => entries.filter((e) => e.category.slug === slug);

export function search(query: string) {
  const q = query.trim().toLowerCase();
  const rank = ({ post }: Entry) => {
    if (post.title.toLowerCase().includes(q)) return 0;
    if (post.summary.toLowerCase().includes(q) || post.covers.some((c) => c.replace(/-/g, " ").includes(q))) return 1;
    return JSON.stringify([post.intro, post.sections, post.compare, post.remember]).toLowerCase().includes(q) ? 2 : -1;
  };
  const posts = entries
    .map((e) => ({ e, r: rank(e) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.e);
  const seen = new Set<string>();
  const terms = categories
    .flatMap((category) => category.cheatsheet.terms.map((t) => ({ ...t, category })))
    .filter((t) => {
      const key = t.term.toLowerCase();
      if (!key.includes(q) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return { posts, terms };
}
