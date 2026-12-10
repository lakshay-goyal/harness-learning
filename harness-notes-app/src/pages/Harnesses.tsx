import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Boxes, ExternalLink } from "lucide-react";
import { concepts, HARNESS_META, HARNESS_ORDER, harnesses, stages, stageColor } from "../lib/data";
import { CoverageHeatmap, SectionHead } from "../components/ui";
import { Reveal } from "../lib/hooks";

export default function Harnesses() {
  return (
    <div className="page harnesses-page">
      <header className="page-head editorial">
        <div className="eyebrow">
          <Boxes size={14} /> Three philosophies
        </div>
        <h1>Same job. Different instincts.</h1>
        <p className="page-lead">
          A harness is a bundle of opinions about how an agent should behave. By reading three of them side by side, we
          can separate the ideas that are <em>necessary</em> from the ones that are simply one team's taste.
        </p>
      </header>

      <div className="harness-index-grid">
        {harnesses.map((h, i) => {
          const meta = HARNESS_META[h.slug as "pi"];
          const implemented = concepts.filter((c) => c.harnesses.includes(h.slug));
          return (
            <Reveal key={h.slug} delay={i * 80}>
              <Link to={`/harness/${h.slug}`} className="harness-index-card" style={{ ["--h" as string]: meta.color }}>
                <div className="hic-head">
                  <span className="harness-mark large">{h.name.slice(0, 1).toUpperCase()}</span>
                  <div>
                    <h2>{meta.full}</h2>
                    <span className="hic-lang">{h.language}</span>
                  </div>
                  <ArrowUpRight size={19} className="hic-arrow" />
                </div>
                <p>{meta.blurb}</p>
                <div className="hic-stats">
                  <div><strong>{implemented.length}</strong><span>concepts implemented</span></div>
                  <div><strong>{h.commit.slice(0, 8)}</strong><span>commit studied</span></div>
                </div>
                <div className="hic-stage-bars">
                  {stages.map((s) => (
                    <span
                      key={s.slug}
                      className="hic-stage-bar"
                      title={`${s.title}: ${s.harnessCounts[h.slug as "pi"]}/${s.conceptCount}`}
                    >
                      <span
                        style={{
                          height: `${Math.max(12, (s.harnessCounts[h.slug as "pi"] / s.conceptCount) * 100)}%`,
                          background: stageColor(s.slug)
                        }}
                      />
                    </span>
                  ))}
                </div>
                <div className="hic-repo">
                  {meta.full} · {h.repo.replace("https://github.com/", "")}
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <section className="harness-compare-section">
        <SectionHead kicker="Coverage" title="Where each one spends its complexity" />
        <p className="section-lead">
          This is the clearest fingerprint of a harness. Minimal harnesses concentrate their code in a few stages.
          Batteries-included harnesses spread across many. Defensive harnesses go deep on safety and state.
        </p>
        <CoverageHeatmap stages={stages} />
      </section>

      <section className="harness-philosophy">
        <SectionHead kicker="How to read a harness" title="Look for the trade, not the feature list" />
        <div className="philosophy-grid">
          <div>
            <h3>1. Start with the loop</h3>
            <p>
              Does the harness keep the conversation in memory, or re-read it from a database on every step? That one
              choice changes recovery, concurrency and how much state can be lost.
            </p>
          </div>
          <div>
            <h3>2. Look at the toolset</h3>
            <p>
              A small core pushes work into extensions. A rich default toolset pushes work into the product. Neither is
              free: one needs an ecosystem, the other needs maintenance and safety coverage.
            </p>
          </div>
          <div>
            <h3>3. Find the trust boundary</h3>
            <p>
              Is the OS user the boundary, or is every command wrapped in a sandbox? This single decision determines how
              much approval prompting a user has to endure.
            </p>
          </div>
          <div>
            <h3>4. Check the failure history</h3>
            <p>
              The bugs a harness fixed are a map of what it cares about. A project with twenty sandbox fixes takes
              containment seriously; one with twenty TUI fixes is optimising the experience.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
