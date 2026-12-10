import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  GitBranch,
  Lightbulb,
  Scale,
  Wrench
} from "lucide-react";
import {
  conceptBySlug,
  concepts,
  failureBySlug,
  HARNESS_META,
  HARNESS_ORDER,
  stageBySlug,
  stageColor,
  stageTradeoffs,
  titleCase,
  tradeoffBySlug
} from "../lib/data";
import { neighborhoodScene } from "../lib/scenes";
import { conceptDiagramInput } from "../lib/diagram";
import { IsoScene } from "../components/iso/Iso";
import { ConceptDiagram } from "../components/diagram/ConceptDiagram";
import { KIND_HINT, KIND_LABEL } from "../components/diagram/kinds";
import { HarnessBadge, HarnessDots, StagePill, TierBadge } from "../components/ui";
import { Markdown } from "../components/Markdown";
import { Reveal } from "../lib/hooks";

export default function ConceptPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const concept = conceptBySlug.get(slug);

  if (!concept) {
    return (
      <div className="page not-found">
        <h1>Concept not found</h1>
        <p>“{slug}” is not in the atlas yet.</p>
        <Link to="/stages" className="btn primary">Browse the stages</Link>
      </div>
    );
  }

  const stage = stageBySlug.get(concept.stage);
  const accent = stageColor(concept.stage);
  const scene = neighborhoodScene(concept);
  const diagramInput = conceptDiagramInput(concept);
  const stageCs = concepts.filter((c) => c.stage === concept.stage);
  const pos = stageCs.findIndex((c) => c.slug === concept.slug);
  const prev = stageCs[pos - 1];
  const next = stageCs[pos + 1];

  const failList = concept.failures.map((s) => failureBySlug.get(s)).filter(Boolean);
  const tradeList = concept.tradeoffs.map((s) => tradeoffBySlug.get(s)).filter(Boolean);
  const relatedList = concept.related.map((s) => conceptBySlug.get(s)).filter(Boolean);
  const hasCopy = Boolean(concept.copy.plain && concept.copy.plain.length > 80);

  return (
    <div className="page concept-page" style={{ ["--stage" as string]: accent }}>
      <header className="concept-hero">
        <div className="concept-hero-main">
          <div className="concept-breadcrumb">
            <Link to={`/stage/${concept.stage}`} className="stage-crumb">
              <span className="pill-dot" style={{ background: accent }} />
              {stage?.title}
            </Link>
            <span className="crumb-sep">/</span>
            <span className="concept-tier-wrap">
              <TierBadge tier={concept.tier} />
            </span>
          </div>
          <h1>{titleCase(concept.name)}</h1>
          <p className="concept-oneliner">{concept.copy.oneLiner}</p>
          <div className="concept-hero-meta">
            <span className="meta-item">
              <strong>{concept.harnesses.length}</strong> of 3 harnesses
            </span>
            <span className="meta-item">
              <strong>{concept.failures.length}</strong> documented failures
            </span>
            <span className="meta-item">
              <strong>{relatedList.length}</strong> connected ideas
            </span>
            <span className="concept-harness-badges">
              {concept.harnesses.map((h) => (
                <HarnessBadge key={h} id={h} linked />
              ))}
            </span>
          </div>
        </div>
        <div className="concept-hero-mark" aria-hidden="true">
          <svg viewBox="0 0 100 92" width="54" height="50" className="concept-mark-svg">
            <polygon points="50,6 86,26 50,46 14,26" fill={accent} />
            <polygon points="14,26 50,46 50,86 14,66" fill={accent} opacity="0.68" />
            <polygon points="86,26 50,46 50,86 86,66" fill={accent} opacity="0.44" />
          </svg>
          <span className="concept-mark-number">{String(stage?.index || 1).padStart(2, "0")}</span>
        </div>
      </header>

      <section className="concept-visual">
        <div className="concept-visual-head">
          <div>
            <span className="kicker">
              {KIND_LABEL[diagramInput.kind]} · this idea as a machine
            </span>
            <p className="concept-visual-lead">{KIND_HINT[diagramInput.kind]}</p>
          </div>
          <span className="scene-hint">Walk through it · drag the blocks · click to inspect</span>
        </div>
        <ConceptDiagram input={diagramInput} />
      </section>

      <div className="concept-layout">
        <article className="concept-article">
          <section className="prose-block">
            <div className="block-kicker">
              <BookOpen size={14} /> The idea in plain English
            </div>
            {hasCopy ? (
              concept.copy.plain.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className="concept-paragraph">
                  {p}
                </p>
              ))
            ) : (
              <p className="concept-paragraph">{concept.summary}</p>
            )}
          </section>

          {concept.copy.analogy && (
            <aside className="analogy-card">
              <div className="analogy-icon">
                <Lightbulb size={18} />
              </div>
              <div>
                <h3>{concept.copy.analogy.title}</h3>
                <p>{concept.copy.analogy.body}</p>
              </div>
            </aside>
          )}

          {concept.copy.why.length > 0 && (
            <section className="concept-block">
              <h2>Why it matters</h2>
              <ul className="why-list">
                {concept.copy.why.map((w, i) => (
                  <li key={i}>
                    <span className="why-check"><Check size={12} /></span>
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {concept.copy.how.length > 0 && (
            <section className="concept-block">
              <h2>How it works</h2>
              <p className="block-sub">
                Follow the same steps in the diagram above — or press “Walk through” there to watch it build.
              </p>
              <div className="how-steps">
                {concept.copy.how.map((h, i) => (
                  <div key={i} className="how-step">
                    <span className="how-num">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{h.title}</h3>
                      <p>{h.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="concept-block concept-neighborhood">
            <div className="block-head-row">
              <div>
                <h2>Its neighbourhood</h2>
                <p className="block-sub">
                  The ideas this one leans on, competes with or feeds. The tall centre is the page you are reading.
                </p>
              </div>
            </div>
            <div className="concept-map-card">
              <IsoScene
                nodes={scene.nodes}
                edges={scene.edges}
                base={scene.base}
                unit={scene.unit}
                onSelect={navigate}
                ariaLabel={`Isometric map of concepts related to ${concept.name}`}
              />
            </div>
            <div className="concept-map-legend">
              <span><i style={{ background: accent }} /> this concept</span>
              <span><i className="legend-related" /> related concept</span>
              <span><i className="legend-failure" /> failure pattern</span>
            </div>
          </section>

          {concept.copy.takeaway && (
            <div className="takeaway-card">
              <span className="takeaway-label">Remember this</span>
              <p>{concept.copy.takeaway}</p>
            </div>
          )}

          <section className="concept-block harness-compare">
            <div className="block-head-row">
              <div>
                <h2>How each harness does it</h2>
                <p className="block-sub">Same problem, three different instincts.</p>
              </div>
              <Link to="/harnesses" className="text-link">
                Compare all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="harness-compare-grid">
              {HARNESS_ORDER.map((h) => {
                const meta = HARNESS_META[h];
                const implemented = concept.harnesses.includes(h);
                const impl = concept.implementations.find((i) => i.harness === h);
                const note = concept.copy.harnesses[h] || (implemented ? impl?.excerpt : "");
                return (
                  <div key={h} className={`hc-card ${implemented ? "" : "absent"}`} style={{ ["--h" as string]: meta.color }}>
                    <div className="hc-head">
                      <HarnessBadge id={h} linked />
                      <span className={`hc-status ${implemented ? "yes" : "no"}`}>
                        {implemented ? "documented" : "no entry"}
                      </span>
                    </div>
                    <p>
                      {note
                        ? note
                        : implemented
                        ? "This harness implements the idea, but the study did not record a separate plain-language note."
                        : "No separate implementation was recorded. That is not proof it is unsupported — just that this study found no dedicated code path."}
                    </p>
                    {impl && (
                      <details className="hc-evidence">
                        <summary>
                          <ChevronDown size={13} /> Evidence snippet
                        </summary>
                        <p>{impl.excerpt}</p>
                        <code>{impl.commit.slice(0, 10)}</code>
                      </details>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {concept.copy.gotchas.length > 0 && (
            <section className="concept-block">
              <h2>Where it tends to break</h2>
              <div className="gotcha-grid">
                {concept.copy.gotchas.map((g, i) => (
                  <div key={i} className="gotcha-card">
                    <span className="gotcha-icon"><AlertTriangle size={15} /></span>
                    <h3>{g.title}</h3>
                    <p>{g.body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="concept-block source-block">
            <h2>Under the hood</h2>
            <p className="block-sub">
              The original research note, for anyone who wants the exact mechanism and evidence.
            </p>

            <details className="source-details">
              <summary>
                <span><BookOpen size={14} /> Research summary</span>
                <ChevronDown size={15} />
              </summary>
              <Markdown text={concept.summary} />
            </details>

            {concept.design.trim() && (
              <details className="source-details">
                <summary>
                  <span><Wrench size={14} /> Design space across harnesses</span>
                  <ChevronDown size={15} />
                </summary>
                <Markdown text={concept.design} />
              </details>
            )}

            {concept.implementations.length > 0 && (
              <details className="source-details">
                <summary>
                  <span><GitBranch size={14} /> Implementation evidence ({concept.implementations.length})</span>
                  <ChevronDown size={15} />
                </summary>
                <div className="evidence-list">
                  {concept.implementations.map((impl) => (
                    <div key={impl.harness} className="evidence-item">
                      <div className="evidence-head">
                        <HarnessBadge id={impl.harness} />
                        <code>{impl.commit.slice(0, 10)}</code>
                      </div>
                      <p>{impl.excerpt}</p>
                      {impl.files?.length > 0 && (
                        <div className="evidence-files">
                          {impl.files.slice(0, 5).map((f) => (
                            <code key={f as string}>{f as string}</code>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}

            <p className="source-foot">
              This page is a plain-language interpretation. The authoritative detail lives in the vault note and the
              implementation files cited above.
            </p>
          </section>

          {failList.length > 0 && (
            <section className="concept-block">
              <div className="block-head-row">
                <div>
                  <h2>Real failures connected to this idea</h2>
                  <p className="block-sub">Every entry is a documented bug or design trap, not a hypothetical.</p>
                </div>
                <Link to="/failures" className="text-link">Failure library <ArrowRight size={14} /></Link>
              </div>
              <div className="failure-mini-list">
                {failList.slice(0, 8).map((f) => (
                  <Link key={f!.slug} to={`/failure/${f!.slug}`} className="failure-mini">
                    <span className="failure-mini-dot" />
                    <span className="failure-mini-title">{titleCase(f!.name)}</span>
                    <span className="failure-mini-symptom">{f!.symptom}</span>
                    <ArrowUpRight size={13} />
                  </Link>
                ))}
              </div>
              {failList.length > 8 && (
                <Link to={`/failures?concept=${concept.slug}`} className="text-link">
                  See all {failList.length} failures <ArrowRight size={14} />
                </Link>
              )}
            </section>
          )}
        </article>

        <aside className="concept-rail">
          <div className="rail-card">
            <h3>At a glance</h3>
            <dl className="rail-facts">
              <div><dt>Stage</dt><dd><StagePill slug={concept.stage} /></dd></div>
              <div><dt>Tier</dt><dd><TierBadge tier={concept.tier} /></dd></div>
              <div><dt>Harnesses</dt><dd><HarnessDots ids={concept.harnesses} /></dd></div>
              <div><dt>Sub-stage</dt><dd className="mono">{concept.substage || "—"}</dd></div>
              <div><dt>Implementation notes</dt><dd>{concept.implementations.length}</dd></div>
              <div><dt>Failure patterns</dt><dd>{concept.failures.length}</dd></div>
            </dl>
          </div>

          {relatedList.length > 0 && (
            <div className="rail-card">
              <h3>Connected ideas</h3>
              <div className="rail-chip-list">
                {relatedList.map((r) => (
                  <Link key={r!.slug} to={`/concept/${r!.slug}`} className="rail-chip">
                    <span className="rail-chip-dot" style={{ background: stageColor(r!.stage) }} />
                    {titleCase(r!.name)}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {tradeList.length > 0 && (
            <div className="rail-card">
              <h3>Design tradeoffs</h3>
              <div className="rail-link-list">
                {tradeList.map((t) => (
                  <Link key={t!.slug} to={`/tradeoff/${t!.slug}`} className="rail-link">
                    <Scale size={14} />
                    {titleCase(t!.name)}
                    <ArrowRight size={12} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rail-card rail-harnesses">
            <h3>Who implements it</h3>
            <div className="rail-harness-list">
              {HARNESS_ORDER.map((h) => {
                const meta = HARNESS_META[h];
                const yes = concept.harnesses.includes(h);
                return (
                  <Link key={h} to={`/harness/${h}`} className={`rail-harness ${yes ? "" : "no"}`}>
                    <span className="h-dot" style={{ background: yes ? meta.color : "var(--line-strong)" }} />
                    <span>{meta.full}</span>
                    <span className="rail-harness-state">{yes ? "yes" : "no entry"}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rail-card rail-aliases">
            <h3>Also known as</h3>
            <p>{concept.aliases.slice(0, 6).join(" · ") || "No aliases recorded."}</p>
          </div>
        </aside>
      </div>

      <nav className="concept-pager">
        {prev ? (
          <Link to={`/concept/${prev.slug}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span>
              <small>Previous in {stage?.title}</small>
              {titleCase(prev.name)}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/concept/${next.slug}`} className="pager-link next">
            <span>
              <small>Next in {stage?.title}</small>
              {titleCase(next.name)}
            </span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <Link to={`/stage/${concept.stage}`} className="pager-link next">
            <span>
              <small>End of stage</small>
              Back to {stage?.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </div>
  );
}
