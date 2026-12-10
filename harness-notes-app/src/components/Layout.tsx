import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Boxes,
  ChevronRight,
  Columns3,
  GraduationCap,
  Lightbulb,
  Shapes,
  SpellCheck,
  Command,
  GitBranch,
  Home,
  Layers,
  Menu,
  Moon,
  Network,
  Scale,
  Search,
  Shield,
  Sun,
  Wrench,
  X
} from "lucide-react";
import { useTheme } from "../lib/theme";
import { foundationBySlug, insightBySlug } from "../lib/content";
import {
  concepts,
  failures,
  tradeoffs,
  conceptBySlug,
  harnessBySlug,
  searchAll,
  stageBySlug,
  stages,
  titleCase,
  tradeoffBySlug,
  failureBySlug
} from "../lib/data";
import type { SearchHit } from "./SearchPalette";
import { SearchPalette } from "./SearchPalette";

const stageIcon: Record<string, React.ReactNode> = {
  loop: <GitBranch size={15} />,
  "model-interface": <Network size={15} />,
  tools: <Wrench size={15} />,
  prompting: <BookOpen size={15} />,
  context: <Layers size={15} />,
  caching: <Boxes size={15} />,
  safety: <Shield size={15} />,
  state: <Command size={15} />,
  subagents: <GitBranch size={15} />,
  platform: <Boxes size={15} />
};

function useBreadcrumbs() {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);
  const crumbs: { label: string; to?: string }[] = [{ label: "Overview", to: "/" }];
  if (!parts.length) return crumbs;
  const [first, second] = parts;
  if (first === "stage" && second) {
    crumbs.push({ label: "Stages", to: "/stages" }, { label: stageBySlug.get(second)?.title || second });
  } else if (first === "concept" && second) {
    const c = conceptBySlug.get(second);
    crumbs.push(
      { label: "Stages", to: "/stages" },
      { label: c ? stageBySlug.get(c.stage)?.title || c.stage : "Concept", to: c ? `/stage/${c.stage}` : undefined },
      { label: c ? titleCase(c.name) : second }
    );
  } else if (first === "harness" && second) {
    crumbs.push({ label: "Harnesses", to: "/harnesses" }, { label: harnessBySlug.get(second)?.name || second });
  } else if (first === "failure" && second) {
    crumbs.push({ label: "Failure library", to: "/failures" }, { label: failureBySlug.get(second) ? titleCase(failureBySlug.get(second)!.name) : second });
  } else if (first === "tradeoff" && second) {
    crumbs.push({ label: "Tradeoffs", to: "/tradeoffs" }, { label: tradeoffBySlug.get(second) ? titleCase(tradeoffBySlug.get(second)!.name) : second });
  } else if (first === "learn" && second) {
    crumbs.push({ label: "Learn the basics", to: "/learn" }, { label: foundationBySlug.get(second)?.title || second });
  } else if (first === "insights" && second) {
    crumbs.push({ label: "Deep dives", to: "/insights" }, { label: insightBySlug.get(second)?.title || second });
  } else {
    const labels: Record<string, string> = {
      learn: "Learn the basics",
      insights: "Deep dives",
      glossary: "Glossary",
      compare: "Compare harnesses",
      legend: "Picture dictionary",
      stages: "Stages",
      harnesses: "Harnesses",
      failures: "Failure library",
      tradeoffs: "Tradeoffs",
      absences: "Deliberate absences",
      graph: "Concept map",
      about: "About this atlas"
    };
    crumbs.push({ label: labels[first] || first });
  }
  return crumbs;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { theme, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const crumbs = useBreadcrumbs();

  useEffect(() => {
    setMobileOpen(false);
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    document.title =
      crumbs.length > 1
        ? `${crumbs[crumbs.length - 1].label} · Harness Atlas`
        : "Harness Atlas — a visual field guide to coding agents";
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onSearchPick = (hit: SearchHit) => {
    setSearchOpen(false);
    navigate(hit.to);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="sidebar-head">
          <Link to="/" className="brand" aria-label="Harness Atlas home">
            <span className="brand-mark">
              <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
                <path d="M32 5 59 20 32 35 5 20Z" fill="currentColor" opacity="0.95" />
                <path d="M5 20v25l27 14V35Z" fill="currentColor" opacity="0.62" />
                <path d="M59 20v25L32 59V35Z" fill="currentColor" opacity="0.38" />
              </svg>
            </span>
            <span className="brand-text">
              <strong>Harness Atlas</strong>
              <small>visual field guide</small>
            </span>
          </Link>
          <button className="icon-btn mobile-only" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <button className="search-trigger" onClick={() => setSearchOpen(true)}>
          <Search size={15} />
          <span>Search the atlas</span>
          <kbd>
            <span className="desktop-only">⌘</span>K
          </kbd>
        </button>

        <nav className="side-nav">
          <div className="side-section">
            <div className="side-label">Start here</div>
            <Link to="/" className={`side-link ${location.pathname === "/" ? "active" : ""}`}>
              <Home size={15} />
              Overview
            </Link>
            <Link to="/learn" className={`side-link ${location.pathname.startsWith("/learn") ? "active" : ""}`}>
              <GraduationCap size={15} />
              Learn the basics
            </Link>
            <Link to="/stages" className={`side-link ${location.pathname === "/stages" ? "active" : ""}`}>
              <Layers size={15} />
              All ten stages
            </Link>
          </div>

          <div className="side-section stage-section">
            <div className="side-label">The ten stages</div>
            {stages.map((s) => (
              <Link
                key={s.slug}
                to={`/stage/${s.slug}`}
                className={`side-link stage-link ${location.pathname === `/stage/${s.slug}` ? "active" : ""}`}
              >
                <span className="stage-num">{String(s.index).padStart(2, "0")}</span>
                <span className="stage-side-title">{s.title}</span>
                <span className="stage-count">{s.conceptCount}</span>
              </Link>
            ))}
          </div>

          <div className="side-section">
            <div className="side-label">Reference</div>
            <Link to="/harnesses" className={`side-link ${location.pathname.startsWith("/harness") ? "active" : ""}`}>
              <Boxes size={15} />
              Harnesses
            </Link>
            <Link to="/compare" className={`side-link ${location.pathname === "/compare" ? "active" : ""}`}>
              <Columns3 size={15} />
              Compare harnesses
            </Link>
            <Link to="/insights" className={`side-link ${location.pathname.startsWith("/insights") ? "active" : ""}`}>
              <Lightbulb size={15} />
              Deep dives
            </Link>
            <Link to="/glossary" className={`side-link ${location.pathname === "/glossary" ? "active" : ""}`}>
              <SpellCheck size={15} />
              Glossary
            </Link>
            <Link to="/legend" className={`side-link ${location.pathname === "/legend" ? "active" : ""}`}>
              <Shapes size={15} />
              Picture dictionary
            </Link>
            <Link to="/failures" className={`side-link ${location.pathname.startsWith("/failure") ? "active" : ""}`}>
              <AlertTriangle size={15} />
              Failure library
              <span className="side-count">{failures.length}</span>
            </Link>
            <Link to="/tradeoffs" className={`side-link ${location.pathname.startsWith("/tradeoff") ? "active" : ""}`}>
              <Scale size={15} />
              Tradeoffs
              <span className="side-count">{tradeoffs.length}</span>
            </Link>
            <Link to="/absences" className={`side-link ${location.pathname === "/absences" ? "active" : ""}`}>
              <Shield size={15} />
              Deliberate absences
            </Link>
            <Link to="/graph" className={`side-link ${location.pathname === "/graph" ? "active" : ""}`}>
              <Network size={15} />
              Concept map
            </Link>
            <Link to="/about" className={`side-link ${location.pathname === "/about" ? "active" : ""}`}>
              <BookOpen size={15} />
              About the atlas
            </Link>
          </div>
        </nav>

        <div className="sidebar-foot">
          <div className="foot-row">
            <span className="foot-dot" />
            <span>{stages.length} stages · {concepts.length} concepts</span>
          </div>
          <p>Built from source and git history. Read-only study.</p>
        </div>
      </aside>

      {mobileOpen && <div className="sidebar-scrim" onClick={() => setMobileOpen(false)} />}

      <div className="main-column">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={19} />
          </button>
          <div className="crumbs">
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight size={13} className="crumb-sep" />}
                {c.to ? (
                  <Link to={c.to} className="crumb">
                    {c.label}
                  </Link>
                ) : (
                  <span className="crumb current">{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="topbar-actions">
            <button className="search-top" onClick={() => setSearchOpen(true)}>
              <Search size={15} />
              <span className="desktop-only">Search</span>
              <kbd>⌘K</kbd>
            </button>
            <button className="theme-toggle" onClick={toggle} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
              <span className={`theme-knob ${theme}`}>{theme === "light" ? <Sun size={13} /> : <Moon size={13} />}</span>
              <span className="theme-label">{theme === "light" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </header>

        <main className="main-content">{children}</main>

        <footer className="site-footer">
          <div>
            <strong>Harness Atlas</strong> — a beginner-friendly field guide built from the notes in this vault.
          </div>
          <div className="footer-links">
            <Link to="/about">How to read this</Link>
            <Link to="/graph">Concept map</Link>
            <Link to="/failures">Failure library</Link>
          </div>
        </footer>
      </div>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} onPick={onSearchPick} />
    </div>
  );
}
