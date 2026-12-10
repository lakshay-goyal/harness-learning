import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, Filter, Search, X } from "lucide-react";
import { failures, HARNESS_META, HARNESS_ORDER, stages, stageColor } from "../lib/data";
import { FailureCard } from "../components/ui";

export default function Failures() {
  const [params, setParams] = useSearchParams();
  const stageParam = params.get("stage") || "";
  const conceptParam = params.get("concept") || "";
  const focus = params.get("focus") || "";
  const [q, setQ] = useState("");
  const [harness, setHarness] = useState<string>("");
  const [limit, setLimit] = useState(36);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const ranked = [...failures].sort(
      (a, b) => b.concepts.length - a.concepts.length || a.slug.localeCompare(b.slug)
    );
    return ranked.filter((f) => {
      if (stageParam && f.stage !== stageParam) return false;
      if (conceptParam && !f.concepts.includes(conceptParam)) return false;
      if (harness && !f.harnesses.includes(harness)) return false;
      if (!query) return true;
      return (
        f.slug.includes(query) ||
        f.symptom.toLowerCase().includes(query) ||
        f.rootCause.toLowerCase().includes(query) ||
        f.lesson.toLowerCase().includes(query) ||
        f.concepts.some((c) => c.includes(query))
      );
    });
  }, [q, stageParam, conceptParam, harness]);

  const clearAll = () => {
    setParams({});
    setQ("");
    setHarness("");
  };

  const activeStage = stages.find((s) => s.slug === stageParam);

  return (
    <div className="page failures-page">
      <header className="page-head editorial">
        <div className="eyebrow">
          <AlertTriangle size={14} /> The failure library
        </div>
        <h1>Every scar has a story</h1>
        <p className="page-lead">
          These are not invented edge cases. Each entry was mined from a harness's source history: what went wrong, why
          it went wrong, and what the fix changed. Reading them is the fastest way to understand why the systems look
          the way they do.
        </p>
        <div className="page-meta-row">
          <span><strong>{failures.length}</strong> documented patterns</span>
          <span><strong>{stages.length}</strong> stages</span>
          <span><strong>{HARNESS_ORDER.length}</strong> harnesses</span>
        </div>
      </header>

      <div className="library-toolbar">
        <div className="filter-search wide">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search symptoms, causes, concepts…" />
          {q && <button onClick={() => setQ("")} type="button"><X size={14} /></button>}
        </div>
        <div className="library-harness">
          <button type="button" className={!harness ? "active" : ""} onClick={() => setHarness("")}>All harnesses</button>
          {HARNESS_ORDER.map((h) => (
            <button
              key={h}
              type="button"
              className={harness === h ? "active" : ""}
              style={{ ["--h" as string]: HARNESS_META[h].color }}
              onClick={() => setHarness(h)}
            >
              <span className="h-dot" style={{ background: HARNESS_META[h].color }} />
              {HARNESS_META[h].name}
            </button>
          ))}
        </div>
      </div>

      <div className="stage-filter-strip">
        <span className="filter-label"><Filter size={13} /> Stage</span>
        <button type="button" className={!stageParam ? "active" : ""} onClick={() => setParams({})}>All</button>
        {stages.map((s) => (
          <button
            key={s.slug}
            type="button"
            className={stageParam === s.slug ? "active" : ""}
            style={{ ["--stage" as string]: stageColor(s.slug) }}
            onClick={() => setParams({ stage: s.slug })}
          >
            <span className="filter-stage-dot" style={{ background: stageColor(s.slug) }} />
            {s.title}
            <span className="filter-num">{s.failureCount}</span>
          </button>
        ))}
      </div>

      {(activeStage || conceptParam || focus) && (
        <div className="filter-banner">
          {activeStage && <span>Showing failures in <strong>{activeStage.title}</strong></span>}
          {conceptParam && (
            <span>
              related to <Link to={`/concept/${conceptParam}`} className="text-link">{conceptParam.replace(/-/g, " ")}</Link>
            </span>
          )}
          {focus && <span>focused on <strong>{focus.replace(/-/g, " ")}</strong></span>}
          <button type="button" onClick={clearAll}>Clear filters</button>
        </div>
      )}

      <div className="results-count">
        {filtered.length} pattern{filtered.length === 1 ? "" : "s"}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No failures match those filters.</p>
          <button className="btn ghost" onClick={clearAll}>Clear everything</button>
        </div>
      ) : (
        <>
          <div className="failure-grid library-grid">
            {filtered.slice(0, limit).map((f) => (
              <FailureCard key={f.slug} failure={f} />
            ))}
          </div>
          {limit < filtered.length && (
            <div className="load-more">
              <button className="btn ghost" onClick={() => setLimit((l) => l + 36)}>
                Load 36 more ({filtered.length - limit} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
