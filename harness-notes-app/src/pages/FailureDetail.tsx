import React from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Bug, Wrench } from "lucide-react";
import { conceptBySlug, failureBySlug, failures, stageBySlug, stageColor, titleCase } from "../lib/data";
import { Markdown } from "../components/Markdown";
import { HarnessBadge, HarnessDots } from "../components/ui";

export default function FailureDetail() {
  const { slug = "" } = useParams();
  const failure = failureBySlug.get(slug);
  if (!failure) {
    return (
      <div className="page not-found">
        <h1>Failure not found</h1>
        <Link to="/failures" className="btn primary">Back to the library</Link>
      </div>
    );
  }
  const stage = stageBySlug.get(failure.stage);
  const sameStage = failures.filter((f) => f.stage === failure.stage);
  const idx = sameStage.findIndex((f) => f.slug === failure.slug);
  const prev = sameStage[idx - 1];
  const next = sameStage[idx + 1];

  return (
    <div className="page failure-page" style={{ ["--stage" as string]: stageColor(failure.stage) }}>
      <header className="failure-hero">
        <div className="eyebrow">
          <AlertTriangle size={14} /> Failure pattern
          {stage && <Link to={`/stage/${stage.slug}`} className="eyebrow-link">{stage.title}</Link>}
        </div>
        <h1>{titleCase(failure.name)}</h1>
        <div className="failure-hero-meta">
          <HarnessDots ids={failure.harnesses} />
          {failure.harnesses.map((h) => <HarnessBadge key={h} id={h} linked />)}
          <span className="meta-item">{failure.concepts.length} related concepts</span>
        </div>
      </header>

      <div className="failure-summary-grid">
        {failure.symptom && (
          <div className="failure-summary-card symptom">
            <span className="fs-label"><Bug size={14} /> What you would notice</span>
            <p>{failure.symptom}</p>
          </div>
        )}
        {failure.rootCause && (
          <div className="failure-summary-card cause">
            <span className="fs-label"><AlertTriangle size={14} /> Why it happened</span>
            <p>{failure.rootCause}</p>
          </div>
        )}
        {failure.lesson && (
          <div className="failure-summary-card lesson">
            <span className="fs-label"><Wrench size={14} /> The lesson</span>
            <p>{failure.lesson}</p>
          </div>
        )}
      </div>

      <div className="failure-body-grid">
        <article className="failure-article">
          <div className="block-kicker"><BookOpen size={14} /> The full case</div>
          <Markdown text={failure.body} className="failure-markdown" />
        </article>

        <aside className="concept-rail">
          <div className="rail-card">
            <h3>Concepts involved</h3>
            <div className="rail-link-list">
              {failure.concepts.map((c) => {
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
            <h3>In which harnesses</h3>
            <div className="rail-harness-list">
              {["pi", "opencode", "codex"].map((h) => (
                <Link key={h} to={`/harness/${h}`} className={`rail-harness ${failure.harnesses.includes(h) ? "" : "no"}`}>
                  <span className="h-dot" style={{ background: failure.harnesses.includes(h) ? undefined : "var(--line-strong)" }} />
                  <span>{h}</span>
                  <span className="rail-harness-state">{failure.harnesses.includes(h) ? "observed" : "—"}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="rail-card">
            <h3>Same stage</h3>
            <div className="rail-link-list">
              {sameStage.slice(0, 6).filter((f) => f.slug !== failure.slug).map((f) => (
                <Link key={f.slug} to={`/failure/${f.slug}`} className="rail-link">
                  <AlertTriangle size={13} />
                  {titleCase(f.name)}
                  <ArrowRight size={12} />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <nav className="concept-pager">
        {prev ? (
          <Link to={`/failure/${prev.slug}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span><small>Previous failure</small>{titleCase(prev.name)}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/failure/${next.slug}`} className="pager-link next">
            <span><small>Next failure</small>{titleCase(next.name)}</span>
            <ArrowRight size={16} />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
