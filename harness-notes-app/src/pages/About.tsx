import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Boxes, FlaskConical, GitBranch, Layers, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { concepts, failures, stages, vault } from "../lib/data";
import { SectionHead } from "../components/ui";
import { KIND_HINT, KIND_LABEL } from "../components/diagram/kinds";
import type { DiagramKind } from "../components/diagram/types";

const GLOSSARY = [
  { term: "Harness", def: "The software around a language model that gives it tools, memory, guardrails and a loop. The model is the engine; the harness is the car." },
  { term: "Model", def: "The language model itself. It reads text and predicts the next piece of text. It has no memory between requests and cannot touch your files on its own." },
  { term: "Token", def: "A small chunk of text, roughly three quarters of a word. Providers count tokens to measure cost and to know when the context window is full." },
  { term: "Context window", def: "The maximum amount of text a model can see at once. Think of it as the size of the desk, not the size of the library." },
  { term: "Turn", def: "One trip around the agent loop: send the conversation, get a reply, run any tools, append the results." },
  { term: "Tool", def: "A function the model may ask the harness to run: read a file, search, edit, execute a command, fetch a web page." },
  { term: "Prompt cache", def: "A provider feature that remembers the beginning of a prompt so repeated requests are cheaper and faster. It only works if that beginning stays identical." },
  { term: "Compaction", def: "Replacing older conversation history with a shorter summary when the context window is nearly full. Useful, lossy, and it resets the cache." },
  { term: "Subagent", def: "A separate agent conversation with its own context and task, usually started by the main agent to work in parallel." },
  { term: "Sandbox", def: "An operating-system boundary that limits which files and network addresses a process may touch, even if the process tries." },
  { term: "Permission rule", def: "A harness-level rule that decides whether a tool call is allowed, denied or needs a human to approve it." },
  { term: "Event sourcing", def: "Storing every change as an append-only event, then rebuilding the current state by replaying them. Makes crash recovery and branching much easier." }
];

export default function About() {
  const must = concepts.filter((c) => c.tier === "must-have").length;
  return (
    <div className="page about-page">
      <header className="page-head editorial">
        <div className="eyebrow"><BookOpen size={14} /> About this atlas</div>
        <h1>A map made by reading the source</h1>
        <p className="page-lead">
          This app turns a research vault of coding-agent internals into a visual field guide. The goal is not to
          replace the original notes. It is to give you a way in: a plain-language explanation first, a diagram second,
          and the exact evidence one click away.
        </p>
      </header>

      <div className="about-stats">
        <div><strong>{concepts.length}</strong><span>concepts</span></div>
        <div><strong>{must}</strong><span>must-have ideas</span></div>
        <div><strong>{failures.length}</strong><span>failure patterns</span></div>
        <div><strong>{vault.meta.counts.tradeoffs}</strong><span>design axes</span></div>
        <div><strong>{stages.length}</strong><span>stages</span></div>
      </div>

      <section className="about-section">
        <SectionHead kicker="Method" title="How the atlas was built" />
        <div className="about-method">
          <div>
            <span className="method-num">01</span>
            <h3>Read the source, not the marketing</h3>
            <p>
              Three harnesses were studied read-only at pinned commits: pi, opencode and codex. Claims are anchored to
              file paths, line numbers and commit hashes.
            </p>
          </div>
          <div>
            <span className="method-num">02</span>
            <h3>Find the shared ideas</h3>
            <p>
              An idea is marked <strong>must-have</strong> when at least 60% of the studied harnesses implement it. The
              rest are <strong>variants</strong>: real choices, but not universal ones.
            </p>
          </div>
          <div>
            <span className="method-num">03</span>
            <h3>Study the scars</h3>
            <p>
              Every failure note records a symptom, a root cause and the fix. {failures.length} of them form a map of
              what actually goes wrong in production.
            </p>
          </div>
          <div>
            <span className="method-num">04</span>
            <h3>Translate, then link back</h3>
            <p>
              Each concept page is a plain-language interpretation. The original note, design space and implementation
              evidence remain available under "Under the hood".
            </p>
          </div>
        </div>
      </section>

      <section className="about-section">
        <SectionHead kicker="Visual grammar" title="Fourteen shapes, chosen per idea" />
        <p className="about-cta-lead">
          Every concept is drawn as the kind of machine its idea resembles — not as the same six cubes every time.
          Walk a diagram through its steps, pull the blocks apart, or drag them to see what sits behind.
        </p>
        <div className="archetype-grid">
          {(Object.keys(KIND_LABEL) as DiagramKind[]).map((k) => (
            <div key={k} className="archetype-card">
              <span>{KIND_LABEL[k]}</span>
              <p>{KIND_HINT[k]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <SectionHead kicker="Tone" title="Why it reads like this" />
        <div className="about-prose">
          <p>
            The source notes are dense and written for engineers who already know the vocabulary. That makes them
            precise, but hard to enter. This guide deliberately uses everyday comparisons — kitchens, desks, mailrooms,
            guardrails — because a good analogy gives you something to hang the technical detail on.
          </p>
          <p>
            A simplification is not a lie, but it is still a simplification. Where the harnesses disagree, the page says
            so. Where a feature has no documented implementation, the page says that too, rather than guessing. If you
            need the exact mechanism, the evidence is always one click deeper.
          </p>
        </div>
      </section>

      <section className="about-section">
        <SectionHead kicker="Vocabulary" title="The twelve words that unlock everything" />
        <div className="glossary-grid">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="glossary-card">
              <h3>{g.term}</h3>
              <p>{g.def}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section about-reading">
        <SectionHead kicker="How to read" title="A route through the atlas" />
        <div className="route-list">
          <Link to="/concept/turn-loop" className="route-step">
            <span className="route-num">1</span>
            <span><strong>Start with the loop.</strong> Everything else exists to support it.</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/stage/tools" className="route-step">
            <span className="route-num">2</span>
            <span><strong>Then the tools.</strong> This is where the agent touches the real world.</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/stage/context" className="route-step">
            <span className="route-num">3</span>
            <span><strong>Then memory.</strong> Long sessions are where naive designs break.</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/stage/safety" className="route-step">
            <span className="route-num">4</span>
            <span><strong>Then safety.</strong> Ask what is actually enforced, not what is asked nicely.</span>
            <ArrowRight size={15} />
          </Link>
          <Link to="/failures" className="route-step">
            <span className="route-num">5</span>
            <span><strong>Then the failure library.</strong> Read a few scars from the stage you care about.</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="about-section about-colors">
        <SectionHead kicker="Legend" title="Colour tells you what kind of thing you are looking at" />
        <div className="legend-explain">
          <div><span className="legend-block stage" /> <div><strong>Stage colour</strong><p>Every concept belongs to a stage; its colour follows it across cards, graphs and links.</p></div></div>
          <div><span className="legend-block harness" /> <div><strong>Harness dot</strong><p>Amber is pi, blue is opencode, teal is codex. Three dots in a row show who implements a concept.</p></div></div>
          <div><span className="legend-block must" /> <div><strong>Tier badge</strong><p>Must-have means the idea is load-bearing across harnesses. Variant means it is a genuine design choice.</p></div></div>
        </div>
      </section>

      <div className="about-credits">
        <Sparkles size={16} />
        <p>
          Built from the notes in this vault. {vault.meta.counts.concepts} concepts, {vault.meta.counts.failures} failure
          patterns, {vault.meta.counts.tradeoffs} tradeoffs and {vault.meta.counts.absences} deliberate absences. No
          commits were made by the app; it is a read-only view.
        </p>
      </div>
    </div>
  );
}
