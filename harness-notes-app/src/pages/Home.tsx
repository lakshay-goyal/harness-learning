import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PostList } from "../components/PostList";
import { Thumb } from "../components/scene/Illustration";
import { categories, entries, entriesIn, search } from "../lib/blog";
import { useProgress } from "../lib/progress";

export default function Home() {
  const [query, setQuery] = useState("");
  const { read } = useProgress();
  const next = entries.find((e) => !read.has(e.post.slug));
  const count = entries.filter((e) => read.has(e.post.slug)).length;
  const results = query.trim() ? search(query) : null;

  return (
    <main className="wide">
      <header className="intro">
        <h1>How coding agents work</h1>
        <p>Short, illustrated notes on the program around the AI. Most posts take a minute or two.</p>
        <div className="intro-actions">
          {next && (
            <Link className="button" to={`/post/${next.post.slug}`}>
              {count ? `Continue: ${next.post.title}` : "Start reading"}
            </Link>
          )}
          <input type="search" placeholder="Search posts and terms" aria-label="Search posts and terms" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {count > 0 && (
          <p className="meta">
            {count} of {entries.length} posts read
          </p>
        )}
      </header>

      {results ? (
        <section aria-live="polite">
          {results.terms.length > 0 && (
            <dl className="terms">
              {results.terms.slice(0, 4).map((t) => (
                <div key={t.term}>
                  <dt>{t.term}</dt>
                  <dd>{t.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
          <PostList items={results.posts} showCategory />
          {!results.posts.length && !results.terms.length && <p>Nothing matches “{query.trim()}”. Try a shorter word.</p>}
        </section>
      ) : (
        <ul className="categories">
          {categories.map((c) => {
            const items = entriesIn(c.slug);
            const done = items.filter((e) => read.has(e.post.slug)).length;
            return (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`}>
                  <Thumb scene={c.posts[0].scene} />
                  <h2>{c.title}</h2>
                  <p>{c.summary}</p>
                  <span className="meta">{done ? `${done} of ${items.length} read` : `${items.length} posts · ${items.reduce((n, e) => n + e.minutes, 0)} min`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
