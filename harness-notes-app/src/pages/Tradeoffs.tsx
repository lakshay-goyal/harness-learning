import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Scale } from "lucide-react";
import { conceptBySlug, stageColor, titleCase, tradeoffBySlug, tradeoffs } from "../lib/data";
import { Markdown } from "../components/Markdown";
import { HarnessDots, SectionHead, TradeoffCard } from "../components/ui";

export function Tradeoffs() {
  return (
    <div className="page tradeoffs-page">
      <header className="page-head editorial">
        <div className="eyebrow"><Scale size={14} /> Design tradeoffs</div>
        <h1>There is rarely one right answer</h1>
        <p className="page-lead">
          A tradeoff is a place where smart teams disagree. Each one is an axis: turn it one way and you gain something
          real; turn it the other way and you gain something else. The goal is not to pick the "best" side. The goal is to
          know what you are buying.
        </p>
        <div className="page-meta-row">
          <span><strong>{tradeoffs.length}</strong> axes</span>
          <span><strong>3</strong> harnesses compared</span>
          <span>including where all three converged</span>
        </div>
      </header>

      <div className="tradeoff-grid">
        {tradeoffs.map((t) => (
          <TradeoffCard key={t.slug} tradeoff={t} />
        ))}
      </div>

      <section className="tradeoff-explainer">
        <SectionHead kicker="How to use these" title="Read the axis, then read the cost" />
        <div className="philosophy-grid">
          <div>
            <h3>Every choice buys something</h3>
            <p>A minimal toolset buys clarity and low maintenance. A rich toolset buys day-one usefulness. Neither is free.</p>
          </div>
          <div>
            <h3>Context changes the answer</h3>
            <p>A solo script and a hosted product should not make the same call. The tradeoff page shows when each side wins.</p>
          </div>
          <div>
            <h3>Convergence is a signal</h3>
            <p>When three independent teams arrive at the same design, that idea is probably load-bearing rather than fashionable.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TradeoffDetail() {
  const { slug = "" } = useParams();
  const tradeoff = tradeoffBySlug.get(slug);
  if (!tradeoff) {
    return (
      <div className="page not-found">
        <h1>Tradeoff not found</h1>
        <Link to="/tradeoffs" className="btn primary">Back to tradeoffs</Link>
      </div>
    );
  }
  const idx = tradeoffs.findIndex((t) => t.slug === tradeoff.slug);
  const prev = tradeoffs[idx - 1];
  const next = tradeoffs[idx + 1];
  return (
    <div className="page tradeoff-page">
      <header className="page-head">
        <div className="eyebrow"><Scale size={14} /> Tradeoff axis</div>
        <h1>{titleCase(tradeoff.name)}</h1>
        <p className="page-lead">{tradeoff.summary || "A design axis with real costs on both sides."}</p>
        <div className="page-meta-row">
          <span>{tradeoff.concepts.length} related concepts</span>
          <HarnessDots ids={tradeoff.harnesses} />
          {tradeoff.harnesses.map((h) => <span key={h} className="meta-item">{h}</span>)}
        </div>
      </header>

      <div className="tradeoff-detail-grid">
        <article className="tradeoff-article">
          {tradeoff.body.includes("|") && (
            <div className="table-scroll-hint">Wide comparison tables scroll sideways — drag or shift-scroll.</div>
          )}
          <Markdown
            text={tradeoff.body
              .replace(/^#\s+.*\r?\n/, "")
              .replace(/^\s*\*\*Axis\*\*[^\n]*\r?\n/m, "")}
          />
        </article>
        <aside className="concept-rail">
          <div className="rail-card">
            <h3>Concepts on this axis</h3>
            <div className="rail-link-list">
              {tradeoff.concepts.map((c) => {
                const concept = conceptBySlug.get(c);
                if (!concept) return null;
                return (
                  <Link key={c} to={`/concept/${c}`} className="rail-link">
                    <span className="rail-chip-dot" style={{ background: stageColor(concept.stage) }} />
                    {titleCase(concept.name)}
                    <ArrowRight size={12} />
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="rail-card">
            <h3>Read next</h3>
            <div className="rail-link-list">
              <Link to="/tradeoffs" className="rail-link"><Scale size={13} /> All tradeoffs <ArrowRight size={12} /></Link>
              <Link to="/failures" className="rail-link">Failure library <ArrowRight size={12} /></Link>
            </div>
          </div>
        </aside>
      </div>

      <nav className="concept-pager">
        {prev ? (
          <Link to={`/tradeoff/${prev.slug}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span><small>Previous axis</small>{titleCase(prev.name)}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/tradeoff/${next.slug}`} className="pager-link next">
            <span><small>Next axis</small>{titleCase(next.name)}</span>
            <ArrowRight size={16} />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
