import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Compass, Layers, MousePointerClick } from "lucide-react";
import { dioramaScene } from "../lib/scenes";
import { IsoScene } from "../components/iso/Iso";
import { AdoptionBars, CoverageHeatmap, HarnessDots, SectionHead } from "../components/ui";
import { concepts, failures, stages, stageColor, HARNESS_META } from "../lib/data";
import { Reveal } from "../lib/hooks";

export function StageIndex() {
  const navigate = useNavigate();
  const diorama = dioramaScene();
  return (
    <div className="page stages-index">
      <header className="page-head editorial">
        <div className="eyebrow">
          <Layers size={14} /> The map
        </div>
        <h1>Ten stages of a working agent</h1>
        <p className="page-lead">
          Think of a coding agent as a small factory. Raw material goes in at one end — your request, your files, your
          rules — and a checked change comes out the other. Each stage below is one part of that factory. You do not
          need to read them in order, but the first three explain most of the magic.
        </p>
        <div className="page-meta-row">
          <span>
            <strong>{concepts.length}</strong> concepts
          </span>
          <span>
            <strong>{failures.length}</strong> failure patterns
          </span>
          <span>
            <strong>{stages.reduce((a, s) => a + s.mustHave, 0)}</strong> must-haves
          </span>
          <span>
            <MousePointerClick size={14} /> every block is clickable
          </span>
        </div>
      </header>

      <div className="diorama-card map-diorama">
        <IsoScene
          nodes={diorama.nodes}
          edges={diorama.edges}
          base={diorama.base}
          unit={diorama.unit}
          onSelect={navigate}
          ariaLabel="The ten harness stages as an isometric city"
        />
      </div>

      <section className="stage-list">
        {stages.map((s, i) => (
          <Reveal key={s.slug} delay={i * 30}>
            <Link to={`/stage/${s.slug}`} className="stage-row" style={{ ["--stage" as string]: stageColor(s.slug) }}>
              <div className="stage-row-index">
                <span>{String(s.index).padStart(2, "0")}</span>
                <span className="stage-row-line" />
              </div>
              <div className="stage-row-main">
                <div className="stage-row-top">
                  <span className="stage-row-kicker">{s.kicker}</span>
                  <span className="stage-row-counts">
                    {s.conceptCount} concepts · {s.failureCount} failures
                  </span>
                </div>
                <h2>{s.title}</h2>
                <p>{s.blurb}</p>
                <div className="stage-row-question">“{s.question}”</div>
              </div>
              <div className="stage-row-side">
                <div className="stage-mini-bars">
                  {(["pi", "opencode", "codex"] as const).map((h) => (
                    <span key={h} className="mini-bar-row">
                      <span className="mini-bar-label">{h}</span>
                      <span className="mini-bar-track">
                        <span
                          className="mini-bar-fill"
                          style={{
                            background: HARNESS_META[h].color,
                            width: `${Math.max(4, (s.harnessCounts[h] / s.conceptCount) * 100)}%`
                          }}
                        />
                      </span>
                    </span>
                  ))}
                </div>
                <ArrowUpRight size={20} className="stage-row-arrow" />
              </div>
            </Link>
          </Reveal>
        ))}
      </section>

      <section className="index-bottom">
        <SectionHead kicker="Compare" title="The same map, by harness" />
        <CoverageHeatmap stages={stages} />
        <div className="index-cta">
          <Link to="/graph" className="btn ghost">
            <Compass size={16} /> Open the concept map
          </Link>
          <Link to="/failures" className="btn ghost">
            Browse the failure library <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
