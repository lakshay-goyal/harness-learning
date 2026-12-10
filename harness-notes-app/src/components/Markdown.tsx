import React from "react";
import { Link } from "react-router-dom";
import {
  absenceBySlug,
  conceptBySlug,
  failureBySlug,
  harnessBySlug,
  stageBySlug,
  tradeoffBySlug
} from "../lib/data";

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/\.md$/, "").replace(/['"`]/g, "").replace(/\s+/g, "-");

function resolveWiki(target: string): { to: string; label: string } | null {
  const clean = target.replace(/#.*$/, "").trim();
  const slug = slugify(clean);
  if (conceptBySlug.has(slug)) return { to: `/concept/${slug}`, label: clean };
  if (failureBySlug.has(slug)) return { to: `/failure/${slug}`, label: clean };
  if (tradeoffBySlug.has(slug)) return { to: `/tradeoff/${slug}`, label: clean };
  if (absenceBySlug.has(slug)) return { to: `/absences#${slug}`, label: clean };
  if (harnessBySlug.has(slug)) return { to: `/harness/${slug}`, label: clean };
  if (stageBySlug.has(slug)) return { to: `/stage/${slug}`, label: clean };
  for (const c of conceptBySlug.values()) {
    if (c.aliases.some((a) => slugify(a) === slug)) return { to: `/concept/${c.slug}`, label: clean };
  }
  return null;
}

function inline(text: string, keyPrefix = "i"): React.ReactNode[] {
  const re =
    /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)]+\)|~~[^~]+~~)/g;
  const parts = text.split(re).filter((p) => p !== "");
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("[[") && part.endsWith("]]")) {
      const raw = part.slice(2, -2);
      const [target, label] = raw.split("|");
      const resolved = resolveWiki(target);
      const display = (label || target).replace(/#.*$/, "");
      if (resolved) {
        return (
          <Link key={key} to={resolved.to} className="md-wikilink">
            {display}
          </Link>
        );
      }
      return (
        <span key={key} className="md-wikilink unresolved" title="No page in this app yet">
          {display}
        </span>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__")))
      return <strong key={key}>{inline(part.slice(2, -2), key)}</strong>;
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_")))
      return <em key={key}>{inline(part.slice(1, -1), key)}</em>;
    if (part.startsWith("~~") && part.endsWith("~~")) return <del key={key}>{part.slice(2, -2)}</del>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <a key={key} href={link[2]} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      );
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

const isTableSep = (line: string) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
const isTableRow = (line: string) => line.trim().startsWith("|") && line.trim().endsWith("|");

function splitRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function parseList(lines: string[], start: number) {
  const items: { text: string; children: ReturnType<typeof parseList> | null }[] = [];
  let i = start;
  let baseIndent = -1;
  while (i < lines.length) {
    const line = lines[i];
    const m = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (!m) break;
    const indent = m[1].replace(/\t/g, "  ").length;
    if (baseIndent === -1) baseIndent = indent;
    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      const nested = parseList(lines, i);
      if (items.length && nested.items.length) {
        items[items.length - 1].children = nested;
        i = nested.next;
        continue;
      }
    }
    items.push({ text: m[3], children: null });
    i++;
  }
  return { items, next: i };
}

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={key++} className="md-code" data-lang={lang}>
          <code>{buf.join("\n")}</code>
        </pre>
      );
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const level = Math.min(6, h[1].length);
      const Tag = `h${Math.min(4, level + 1)}` as keyof JSX.IntrinsicElements;
      blocks.push(
        React.createElement(Tag, { key: key++, className: `md-heading level-${level}` }, inline(h[2], `h${key}`))
      );
      i++;
      continue;
    }
    if (isTableRow(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(splitRow(lines[i++]));
      blocks.push(
        <div className="md-table-wrap" key={key++}>
          <table className="md-table">
            <thead>
              <tr>
                {head.map((c, ci) => (
                  <th key={ci}>{inline(c, `th${ci}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci}>{inline(c, `td${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    if (/^([-*+]|\d+[.)])\s+/.test(line)) {
      const parsed = parseList(lines, i);
      i = parsed.next;
      blocks.push(
        <ul key={key++} className="md-list">
          {parsed.items.map((item, ii) => (
            <li key={ii}>
              {inline(item.text, `li${ii}`)}
              {item.children && (
                <ul className="md-list">
                  {item.children.items.map((ci, ci2) => (
                    <li key={ci2}>{inline(ci.text, `li${ii}-${ci2}`)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      );
      continue;
    }
    if (line.trim().startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push(
        <blockquote key={key++} className="md-quote">
          {inline(buf.join(" "), `q${key}`)}
        </blockquote>
      );
      continue;
    }
    if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(line)) {
      blocks.push(<hr key={key++} />);
      i++;
      continue;
    }
    const buf: string[] = [line];
    i++;
    while (i < lines.length) {
      const n = lines[i];
      if (
        !n.trim() ||
        /^#{1,6}\s/.test(n) ||
        n.trim().startsWith("```") ||
        /^([-*+]|\d+[.)])\s+/.test(n) ||
        isTableRow(n) ||
        n.trim().startsWith(">")
      )
        break;
      buf.push(n);
      i++;
    }
    blocks.push(
      <p key={key++} className="md-p">
        {inline(buf.join(" "), `p${key}`)}
      </p>
    );
  }

  return <div className={`md ${className}`}>{blocks}</div>;
}
