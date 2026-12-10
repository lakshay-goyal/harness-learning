import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Compass, Layers, Shield, Sparkles, Wrench } from "lucide-react";
import { anatomyScene, dioramaScene } from "../lib/scenes";
import { IsoScene } from "../components/iso/Iso";
import {
  AdoptionBars,
  BarRow,
  ConceptCard,
  CoverageHeatmap,
  Donut,
  HarnessBadge,
  SectionHead,
  StagePill
} from "../components/ui";
import {
  concepts,
  failures,
  harnesses,
  HARNESS_META,
  HARNESS_ORDER,
  stageColor,
  stages,
  vault
} from "../lib/data";
import { Reveal } from "../lib/hooks";
import { foundationBySlug, foundations, insights } from "../lib/content";
import { ScenePlayer } from "../components/scene/Scene";
import { GraduationCap, Lightbulb } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const anatomy = anatomyScene();
  const heroScene = foundationBySlug.get("anatomy-of-a-harness")?.scene || foundationBySlug.get("the-agent-loop")?.scene;
  const diorama = dioramaScene();
  const must = concepts.filter((c) => c.tier === "must-have").length;
  const variant = concepts.length - must;

  const failureMax = Math.max(...stages.map((s) => s.failureCount));
  const topConcepts = concepts.filter((c) =>
    ["turn-loop", "auto-compaction", "os-level-sandbox", "search-replace-edit", "cache-stable-prompt-prefix", "task-owned-subagent"].includes(c.slug)
  );

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A visual field guide to coding agents
          </div>
          <h1>
            A model can talk.
            <br />
            A <em>harness</em> gets things done.
          </h1>
          <p className="hero-lead">
            When an AI coding agent reads your files, runs a test or fixes a bug, the model is only one part of the story.
            The rest is the <strong>harness</strong>: the software around the model that loops, calls tools, remembers,
            checks permissions and recovers from mistakes.
          </p>
          <p className="hero-lead secondary">
            This atlas opens the hood. Ten stages, {concepts.length} ideas, three real harnesses — all explained in plain English and
            drawn as machines you can click.
          </p>
          <div className="hero-ctas">
            <Link to="/learn" className="btn primary">
              Start with the basics <GraduationCap size={16} />
            </Link>
            <Link to="/stage/loop" className="btn ghost">
              Take the tour <ArrowRight size={16} />
            </Link>
            <Link to="/graph" className="btn ghost">
              Explore the concept map <Compass size={16} />
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <strong>{vault.meta.counts.harnesses}</strong>
              <span>harnesses studied</span>
            </div>
            <div>
              <strong>{concepts.length}</strong>
              <span>concepts mapped</span>
            </div>
            <div>
              <strong>{failures.length}</strong>
              <span>real failures catalogued</span>
            </div>
            <div>
              <strong>{vault.meta.counts.tradeoffs}</strong>
              <span>design tradeoffs</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-visual-label">
            <span className="live-dot" />
            The anatomy of a coding agent
          </div>
          <IsoScene
            nodes={anatomy.nodes}
            edges={anatomy.edges}
            base={anatomy.base}
            unit={anatomy.unit}
            onSelect={navigate}
            ariaLabel="Isometric diagram of a coding agent: you, the turn loop, the model, tools, guardrails, your files and the session log"
          />
        </div>
      </section>

      {heroScene && (
        <section className="home-scene">
          <SectionHead kicker="Watch it happen" title="One request, start to finish" action="/learn" actionLabel="Learn step by step" />
          <p className="section-lead">Press play. Each object is a real part of a harness; click one to see what it does, or switch to pi, OpenCode or Codex to see how each builds it.</p>
          <ScenePlayer scene={heroScene} accent="#3d72e6" eyebrow="Anatomy of a harness" />
        </section>
      )}

      <section className="sixty-second">
        <div className="sixty-copy">
          <div className="kicker">The 60-second version</div>
          <h2>Four moves, repeated forever</h2>
          <p>
            Strip away the branding and every coding agent runs the same little play. Understanding this loop is the
            key that unlocks every other page in the atlas.
          </p>
        </div>
        <div className="sixty-steps">
          {[
            { n: "01", t: "You ask", d: "Your request is packed with instructions, files and a list of tools the agent may use." },
            { n: "02", t: "The model proposes", d: "It writes a little, then asks for a tool: read this file, run this command, search for this." },
            { n: "03", t: "The harness acts", d: "The harness checks permission, runs the tool, and feeds the result back as a new message." },
            { n: "04", t: "Repeat or stop", d: "If there is more to do, go around again. If not, the turn ends and the answer comes back to you." }
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 60} className="sixty-step">
              <span className="sixty-n">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-learn">
        <SectionHead kicker="New here?" title="Twelve short lessons, in order" action="/learn" actionLabel="See all lessons" />
        <div className="home-learn-track">
          {foundations.map((t, i) => (
            <Link key={t.slug} to={`/learn/${t.slug}`} className="home-learn-step">
              <span>{i + 1}</span>
              <strong>{t.title}</strong>
            </Link>
          ))}
        </div>
        {insights.length > 0 && (
          <Link to="/insights" className="home-insight-link">
            <Lightbulb size={15} /> Plus {insights.length} deep dives: agent memory, the Forge workflow harness, and testing a harness change
            <ArrowRight size={14} />
          </Link>
        )}
      </section>

      <section className="home-stages">
        <SectionHead
          kicker="The map"
          title="Ten stages, one machine"
          action="/stages"
          actionLabel="See all ten"
        />
        <p className="section-lead">
          Each stage answers one question a harness must solve. Together they turn a language model into something that
          can work safely in your project.
        </p>
        <div className="stage-grid">
          {stages.map((s, i) => (
            <Reveal key={s.slug} delay={i * 25}>
              <Link to={`/stage/${s.slug}`} className="stage-card" style={{ ["--stage" as string]: stageColor(s.slug) }}>
                <div className="stage-card-head">
                  <span className="stage-card-num">{String(s.index).padStart(2, "0")}</span>
                  <span className="stage-card-kicker">{s.kicker}</span>
                  <ArrowUpRight size={17} className="stage-card-arrow" />
                </div>
                <h3>{s.title}</h3>
                <p>{s.blurb}</p>
                <div className="stage-card-foot">
                  <span>{s.conceptCount} concepts</span>
                  <span>{s.failureCount} failures</span>
                  <span className="stage-card-harness">
                    {HARNESS_ORDER.map((h) => (
                      <span
                        key={h}
                        className="h-dot"
                        style={{ background: HARNESS_META[h].color, opacity: s.harnessCounts[h] ? 1 : 0.18 }}
                        title={`${HARNESS_META[h].full}: ${s.harnessCounts[h]} concepts`}
                      />
                    ))}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="harness-section">
        <SectionHead
          kicker="Three philosophies"
          title="Same job, different instincts"
          action="/harnesses"
          actionLabel="Compare harnesses"
        />
        <div className="harness-cards">
          {harnesses.map((h, i) => {
            const meta = HARNESS_META[h.slug as "pi"];
            const count = concepts.filter((c) => c.harnesses.includes(h.slug)).length;
            return (
              <Reveal key={h.slug} delay={i * 80}>
                <Link to={`/harness/${h.slug}`} className="harness-card" style={{ ["--h" as string]: meta.color }}>
                  <div className="harness-card-top">
                    <span className="harness-mark">{h.name.slice(0, 1).toUpperCase()}</span>
                    <div>
                      <h3>{meta.full}</h3>
                      <span className="harness-lang">{h.language}</span>
                    </div>
                    <ArrowUpRight size={17} className="harness-arrow" />
                  </div>
                  <p>{meta.blurb}</p>
                  <div className="harness-card-stats">
                    <span>
                      <strong>{count}</strong> concepts implemented
                    </span>
                    <span className="harness-commit">{h.commit.slice(0, 8)}</span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
          <Reveal delay={240} className="harness-aside">
            <h3>Why study three?</h3>
            <p>
              One harness is a set of opinions. Three harnesses reveal which ideas are <em>necessary</em> and which are
              simply one team's taste. The shared ideas become the must-haves; the disagreements become the tradeoffs.
            </p>
            <Link to="/about" className="text-link">
              How the atlas was built <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="coverage-section">
        <div className="coverage-copy">
          <SectionHead kicker="Coverage" title="Where each harness goes deep" />
          <p className="section-lead">
            A filled cell means at least one documented implementation in that harness. Darker means more of the stage is
            covered. The pattern is the point: minimal pi concentrates on the loop; codex invests heavily in safety and
            state; opencode spreads across tools and platform.
          </p>
          <CoverageHeatmap stages={stages} />
        </div>
        <div className="coverage-side">
          <div className="chart-card">
            <div className="chart-card-head">
              <h3>Do you need to know this?</h3>
              <span className="chart-note">Concept tiers</span>
            </div>
            <Donut
              segments={[
                { value: must, color: "var(--accent)", label: "Must-have" },
                { value: variant, color: "var(--muted-2)", label: "Variant" }
              ]}
              centerLabel={`${concepts.length}`}
              centerSub="concepts"
            />
            <p className="chart-explainer">
              <strong>Must-have</strong> means the idea appears in at least 60% of the studied harnesses.{" "}
              <strong>Variant</strong> means it is a real design choice, but not universal.
            </p>
          </div>
          <div className="chart-card">
            <div className="chart-card-head">
              <h3>Where things go wrong</h3>
              <span className="chart-note">{failures.length} documented failures</span>
            </div>
            <div className="bar-list">
              {[...stages]
                .sort((a, b) => b.failureCount - a.failureCount)
                .slice(0, 6)
                .map((s) => (
                  <BarRow key={s.slug} label={s.title} value={s.failureCount} max={failureMax} color={stageColor(s.slug)} />
                ))}
            </div>
            <Link to="/failures" className="text-link chart-link">
              Open the failure library <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="diorama-section">
        <SectionHead kicker="The whole machine" title="One project, ten working parts" action="/stages" actionLabel="Browse stages" />
        <p className="section-lead">
          Hover any district to see what it does. Click through to the stage, then into any concept. Everything is
          connected: a prompt decision affects caching, a tool decision affects safety, a state decision affects
          recovery.
        </p>
        <div className="diorama-card">
          <IsoScene
            nodes={diorama.nodes}
            edges={diorama.edges}
            base={diorama.base}
            unit={diorama.unit}
            onSelect={navigate}
            ariaLabel="Isometric city of the ten harness stages"
          />
        </div>
      </section>

      <section className="start-here">
        <div className="start-card">
          <Sparkles size={18} />
          <div>
            <h3>Brand new to all of this?</h3>
            <p>
              Start with <Link to="/concept/turn-loop">The Turn Loop</Link>. It is the heartbeat everything else hangs
              from. Then read <Link to="/concept/tool-description-design">Tool Descriptions</Link> to see how a model
              learns to use its hands.
            </p>
          </div>
        </div>
        <div className="start-card">
          <Shield size={18} />
          <div>
            <h3>Worried about safety?</h3>
            <p>
              Read <Link to="/concept/os-level-sandbox">OS-level sandbox</Link> and{" "}
              <Link to="/concept/permission-ruleset">Permission rulesets</Link>. They explain the difference between
              asking nicely in a prompt and actually enforcing a boundary.
            </p>
          </div>
        </div>
        <div className="start-card">
          <Wrench size={18} />
          <div>
            <h3>Here to build one?</h3>
            <p>
              The <Link to="/failures">failure library</Link> is a map of the mistakes that shaped these systems. Each
              entry names the symptom, the root cause and the fix.
            </p>
          </div>
        </div>
      </section>

      <section className="concept-peek">
        <SectionHead kicker="A taste of the atlas" title="Six ideas worth knowing" action="/stages" actionLabel="Browse all concepts" />
        <div className="concept-grid">
          {topConcepts.map((c) => (
            <ConceptCard key={c.slug} concept={c} />
          ))}
        </div>
      </section>
    </div>
  );
}
