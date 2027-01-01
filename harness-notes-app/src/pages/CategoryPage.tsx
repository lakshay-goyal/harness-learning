import React from "react";
import { Link, useParams } from "react-router-dom";
import { PostList } from "../components/PostList";
import { categories, entriesIn } from "../lib/blog";
import NotFound from "./NotFound";

export default function CategoryPage() {
  const { slug = "" } = useParams();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return <NotFound />;
  return (
    <main>
      <header className="intro">
        <h1>{category.title}</h1>
        <p>{category.summary}</p>
        <Link to={`/cheatsheet/${slug}`}>Open the cheatsheet</Link>
      </header>
      <PostList items={entriesIn(slug)} />
    </main>
  );
}
