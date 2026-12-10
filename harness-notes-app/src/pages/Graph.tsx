import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Info, Network, Search, Tags, X } from "lucide-react";
import { ForceGraph } from "../components/ForceGraph";
import { conceptBySlug, concepts, HARNESS_META, HARNESS_ORDER, stages, stageColor, titleCase } from "../lib/data";
import { HarnessDots, StagePill, TierBadge } from "../components/ui";

export default function Graph() {
  const navigate = useNavigate();
  const [stage, setStage] = useState("all");
  const [harness, setHarness] = useState("all");
  const [q, setQ] = useState("");
  const [labels, setLabels] = useState(false);
  const [selected, setSelected] = useState("turn-loop");

  const concept = conceptBySlug.get(selected) || concepts[0];
  const related = concept.related.slice(0, 6).map((s) => conceptBySlug.get(s)).filter(Boolean);

  const counts = useMemo(() => {
    const visible = concepts.filter(
      (c) =>
        (stage === "all" || c.stage === stage) &&
        (harness === "all" || c.harnesses.includes(harness)) &&
        (!q || `${c.slug} ${c.name}`.includes(q.toLowerCase()))
    );
    return visible.length;
  }, [stage, harness, q]);

  return (
    <div className="page graph-page">
      <header className="page-head editorial graph-head">
        <div className="eyebrow"><Network size={14} /> The concept map</div>
        <h1>Everything is connected</h1>
        <p className="page-lead">
          Each dot is a concept. Lines are the connections recorded in the research notes. Clusters form around the ten
          stages, and the bridges between them are where the most interesting design decisions live.
        </p>
      </header>

      <div className="graph-toolbar">
        <div className="filter-search">
          <Search size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a concept…" />
          {q && <button onClick={() => setQ("")} type="button"><X size={13} /></button>}
        </div>
        <div className="graph-stage-filter">
          <button type="button" className={stage === "all" ? "active" : ""} onClick={() => setStage("all")}>All stages</button>
          {stages.map((s) => (
            <button
              key={s.slug}
              type="button"
              className={stage === s.slug ? "active" : ""}
              style={{ ["--stage" as string]: stageColor(s.slug) }}
              onClick={() => setStage(stage === s.slug ? "all" : s.slug)}
            >
              <span className="filter-stage-dot" style={{ background: stageColor(s.slug) }} />
              {s.title}
            </button>
          ))}
        </div>
        <div className="graph-toolbar-right">
          <div className="library-harness">
            <button type="button" className={harness === "all" ? "active" : ""} onClick={() => setHarness("all")}>All</button>
            {HARNESS_ORDER.map((h) => (
              <button key={h} type="button" className={harness === h ? "active" : ""} onClick={() => setHarness(h)}>
                <span className="h-dot" style={{ background: HARNESS_META[h].color }} />
                {HARNESS_META[h].name}
              </button>
            ))}
          </div>
          <button type="button" className={`labels-toggle ${labels ? "active" : ""}`} onClick={() => setLabels((l) => !l)}>
            <Tags size={14} /> Must-have labels
          </button>
        </div>
      </div>

      <div className="graph-grid">
        <div className="graph-main">
          <ForceGraph stageFilter={stage} harnessFilter={harness} query={q} showLabels={labels} onSelect={setSelected} />
          <div className="graph-legend">
            {stages.map((s) => (
              <span key={s.slug}>
                <i style={{ background: stageColor(s.slug) }} />
                {s.title}
              </span>
            ))}
            <span className="graph-tip"><Info size={13} /> drag dots · hover to isolate · click to inspect</span>
          </div>
        </div>

        <aside className="graph-side">
          <div className="graph-count">
            <strong>{counts}</strong>
            <span>concepts in view</span>
          </div>
          <div className="rail-card graph-selected">
            <div className="graph-selected-top">
              <span className="rail-chip-dot" style={{ background: stageColor(concept.stage) }} />
              <span className="graph-selected-kind">{concept.tier === "must-have" ? "Must-have" : "Variant"}</span>
            </div>
            <h3>{titleCase(concept.name)}</h3>
            <p>{concept.copy.oneLiner}</p>
            <div className="graph-selected-meta">
              <StagePill slug={concept.stage} />
              <HarnessDots ids={concept.harnesses} />
            </div>
            <Link to={`/concept/${concept.slug}`} className="btn primary small">
              Open concept <ArrowRight size={14} />
            </Link>
          </div>

          {related.length > 0 && (
            <div className="rail-card">
              <h3>Connected to</h3>
              <div className="rail-link-list">
                {related.map((r) => (
                  <button key={r!.slug} type="button" className="rail-link graph-related" onClick={() => setSelected(r!.slug)}>
                    <span className="rail-chip-dot" style={{ background: stageColor(r!.stage) }} />
                    {titleCase(r!.name)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rail-card graph-help">
            <h3>Reading the map</h3>
            <p>
              Bigger dots are <strong>must-have</strong> concepts. Dense clusters are stages with many internal
              relationships. A thin bridge between clusters is often a tradeoff hiding in plain sight.
            </p>
            <p>
              Filters dim the map without moving it, so you can compare shapes.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
