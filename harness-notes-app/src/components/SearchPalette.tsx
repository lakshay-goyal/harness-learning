import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowUpRight, BookOpen, Layers, Network, Search, Scale } from "lucide-react";
import { searchAll, vault } from "../lib/data";

export interface SearchHit {
  type: string;
  slug: string;
  title: string;
  sub: string;
  to: string;
}

const typeMeta: Record<string, { label: string; icon: React.ReactNode }> = {
  concept: { label: "Concept", icon: <BookOpen size={13} /> },
  stage: { label: "Stage", icon: <Layers size={13} /> },
  failure: { label: "Failure", icon: <AlertTriangle size={13} /> },
  tradeoff: { label: "Tradeoff", icon: <Scale size={13} /> },
  absence: { label: "Absence", icon: <Network size={13} /> }
};

const toPath = (type: string, slug: string) => {
  switch (type) {
    case "concept":
      return `/concept/${slug}`;
    case "failure":
      return `/failure/${slug}`;
    case "tradeoff":
      return `/tradeoff/${slug}`;
    case "absence":
      return `/absences#${slug}`;
    case "stage":
      return `/stage/${slug}`;
    default:
      return "/";
  }
};

export function SearchPalette({
  open,
  onClose,
  onPick
}: {
  open: boolean;
  onClose: () => void;
  onPick: (hit: SearchHit) => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const hits: SearchHit[] = useMemo(
    () =>
      searchAll(q).map((r) => ({
        type: r.type,
        slug: r.slug,
        title: r.title,
        sub: r.sub,
        to: toPath(r.type, r.slug)
      })),
    [q]
  );

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(hits.length - 1, a + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
      }
      if (e.key === "Enter" && hits[active]) {
        e.preventDefault();
        onPick(hits[active]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hits, active, onClose, onPick]);

  if (!open) return null;

  const suggestions = ["turn loop", "sandbox", "compaction", "prompt cache", "subagent", "permission"];

  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search the atlas"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="palette-input-row">
          <Search size={18} className="palette-search-icon" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search concepts, failures, tradeoffs…"
            aria-label="Search"
          />
          <kbd className="palette-esc">esc</kbd>
        </div>

        <div className="palette-results">
          {!q && (
            <div className="palette-empty">
              <p className="palette-hint">Try one of these starting points</p>
              <div className="palette-chips">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setQ(s)} type="button">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && hits.length === 0 && (
            <div className="palette-empty">
              <p>No matches for “{q}”.</p>
              <p className="palette-hint">Try a broader word, or browse the ten stages.</p>
            </div>
          )}

          {hits.map((hit, i) => {
            const meta = typeMeta[hit.type] || typeMeta.concept;
            return (
              <button
                key={`${hit.type}-${hit.slug}`}
                className={`palette-hit ${i === active ? "active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => onPick(hit)}
                type="button"
              >
                <span className={`hit-icon ${hit.type}`}>{meta.icon}</span>
                <span className="hit-body">
                  <span className="hit-title">
                    {hit.title}
                    <span className="hit-type">{meta.label}</span>
                  </span>
                  <span className="hit-sub">{hit.sub}</span>
                </span>
                <ArrowUpRight size={14} className="hit-arrow" />
              </button>
            );
          })}
        </div>

        <div className="palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span className="palette-foot-right">{vault.meta.counts.concepts} concepts · {vault.meta.counts.failures} failures · {vault.meta.counts.tradeoffs} tradeoffs</span>
        </div>
      </div>
    </div>
  );
}
