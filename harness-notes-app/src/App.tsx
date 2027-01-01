import React, { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useTheme } from "./lib/theme";
import CategoryPage from "./pages/CategoryPage";
import { CheatsheetIndex, CheatsheetPage } from "./pages/Cheatsheets";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import PostPage from "./pages/PostPage";

export default function App() {
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const heading = document.querySelector("h1")?.textContent;
    document.title = pathname === "/" || !heading ? "Harness Notes" : `${heading} · Harness Notes`;
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-name">
          Harness Notes
        </Link>
        <nav>
          <NavLink to="/" end>
            Posts
          </NavLink>
          <NavLink to="/cheatsheets">Cheatsheets</NavLink>
          <button className="icon" onClick={toggle} aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/post/:slug" element={<PostPage />} />
        <Route path="/cheatsheets" element={<CheatsheetIndex />} />
        <Route path="/cheatsheet/:slug" element={<CheatsheetPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
