import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main>
      <header className="intro">
        <h1>Page not found</h1>
        <p>This page does not exist, or it was merged into a shorter post.</p>
        <Link to="/">See all posts</Link>
      </header>
    </main>
  );
}
