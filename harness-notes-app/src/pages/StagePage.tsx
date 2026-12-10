import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Scale,
  Search,
  Sparkles
} from "lucide-react";
import {
  conceptBySlug,
  concepts,
  failures,
  HARNESS_META,
  HARNESS_ORDER,
  stageBySlug,
  stageColor,
  stageTradeoffs,
  stages
} from "../lib/data";
import { stageDiagramInput } from "../lib/diagram";
import { ConceptDiagram } from "../components/diagram/ConceptDiagram";
import { KIND_HINT, KIND_LABEL } from "../components/diagram/kinds";
import { AdoptionBars, ConceptCard, FailureCard, SectionHead, TierBadge, TradeoffCard } from "../components/ui";
import { StageLab } from "../components/labs";
import { Reveal } from "../lib/hooks";
import { stageScene } from "../lib/content";
import { ScenePlayer } from "../components/scene/Scene";
import { AdoptionMatrix, FailureBars } from "../components/charts";

type TierFilter = "all" | "must-have" | "variant";

export default function StagePage() {
  const { slug = "" } = useParams();
  const stage = stageBySlug.get(slug);
  const stageSlug = stage?.slug || "";
  const [tier, setTier] = useState<TierFilter>("all");
  const [harnessFilter, setHarnessFilter] = useState<string[]>([]);
  const [q, setQ] = useState("");

  const stageCs = useMemo(() => concepts.filter((c) => c.stage === stageSlug), [stageSlug]);
  const failuresForStage = useMemo(() => failures.filter((f) => f.stage === stageSlug), [stageSlug]);
  const trades = useMemo(() => stageTradeoffs(stageSlug), [stageSlug]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return stageCs.filter((c) => {
      if (tier === "must-have" && c.tier !== "must-have") return false;
      if (tier === "variant" && c.tier === "must-have") return false;
      if (harnessFilter.length && !harnessFilter.some((h) => c.harnesses.includes(h))) return false;
      if (!query) return true;
      return (
        c.slug.includes(query) ||
        c.summary.toLowerCase().includes(query) ||
        c.copy.oneLiner.toLowerCase().includes(query) ||
        c.copy.plain.toLowerCase().includes(query) ||
        c.aliases.some((a) => a.toLowerCase().includes(query))
      );
    });
  }, [stageCs, tier, harnessFilter, q]);

  if (!stage) {
    return (
      <div className="page not-found">
        <h1>Stage not found</h1>
        <Link to="/stages" className="btn primary">
          Back to the map
        </Link>
      </div>
    );
  }

  const diagramInput = stageDiagramInput(stage);
  const sScene = stageScene(stage.slug);
  const failRows = stageCs
    .map((c) => ({ label: c.name.replace(/-/g, " "), href: `/concept/${c.slug}`, value: c.failures.length }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);
  const tradeCount = trades.length;

  const idx = stages.findIndex((s) => s.slug === stage.slug);
  const prev = stages[idx - 1];
  const next = stages[idx + 1];

  return (
    <div className="page stage-page" style={{ ["--stage" as string]: stageColor(stage.slug) }}>
      <header className="stage-hero">
        <div className="stage-hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-stage">Stage {String(stage.index).padStart(2, "0")}</span>
            {stage.kicker}
          </div>
          <h1>{stage.title}</h1>
          <p className="page-lead">{stage.blurb}</p>
          <div className="stage-question">
            <span className="stage-question-mark">?</span>
            <div>
              <span className="stage-question-label">The question this stage answers</span>
              <strong>{stage.question}</strong>
            </div>
          </div>
          <div className="stage-meta">
            <span><strong>{stage.conceptCount}</strong> concepts</span>
            <span><strong>{stage.mustHave}</strong> must-have</span>
            <span><strong>{stage.failureCount}</strong> failure patterns</span>
            <span><strong>{tradeCount}</strong> tradeoffs</span>
          </div>
        </div>
        <div className="stage-hero-side">
          <div className="stage-adoption-card">
            <div className="stage-adoption-head">
              <span>Implementation coverage</span>
              <span className="chart-note">concepts / total</span>
            </div>
            <AdoptionBars stage={stage} />
            <div className="adoption-note">
              A harness may still do the same thing without a separate implementation entry. Counts describe documented
              code, not intent.
            </div>
          </div>
        </div>
      </header>

      {sScene ? (
        <section className="stage-scene-v2">
          <SectionHead kicker="Watch it happen" title={`${stage.title}, as a story`} />
          <p className="section-lead">Press play, or step through. Click any object to see what it does, and switch to a harness to see how it does this stage.</p>
          <ScenePlayer scene={sScene} accent={stageColor(stage.slug)} eyebrow={`Stage ${String(stage.index).padStart(2, "0")} · ${stage.title}`} />
        </section>
      ) : (
      <section className="stage-scene-section">
        <div className="stage-scene-card">
          <div className="scene-caption-head">
            <span className="kicker">{KIND_LABEL[diagramInput.kind]} · the machine of this stage</span>
            <span className="scene-hint">{KIND_HINT[diagramInput.kind]}</span>
          </div>
          <ConceptDiagram input={diagramInput} navigateOnClick />
        </div>
        <div className="stage-scene-aside">
          <h3>How to read this stage</h3>
          <p>
            Each block is a real idea with its own page — the anchor concept and the ideas it leans on. Drag them
            apart, or walk through them one at a time. Click a block to open its page.
          </p>
          <div className="stage-scene-links">
            {diagramInput.steps.map((s) => (
              <Link key={s.href} to={s.href || "#"} className="scene-link">
                <span className="scene-link-swatch" style={{ background: s.color }} />
                {s.title}
                <ArrowUpRight size={12} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}

      <section className="stage-charts">
        <div>
          <SectionHead kicker="Who builds what" title="Every idea, every harness" />
          <p className="section-lead">A filled square means the harness has its own code for that idea. A dashed square means none was found.</p>
          <AdoptionMatrix concepts={stageCs} />
        </div>
        {failRows.length > 0 && (
          <div>
            <SectionHead kicker="Where bugs cluster" title="Real failures per idea" />
            <p className="section-lead">Longer bar, more documented bugs. These are the ideas that are easiest to get wrong.</p>
            <FailureBars rows={failRows} color={stageColor(stage.slug)} />
          </div>
        )}
      </section>

      <section className="stage-concepts" id="concepts">
        <SectionHead
          kicker="The ideas"
          title={`Inside ${stage.title.toLowerCase()}`}
          action="/graph"
          actionLabel="See connections"
        />
        <p className="section-lead">
          Every card opens a beginner-friendly page with a diagram, the problem it solves, how the three harnesses
          differ, and where it tends to break.
        </p>

        <div className="concept-filters">
          <div className="filter-search">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${stageCs.length} concepts…`} />
            {q && <button onClick={() => setQ("")} type="button">×</button>}
          </div>
          <div className="filter-tier">
            {(["all", "must-have", "variant"] as TierFilter[]).map((t) => (
              <button key={t} type="button" className={tier === t ? "active" : ""} onClick={() => setTier(t)}>
                {t === "all" ? "All" : t === "must-have" ? "Must-have" : "Variants"}
              </button>
            ))}
          </div>
          <div className="filter-harness">
            <span className="filter-label">Built in</span>
            {HARNESS_ORDER.map((h) => {
              const on = harnessFilter.includes(h);
              return (
                <button
                  key={h}
                  type="button"
                  className={`harness-filter ${on ? "active" : ""}`}
                  style={{ ["--h" as string]: HARNESS_META[h].color }}
                  onClick={() =>
                    setHarnessFilter((f) => (f.includes(h) ? f.filter((x) => x !== h) : [...f, h]))
                  }
                >
                  <span className="h-dot" style={{ background: HARNESS_META[h].color }} />
                  {HARNESS_META[h].name}
                </button>
              );
            })}
          </div>
          <span className="filter-count">
            {filtered.length} of {stageCs.length}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No concepts match those filters.</p>
            <button className="btn ghost" onClick={() => { setQ(""); setTier("all"); setHarnessFilter([]); }}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="concept-grid stage-concept-grid">
            {filtered.map((c, i) => (
              <Reveal key={c.slug} delay={Math.min(i * 18, 240)}>
                <ConceptCard concept={c} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="stage-lab-section">
        <div className="lab-section-head">
          <div className="kicker">
            <FlaskConical size={13} /> Try it
          </div>
          <h2>Learn by turning the knobs</h2>
        </div>
        <StageLab stage={stage.slug} />
      </section>

      <section className="stage-failures">
        <SectionHead
          kicker="What goes wrong"
          title="Failure patterns in this stage"
          action={`/failures?stage=${stage.slug}`}
          actionLabel={`See all ${failuresForStage.length}`}
        />
        <p className="section-lead">
          These are not hypothetical. Each pattern is drawn from the harnesses' source history: a real symptom, a root
          cause and the fix that followed.
        </p>
        <div className="failure-grid">
          {failuresForStage.slice(0, 6).map((f) => (
            <FailureCard key={f.slug} failure={f} showStage={false} />
          ))}
        </div>
      </section>

      {trades.length > 0 && (
        <section className="stage-tradeoffs">
          <SectionHead kicker="No free lunch" title="Tradeoffs in this stage" action="/tradeoffs" actionLabel="All tradeoffs" />
          <div className="tradeoff-grid">
            {trades.map((t) => (
              <TradeoffCard key={t.slug} tradeoff={t} />
            ))}
          </div>
        </section>
      )}

      <nav className="stage-pager">
        {prev ? (
          <Link to={`/stage/${prev.slug}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span>
              <small>Previous stage</small>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/stage/${next.slug}`} className="pager-link next">
            <span>
              <small>Next stage</small>
              {next.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <Link to="/stages" className="pager-link next">
            <span>
              <small>You reached the end</small>
              Back to the map
            </span>
            <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </div>
  );
}
