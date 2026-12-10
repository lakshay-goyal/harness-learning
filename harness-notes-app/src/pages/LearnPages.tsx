import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, FileText, GraduationCap, Lightbulb, Search } from "lucide-react";
import {
  foundationBySlug,
  foundations,
  glossary,
  harnessComparison,
  harnessProfiles,
  insightBySlug,
  insights,
  type LearnTopic
} from "../lib/content";
import { conceptBySlug, concepts, HARNESS_META, HARNESS_ORDER, stageColor, stages, titleCase } from "../lib/data";
import { ScenePlayer } from "../components/scene/Scene";
import { SectionHead } from "../components/ui";
import { Markdown } from "../components/Markdown";

const LEARN_ACCENT = "#3d72e6";
const INSIGHT_ACCENT = "#7c4ddb";

/* ------------------------------------------------------------------ */
/* Learn index: an ordered path through the basics                     */
/* ------------------------------------------------------------------ */

export function LearnIndex() {
  return (
    <div className="page learn-page">
      <header className="learn-hero">
        <div className="eyebrow">
          <GraduationCap size={14} /> Start here
        </div>
        <h1>Learn the basics first</h1>
        <p className="page-lead">
          Twelve short lessons, in order. Each one explains a single idea with a moving picture, then shows how pi,
          OpenCode and Codex handle it. No background needed: if you know what a chat app is, you can start.
        </p>
      </header>

      <ol className="learn-path">
        {foundations.map((t, i) => (
          <li key={t.slug}>
            <Link to={`/learn/${t.slug}`} className="learn-step">
              <span className="learn-step-num">{i + 1}</span>
              <span className="learn-step-body">
                {t.kicker && <small>{t.kicker}</small>}
                <strong>{t.title}</strong>
                {t.question && <em>{t.question}</em>}
              </span>
              <ArrowRight size={16} className="learn-step-go" />
            </Link>
          </li>
        ))}
      </ol>

      <section className="hp-section">
        <SectionHead kicker="After the basics" title="Where to go next" />
        <div className="learn-next">
          <Link to="/stages" className="learn-next-card">
            <BookOpen size={18} />
            <strong>The ten stages</strong>
            <span>Every part of a harness, from the loop to plugins, with 205 ideas explained.</span>
          </Link>
          <Link to="/insights" className="learn-next-card">
            <Lightbulb size={18} />
            <strong>Deep dives</strong>
            <span>Agent memory, the Forge workflow harness, and how to test a harness change.</span>
          </Link>
          <Link to="/compare" className="learn-next-card">
            <FileText size={18} />
            <strong>Compare the harnesses</strong>
            <span>The technology each team picked, side by side, and why.</span>
          </Link>
          <Link to="/glossary" className="learn-next-card">
            <Search size={18} />
            <strong>Glossary</strong>
            <span>{glossary.length} words you will meet, each in one or two plain sentences.</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Insights index                                                      */
/* ------------------------------------------------------------------ */

export function InsightsIndex() {
  return (
    <div className="page learn-page">
      <header className="learn-hero">
        <div className="eyebrow" style={{ color: INSIGHT_ACCENT }}>
          <Lightbulb size={14} /> Deep dives
        </div>
        <h1>Insights beyond the three harnesses</h1>
        <p className="page-lead">
          Research that sits next to the harness notes in the vault: how agents remember things, a design for a
          workflow harness called Forge, and a fair way to test whether a harness change helps.
        </p>
      </header>
      <div className="insight-grid">
        {insights.map((t) => (
          <Link key={t.slug} to={`/insights/${t.slug}`} className="insight-card">
            {t.kicker && <small>{t.kicker}</small>}
            <strong>{t.title}</strong>
            {t.summary && <p>{t.summary}</p>}
            {t.source && <span className="insight-source">From {t.source}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One topic (shared by /learn/:slug and /insights/:slug)              */
/* ------------------------------------------------------------------ */

export function TopicPage({ kind }: { kind: "learn" | "insights" }) {
  const { slug = "" } = useParams();
  const list = kind === "learn" ? foundations : insights;
  const topic: LearnTopic | undefined = (kind === "learn" ? foundationBySlug : insightBySlug).get(slug);
  const accent = kind === "learn" ? LEARN_ACCENT : INSIGHT_ACCENT;
  if (!topic) {
    return (
      <div className="page not-found">
        <h1>Topic not found</h1>
        <Link to={`/${kind}`} className="btn primary">
          Back
        </Link>
      </div>
    );
  }
  const pos = list.findIndex((t) => t.slug === slug);
  const prev = list[pos - 1];
  const next = list[pos + 1];
  const related = (topic.related || []).map((s) => conceptBySlug.get(s)).filter(Boolean);

  return (
    <div className="page topic-page" style={{ ["--stage" as string]: accent }}>
      <header className="learn-hero">
        <div className="eyebrow" style={{ color: accent }}>
          {kind === "learn" ? (
            <>
              <GraduationCap size={14} /> Lesson {pos + 1} of {list.length}
            </>
          ) : (
            <>
              <Lightbulb size={14} /> Deep dive
            </>
          )}
          {topic.kicker && <span className="topic-kicker"> · {topic.kicker}</span>}
        </div>
        <h1>{topic.title}</h1>
        {topic.question && <p className="topic-question">{topic.question}</p>}
        {topic.summary && <p className="page-lead">{topic.summary}</p>}
      </header>

      {topic.scene && (
        <section className="topic-scene">
          <ScenePlayer scene={topic.scene} accent={accent} eyebrow={topic.title} />
        </section>
      )}

      <div className="topic-body">
        <article className="topic-sections">
          {topic.sections.map((s, i) => (
            <section key={i} className="topic-section">
              <h2>
                <span className="topic-sec-num" style={{ background: accent }}>
                  {i + 1}
                </span>
                {s.heading}
              </h2>
              <Markdown text={s.body} />
            </section>
          ))}
          {topic.source && <p className="topic-source">Source in the vault: {topic.source}</p>}
        </article>
        {related.length > 0 && (
          <aside className="topic-rail">
            <div className="rail-card">
              <h3>Go deeper</h3>
              <div className="rail-chip-list">
                {related.map((c) => (
                  <Link key={c!.slug} to={`/concept/${c!.slug}`} className="rail-chip">
                    <span className="rail-chip-dot" style={{ background: stageColor(c!.stage) }} />
                    {titleCase(c!.name)}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      <nav className="concept-pager">
        {prev ? (
          <Link to={`/${kind}/${prev.slug}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span>
              <small>Previous</small>
              {prev.title}
            </span>
          </Link>
        ) : (
          <Link to={`/${kind}`} className="pager-link prev">
            <ArrowLeft size={16} />
            <span>
              <small>Back to</small>
              {kind === "learn" ? "All lessons" : "All deep dives"}
            </span>
          </Link>
        )}
        {next ? (
          <Link to={`/${kind}/${next.slug}`} className="pager-link next">
            <span>
              <small>Next</small>
              {next.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <Link to={kind === "learn" ? "/stages" : "/learn"} className="pager-link next">
            <span>
              <small>{kind === "learn" ? "You finished the basics" : "Finished"}</small>
              {kind === "learn" ? "Explore the ten stages" : "Back to the basics"}
            </span>
            <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Glossary                                                            */
/* ------------------------------------------------------------------ */

export function Glossary() {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return glossary;
    return glossary.filter((t) => t.term.toLowerCase().includes(query) || t.meaning.toLowerCase().includes(query));
  }, [q]);
  const groups = useMemo(() => {
    const m = new Map<string, typeof glossary>();
    for (const t of shown) {
      const k = /[a-z]/i.test(t.term[0]) ? t.term[0].toUpperCase() : "#";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(t);
    }
    return [...m.entries()];
  }, [shown]);

  return (
    <div className="page glossary-page">
      <header className="learn-hero">
        <div className="eyebrow">
          <BookOpen size={14} /> Words
        </div>
        <h1>Glossary</h1>
        <p className="page-lead">
          {glossary.length} words that come up again and again, each explained in plain language with a small everyday
          example.
        </p>
        <div className="filter-search glossary-search">
          <Search size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word…" autoFocus />
          {q && (
            <button onClick={() => setQ("")} type="button">
              ×
            </button>
          )}
        </div>
        <div className="glossary-az">
          {groups.map(([k]) => (
            <a key={k} href={`#g-${k}`}>
              {k}
            </a>
          ))}
        </div>
      </header>
      {groups.map(([k, terms]) => (
        <section key={k} id={`g-${k}`} className="glossary-group">
          <h2>{k}</h2>
          <div className="glossary-grid">
            {terms.map((t) => (
              <div key={t.term} className="glossary-card">
                <strong>{t.term}</strong>
                <p>{t.meaning}</p>
                {t.example && <em>{t.example}</em>}
                {t.related && t.related.length > 0 && (
                  <div className="chip-row">
                    {t.related
                      .map((s) => conceptBySlug.get(s))
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((c) => (
                        <Link key={c!.slug} to={`/concept/${c!.slug}`} className="concept-chip">
                          <span className="rail-chip-dot" style={{ background: stageColor(c!.stage) }} />
                          {titleCase(c!.name)}
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
      {!shown.length && <p className="empty-state">No word matches “{q}”.</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Compare                                                             */
/* ------------------------------------------------------------------ */

export function Compare() {
  const share = useMemo(() => {
    const all = concepts.filter((c) => c.harnesses.length === 3).length;
    const two = concepts.filter((c) => c.harnesses.length === 2).length;
    const only: Record<string, number> = {};
    for (const h of HARNESS_ORDER) only[h] = concepts.filter((c) => c.harnesses.length === 1 && c.harnesses[0] === h).length;
    return { all, two, only, total: concepts.length };
  }, []);

  const perStage = useMemo(
    () =>
      stages.map((s) => {
        const cs = concepts.filter((c) => c.stage === s.slug);
        const row: Record<string, number> = {};
        for (const h of HARNESS_ORDER) row[h] = cs.filter((c) => c.harnesses.includes(h)).length;
        return { stage: s, total: cs.length, row };
      }),
    []
  );

  return (
    <div className="page compare-page">
      <header className="learn-hero">
        <div className="eyebrow">
          <FileText size={14} /> Side by side
        </div>
        <h1>Compare the three harnesses</h1>
        <p className="page-lead">
          Same job, three teams, three sets of choices. Read across a row to see how each team answered the same
          question.
        </p>
      </header>

      <div className="compare-heads">
        {HARNESS_ORDER.map((h) => {
          const p = harnessProfiles[h];
          return (
            <Link key={h} to={`/harness/${h}`} className="compare-head" style={{ ["--h" as string]: HARNESS_META[h].color }}>
              <span className="compare-head-name">{HARNESS_META[h].full}</span>
              <span className="compare-head-org">{p?.org}</span>
              <p>{p?.tagline}</p>
            </Link>
          );
        })}
      </div>

      {harnessComparison.length > 0 && (
        <section className="hp-section">
          <SectionHead kicker="Technology" title="What each one is built with" />
          <div className="compare-table">
            <div className="compare-row compare-row-head">
              <div className="compare-aspect">
                <strong>Question</strong>
              </div>
              {HARNESS_ORDER.map((h) => (
                <div key={h} className="compare-cell" style={{ color: HARNESS_META[h].color }}>
                  <strong>{HARNESS_META[h].full}</strong>
                </div>
              ))}
            </div>
            {harnessComparison.map((r) => (
              <div key={r.aspect} className="compare-row">
                <div className="compare-aspect">
                  <strong>{r.aspect}</strong>
                  {r.plain && <span>{r.plain}</span>}
                </div>
                {HARNESS_ORDER.map((h) => (
                  <div key={h} className="compare-cell" style={{ ["--h" as string]: HARNESS_META[h].color }}>
                    <span className="compare-cell-h">{HARNESS_META[h].name}</span>
                    {(r as unknown as Record<string, string>)[h] || "—"}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="hp-section">
        <SectionHead kicker="Shared ground" title="How many ideas they share" />
        <p className="section-lead">
          Of {share.total} ideas in the atlas, this is how many each combination of harnesses has its own code for.
        </p>
        <div className="share-bars">
          {[
            { label: "All three", value: share.all, color: "var(--ink)" },
            { label: "Two of them", value: share.two, color: "var(--muted)" },
            ...HARNESS_ORDER.map((h) => ({ label: `Only ${HARNESS_META[h].full}`, value: share.only[h], color: HARNESS_META[h].color }))
          ].map((b) => (
            <div key={b.label} className="share-row">
              <span>{b.label}</span>
              <div className="share-track">
                <div style={{ width: `${(b.value / share.total) * 100}%`, background: b.color }} />
              </div>
              <b>{b.value}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="hp-section">
        <SectionHead kicker="Coverage" title="Ideas built, stage by stage" />
        <p className="section-lead">Each bar is the share of a stage's ideas that the harness has its own code for.</p>
        <div className="stage-cover">
          <div className="stage-cover-head">
            <span />
            {HARNESS_ORDER.map((h) => (
              <span key={h} style={{ color: HARNESS_META[h].color }}>
                {HARNESS_META[h].full}
              </span>
            ))}
          </div>
          {perStage.map(({ stage, total, row }) => (
            <Link key={stage.slug} to={`/stage/${stage.slug}`} className="stage-cover-row">
              <span className="stage-cover-name">
                <i style={{ background: stageColor(stage.slug) }} />
                {stage.title}
              </span>
              {HARNESS_ORDER.map((h) => (
                <span key={h} className="stage-cover-cell">
                  <span className="stage-cover-track">
                    <span style={{ width: `${total ? (row[h] / total) * 100 : 0}%`, background: HARNESS_META[h].color }} />
                  </span>
                  <small>
                    {row[h]}/{total}
                  </small>
                </span>
              ))}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
