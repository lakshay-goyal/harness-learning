import React, { useMemo, useState } from "react";
import { Search, ShieldOff, X } from "lucide-react";
import { absences, HARNESS_META, HARNESS_ORDER, titleCase } from "../lib/data";
import { Markdown } from "../components/Markdown";
import { HarnessBadge } from "../components/ui";

export default function Absences() {
  const [q, setQ] = useState("");
  const [harness, setHarness] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return absences.filter((a) => {
      if (harness && !a.harnesses.includes(harness)) return false;
      if (!query) return true;
      return (
        a.slug.includes(query) ||
        a.missing.toLowerCase().includes(query) ||
        a.body.toLowerCase().includes(query)
      );
    });
  }, [q, harness]);

  return (
    <div className="page absences-page">
      <header className="page-head editorial">
        <div className="eyebrow"><ShieldOff size={14} /> Deliberate absences</div>
        <h1>The features that are missing on purpose</h1>
        <p className="page-lead">
          An absence is not automatically a bug. Sometimes a harness decides that a feature belongs outside its trust
          boundary, or that adding it would cost more than it returns. These entries record what is missing and why.
        </p>
        <div className="page-meta-row">
          <span><strong>{absences.length}</strong> recorded absences</span>
          <span>often a philosophy, not an oversight</span>
        </div>
      </header>

      <div className="library-toolbar">
        <div className="filter-search wide">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search absences…" />
          {q && <button onClick={() => setQ("")} type="button"><X size={14} /></button>}
        </div>
        <div className="library-harness">
          <button type="button" className={!harness ? "active" : ""} onClick={() => setHarness("")}>All</button>
          {HARNESS_ORDER.map((h) => (
            <button
              key={h}
              type="button"
              className={harness === h ? "active" : ""}
              onClick={() => setHarness(h)}
            >
              <span className="h-dot" style={{ background: HARNESS_META[h].color }} />
              {HARNESS_META[h].name}
            </button>
          ))}
        </div>
      </div>

      <div className="results-count">{filtered.length} absence{filtered.length === 1 ? "" : "s"}</div>

      <div className="absence-list">
        {filtered.map((a) => (
          <div key={a.slug} id={a.slug} className="absence-card">
            <div className="absence-head">
              <div className="absence-title">
                <span className="absence-mark">—</span>
                <h2>{titleCase(a.name)}</h2>
              </div>
              <div className="absence-harnesses">
                {a.harnesses.map((h) => <HarnessBadge key={h} id={h} linked />)}
              </div>
            </div>
            {a.missing && <p className="absence-missing">{a.missing}</p>}
            <details className="source-details absence-details">
              <summary>
                <span>What is missing and why</span>
                <span className="details-hint">open</span>
              </summary>
              <Markdown text={a.body} />
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}
