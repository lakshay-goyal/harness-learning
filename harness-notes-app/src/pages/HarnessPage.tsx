import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronDown, ExternalLink, GitCommit } from "lucide-react";
import { concepts, harnessBySlug, harnesses, HARNESS_META, HARNESS_ORDER, stages, stageColor, titleCase } from "../lib/data";
import { Markdown } from "../components/Markdown";
import { HarnessBadge, SectionHead } from "../components/ui";
import type { HarnessId } from "../types";
import { harnessProfiles } from "../lib/content";
import { ScenePlayer } from "../components/scene/Scene";
import { PropIcon, StackTower, Timeline, layerColor } from "../components/charts";
import type { PropKind } from "../components/scene/types";

const ORGAN_PROP: Record<string, PropKind> = {
  Loop: "harness",
  "Message builder": "prompt",
  Tools: "tool",
  Provider: "provider",
  "Session store": "database"
};

function ConceptChips({ slugs }: { slugs?: string[] }) {
  if (!slugs?.length) return null;
  return (
    <div className="chip-row">
      {slugs.map((s) => {
        const c = concepts.find((x) => x.slug === s);
        if (!c) return null;
        return (
          <Link key={s} to={`/concept/${s}`} className="concept-chip">
            <span className="pill-dot" style={{ background: stageColor(c.stage) }} />
            {titleCase(c.name)}
          </Link>
        );
      })}
    </div>
  );
}

function StackSection({ stack, name }: { stack: { layer: string; tech: string; role: string; evidence?: string }[]; name: string }) {
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <section className="hp-section">
      <SectionHead kicker="What it is built with" title={`${name}'s technology stack`} />
      <p className="section-lead">Read bottom to top: the language at the base, then the pieces built on it. Hover a layer to see what that technology does here and why the team chose it.</p>
      <div className="stack-grid">
        <StackTower stack={stack} active={active} onPick={setActive} />
        <div className="stack-list">
          {stack.map((s, i) => (
            <div
              key={i}
              className={`stack-row ${active === i ? "on" : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              style={{ ["--l" as string]: layerColor(s.layer) }}
            >
              <span className="stack-layer">{s.layer}</span>
              <div>
                <strong>{s.tech}</strong>
                <p>{s.role}</p>
                {s.evidence && <code className="stack-ev">{s.evidence}</code>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const INTRO: Record<string, { title: string; body: string[]; signatures: string[]; belief: string }> = {
  pi: {
    title: "The small, sharp toolkit",
    body: [
      "Pi starts from a deliberate position: keep the core tiny, make the extension points excellent, and trust the person at the keyboard. It ships fewer built-in tools than the others and expects you to add what your workflow needs.",
      "That minimalism shows up everywhere. There is no built-in sandbox, no large default toolbelt and no attempt to own every surface. The bet is that a small, legible core is easier to reason about and easier to extend than a large, opinionated product."
    ],
    signatures: [
      "turn-loop",
      "minimal-default-toolset",
      "transcript-carried-system-prompt",
      "auto-retry-backoff",
      "skill-progressive-disclosure",
      "session-tree"
    ],
    belief: "A small core plus strong extensions beats a large built-in feature list."
  },
  opencode: {
    title: "The batteries-included server",
    body: [
      "OpenCode takes the opposite bet. It ships a rich default toolset, many providers, a permission system, LSP feedback, formatters, plugins and several client surfaces. The goal is to be useful on day one without an assembly step.",
      "Its defining architectural choice is that the conversation lives in a database, not in memory. Every step re-reads history from storage and rebuilds the request. That makes the server the product and the terminal, desktop and web apps simply clients of it."
    ],
    signatures: [
      "event-sourced-session-store",
      "client-server-session-split",
      "permission-ruleset",
      "context-projection",
      "plan-mode",
      "workspace-snapshots"
    ],
    belief: "The database is the conversation, and the server is the product."
  },
  codex: {
    title: "The defensive systems harness",
    body: [
      "Codex is written in Rust and behaves like infrastructure. Its centre of gravity is containment: every model-launched process can run inside a kernel-enforced sandbox, and approvals are reserved for the commands that actually cross a boundary.",
      "It also invests heavily in durability. Sessions are event-sourced, turns can be suspended and resumed, and the same protocol serves the CLI, the IDE and the app server. The result is a harness that is harder to surprise and harder to break."
    ],
    signatures: [
      "os-level-sandbox",
      "permission-ruleset",
      "event-sourced-session-store",
      "turn-loop",
      "durable-execution",
      "client-server-session-split"
    ],
    belief: "Containment and durability are features, not afterthoughts."
  }
};

export default function HarnessPage() {
  const { slug = "" } = useParams();
  const harness = harnessBySlug.get(slug);
  if (!harness) {
    return (
      <div className="page not-found">
        <h1>Harness not found</h1>
        <Link to="/harnesses" className="btn primary">Back to harnesses</Link>
      </div>
    );
  }
  const meta = HARNESS_META[harness.slug as HarnessId];
  const intro = INTRO[harness.slug];
  const implemented = concepts.filter((c) => c.harnesses.includes(harness.slug));
  const stageRows = stages.map((s) => {
    const list = implemented.filter((c) => c.stage === s.slug);
    return { stage: s, list };
  });
  const maxRow = Math.max(...stageRows.map((r) => r.list.length), 1);
  const profile = harnessProfiles[harness.slug];

  return (
    <div className="page harness-page" style={{ ["--h" as string]: meta.color }}>
      <header className="harness-hero">
        <div className="harness-hero-mark">{harness.name.slice(0, 1).toUpperCase()}</div>
        <div className="harness-hero-copy">
          <div className="eyebrow">{meta.language} · studied {harness.studied}</div>
          <h1>{meta.full}</h1>
          <p className="page-lead">{profile?.tagline || intro.belief}</p>
          <div className="harness-hero-meta">
            <span className="meta-item"><GitCommit size={14} /> <code>{harness.commit.slice(0, 10)}</code></span>
            <a href={harness.repo} target="_blank" rel="noreferrer" className="meta-link">
              <ExternalLink size={13} /> {harness.repo.replace("https://github.com/", "")}
            </a>
            <span className="meta-item"><strong>{implemented.length}</strong> concepts implemented</span>
          </div>
        </div>
      </header>

      {profile?.stats?.length ? (
        <div className="hp-stats">
          {profile.stats.map((st, i) => (
            <div key={i} className="hp-stat">
              <strong>{st.value}</strong>
              <span>{st.label}</span>
              {st.note && <small>{st.note}</small>}
            </div>
          ))}
        </div>
      ) : null}

      <section className="harness-intro-grid">
        <div className="harness-intro">
          <div className="kicker">In plain English</div>
          <h2>{intro.title}</h2>
          {profile?.intro ? <p>{profile.intro}</p> : intro.body.map((p, i) => <p key={i}>{p}</p>)}
          {profile?.org && (
            <p className="hp-org">
              Built by <strong>{profile.org}</strong>
            </p>
          )}
        </div>
        <div className="signature-card">
          <h3>Signature ideas</h3>
          <p>The concepts this harness is most closely associated with in the atlas.</p>
          <div className="signature-list">
            {intro.signatures.map((s) => {
              const c = concepts.find((x) => x.slug === s);
              if (!c) return null;
              return (
                <Link key={s} to={`/concept/${s}`} className="signature-link">
                  <span className="signature-dot" style={{ background: stageColor(c.stage) }} />
                  <span>{titleCase(c.name)}</span>
                  <ArrowUpRight size={13} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {profile?.architecture && (
        <section className="hp-section">
          <SectionHead kicker="Follow one request" title={`How a message travels through ${meta.full}`} />
          <p className="section-lead">Press play. Each object is a real part of {meta.full}'s architecture; click any of them for a one-line explanation.</p>
          <ScenePlayer scene={profile.architecture} accent={meta.color} eyebrow={`${meta.full} architecture`} />
        </section>
      )}

      {profile?.ideology?.length ? (
        <section className="hp-section">
          <SectionHead kicker="What the team believes" title="Philosophy" />
          <div className="ideology-grid">
            {profile.ideology.map((it, i) => (
              <article key={i} className="ideology-card">
                <span className="ideology-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{it.title}</h3>
                <p>{it.body}</p>
                <ConceptChips slugs={it.concepts} />
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {profile?.stack?.length ? <StackSection stack={profile.stack} name={meta.full} /> : null}

      {profile?.organs?.length ? (
        <section className="hp-section">
          <SectionHead kicker="Anatomy" title="The five organs, as built here" />
          <p className="section-lead">Every harness has the same five parts. What differs is how each team builds them.</p>
          <div className="organ-grid">
            {profile.organs.map((o, i) => (
              <article key={i} className="organ-card">
                <PropIcon kind={ORGAN_PROP[o.organ] || "harness"} size={74} />
                <div>
                  <h3>{o.organ}</h3>
                  <p>{o.plain}</p>
                  <ConceptChips slugs={o.concepts} />
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {profile?.stageApproach ? (
        <section className="hp-section">
          <SectionHead kicker="Concepts in practice" title={`How ${meta.full} uses each stage`} />
          <p className="section-lead">The same ten building blocks, and the choices this team made for each one.</p>
          <div className="approach-list">
            {stageRows.map(({ stage, list }) =>
              profile.stageApproach[stage.slug] ? (
                <Link key={stage.slug} to={`/stage/${stage.slug}`} className="approach-row" style={{ ["--s" as string]: stageColor(stage.slug) }}>
                  <span className="approach-num">{String(stage.index).padStart(2, "0")}</span>
                  <div className="approach-main">
                    <strong>{stage.title}</strong>
                    <p>{profile.stageApproach[stage.slug]}</p>
                  </div>
                  <div className="approach-meter" title={`${list.length} of ${stage.conceptCount} ideas built`}>
                    <span style={{ width: `${(list.length / Math.max(1, stage.conceptCount)) * 100}%` }} />
                    <small>
                      {list.length}/{stage.conceptCount}
                    </small>
                  </div>
                </Link>
              ) : null
            )}
          </div>
        </section>
      ) : null}

      {profile?.timeline?.length ? (
        <section className="hp-section">
          <SectionHead kicker="History" title="How it got here" />
          <Timeline items={profile.timeline} color={meta.color} />
        </section>
      ) : null}

      {profile?.distinctive?.length || profile?.lessons?.length ? (
        <section className="hp-section hp-two">
          {profile?.distinctive?.length ? (
            <div>
              <SectionHead kicker="Only here" title="Distinctive choices" />
              <div className="distinct-list">
                {profile.distinctive.map((d, i) => (
                  <article key={i} className="distinct-card">
                    <h3>{d.title}</h3>
                    <p>{d.body}</p>
                    <ConceptChips slugs={d.concepts} />
                  </article>
                ))}
              </div>
            </div>
          ) : null}
          {profile?.lessons?.length ? (
            <div>
              <SectionHead kicker="Building your own?" title="Ideas worth borrowing" />
              <div className="lesson-list">
                {profile.lessons.map((l, i) => (
                  <article key={i} className="lesson-card">
                    <span className="lesson-num">{i + 1}</span>
                    <div>
                      <h3>{l.title}</h3>
                      <p>{l.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="harness-coverage">
        <SectionHead kicker="Where the depth is" title={`${meta.full}'s stage coverage`} />
        <p className="section-lead">
          Each row counts concepts in that stage with a documented implementation here. Click any concept to read it.
        </p>
        <div className="coverage-rows">
          {stageRows.map(({ stage, list }) => (
            <div key={stage.slug} className="coverage-row">
              <Link to={`/stage/${stage.slug}`} className="coverage-row-label">
                <span className="coverage-num">{String(stage.index).padStart(2, "0")}</span>
                <span>{stage.title}</span>
              </Link>
              <div className="coverage-row-bar">
                <span
                  style={{
                    width: `${Math.max(2, (list.length / maxRow) * 100)}%`,
                    background: stageColor(stage.slug)
                  }}
                />
              </div>
              <span className="coverage-row-count">
                {list.length}/{stage.conceptCount}
              </span>
              <div className="coverage-row-chips">
                {list.slice(0, 5).map((c) => (
                  <Link key={c.slug} to={`/concept/${c.slug}`} className="mini-concept-chip">
                    {titleCase(c.name)}
                  </Link>
                ))}
                {list.length > 5 && (
                  <Link to={`/stage/${stage.slug}`} className="mini-concept-chip more">
                    +{list.length - 5} more
                  </Link>
                )}
                {list.length === 0 && <span className="no-coverage">No separate implementation recorded</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="harness-note-section">
        <SectionHead kicker="The source" title="Original research note" />
        <details className="source-details harness-source">
          <summary>
            <span><BookOpen size={15} /> Open the full {meta.full} note</span>
            <ChevronDown size={16} />
          </summary>
          <div className="harness-note">
            <Markdown text={harness.body} />
          </div>
        </details>
        <p className="source-foot">
          The note is dense by design: it is the evidence base, with file paths and commit hashes. The plain-language
          pages in this app are interpretations of it.
        </p>
      </section>

      <nav className="harness-pager">
        {HARNESS_ORDER.filter((h) => h !== harness.slug).map((h) => {
          const other = harnesses.find((x) => x.slug === h)!;
          return (
            <Link key={h} to={`/harness/${h}`} className="pager-link next">
              <span>
                <small>Compare with</small>
                {HARNESS_META[h].full}
              </span>
              <ArrowRight size={16} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
