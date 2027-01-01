import React from "react";
import { Link, useParams } from "react-router-dom";
import { Text } from "../components/Text";
import { categories } from "../lib/blog";
import NotFound from "./NotFound";

export function CheatsheetIndex() {
  return (
    <main>
      <header className="intro">
        <h1>Cheatsheets</h1>
        <p>One page per category, for a quick reminder.</p>
      </header>
      <ul className="sheet-index">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link to={`/cheatsheet/${c.slug}`}>
              <h2>{c.title}</h2>
              <p>
                <Text>{c.cheatsheet.idea}</Text>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function CheatsheetPage() {
  const { slug } = useParams();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return <NotFound />;
  const { idea, terms, rules, problems, compare } = category.cheatsheet;
  return (
    <main className="wide sheet">
      <nav className="chips" aria-label="Cheatsheets">
        {categories.map((c) => (
          <Link key={c.slug} to={`/cheatsheet/${c.slug}`} aria-current={c === category ? "page" : undefined}>
            {c.title}
          </Link>
        ))}
      </nav>
      <header className="intro">
        <h1>{category.title} cheatsheet</h1>
        <p>
          <Text>{idea}</Text>
        </p>
        <Link to={`/category/${category.slug}`}>Read the posts</Link>
      </header>

      <div className="sheet-grid">
        <section>
          <h2>Words to know</h2>
          <dl className="terms">
            {terms.map((t) => (
              <div key={t.term}>
                <dt>{t.term}</dt>
                <dd>
                  <Text>{t.meaning}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <div>
          <section>
            <h2>Key rules</h2>
            <ul>
              {rules.map((r) => (
                <li key={r}>
                  <Text>{r}</Text>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Problems and fixes</h2>
            <dl className="terms">
              {problems.map((p) => (
                <div key={p.problem}>
                  <dt>{p.problem}</dt>
                  <dd>
                    <Text>{p.fix}</Text>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section>
        <h2>Side by side</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <td />
                <th scope="col">pi</th>
                <th scope="col">OpenCode</th>
                <th scope="col">Codex</th>
              </tr>
            </thead>
            <tbody>
              {compare.map((row) => (
                <tr key={row.what}>
                  <th scope="row">{row.what}</th>
                  <td>{row.pi}</td>
                  <td>{row.opencode}</td>
                  <td>{row.codex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
