import React from "react";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import type { Entry } from "../lib/blog";
import { useProgress } from "../lib/progress";
import { Thumb } from "./scene/Illustration";

export function PostList({ items, showCategory = false }: { items: Entry[]; showCategory?: boolean }) {
  const { read } = useProgress();
  return (
    <ul className="posts">
      {items.map(({ post, category, minutes }) => (
        <li key={post.slug}>
          <Link to={`/post/${post.slug}`}>
            <Thumb scene={post.scene} />
            <div>
              <h3>{post.title}</h3>
              <p>{post.summary}</p>
              <span className="meta">
                {showCategory && `${category.title} · `}
                {minutes} min
                {read.has(post.slug) && (
                  <span className="done">
                    <Check size={14} /> Read
                  </span>
                )}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
