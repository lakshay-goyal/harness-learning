import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Illustration } from "../components/scene/Illustration";
import { Text } from "../components/Text";
import { entries } from "../lib/blog";
import { useProgress } from "../lib/progress";
import NotFound from "./NotFound";

const HARNESSES = [
  ["pi", "pi"],
  ["opencode", "OpenCode"],
  ["codex", "Codex"]
] as const;

export default function PostPage() {
  const { slug } = useParams();
  const { read, toggle } = useProgress();
  const index = entries.findIndex((e) => e.post.slug === slug);
  if (index < 0) return <NotFound />;
  const { post, category, minutes } = entries[index];
  const next = entries[index + 1];
  const done = read.has(post.slug);

  return (
    <main>
      <article key={post.slug}>
        <header className="post-head">
          <p className="meta">
            <Link to={`/category/${category.slug}`}>{category.title}</Link> · {minutes} min
          </p>
          <h1>{post.title}</h1>
          <p className="summary">{post.summary}</p>
        </header>

        <Illustration scene={post.scene} />

        <p>
          <Text>{post.intro}</Text>
        </p>
        {post.sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <p>
              <Text>{s.text}</Text>
            </p>
            {s.list && (
              <ul>
                {s.list.map((item) => (
                  <li key={item}>
                    <Text>{item}</Text>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {post.compare && (
          <section>
            <h2>In real harnesses</h2>
            <dl className="compare">
              {HARNESSES.map(([key, name]) =>
                post.compare?.[key] ? (
                  <div key={key}>
                    <dt>{name}</dt>
                    <dd>
                      <Text>{post.compare[key]!}</Text>
                    </dd>
                  </div>
                ) : null
              )}
            </dl>
          </section>
        )}

        <p className="remember">
          <strong>Remember</strong>
          <Text>{post.remember}</Text>
        </p>
      </article>

      <nav className="post-nav" aria-label="Continue">
        <button className="quiet" aria-pressed={done} onClick={() => toggle(post.slug)}>
          <Check size={16} /> {done ? "Read" : "Mark as read"}
        </button>
        {next ? (
          <Link className="button" to={`/post/${next.post.slug}`} onClick={() => toggle(post.slug, true)}>
            Next: {next.post.title} <ArrowRight size={16} />
          </Link>
        ) : (
          <Link className="button" to="/cheatsheets" onClick={() => toggle(post.slug, true)}>
            That was the last post. See the cheatsheets <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </main>
  );
}
