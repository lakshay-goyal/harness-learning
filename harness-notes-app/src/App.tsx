import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/Layout";
import Home from "./pages/Home";
import { StageIndex } from "./pages/StageIndex";
import StagePage from "./pages/StagePage";
import ConceptPage from "./pages/ConceptPage";
import Harnesses from "./pages/Harnesses";
import HarnessPage from "./pages/HarnessPage";
import Failures from "./pages/Failures";
import FailureDetail from "./pages/FailureDetail";
import { Tradeoffs, TradeoffDetail } from "./pages/Tradeoffs";
import Absences from "./pages/Absences";
import Graph from "./pages/Graph";
import About from "./pages/About";
import { Compare, Glossary, InsightsIndex, LearnIndex, TopicPage } from "./pages/LearnPages";
import Legend from "./pages/Legend";

function NotFound() {
  return (
    <div className="page not-found">
      <div className="not-found-code">404</div>
      <h1>That page is not in the atlas</h1>
      <p>The link may be from an older note. Start from the map and follow the concepts.</p>
      <div className="hero-ctas">
        <Link to="/" className="btn primary">Back to overview</Link>
        <Link to="/stages" className="btn ghost">Browse stages</Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stages" element={<StageIndex />} />
        <Route path="/stage/:slug" element={<StagePage />} />
        <Route path="/concept/:slug" element={<ConceptPage />} />
        <Route path="/harnesses" element={<Harnesses />} />
        <Route path="/harness/:slug" element={<HarnessPage />} />
        <Route path="/failures" element={<Failures />} />
        <Route path="/failure/:slug" element={<FailureDetail />} />
        <Route path="/tradeoffs" element={<Tradeoffs />} />
        <Route path="/tradeoff/:slug" element={<TradeoffDetail />} />
        <Route path="/absences" element={<Absences />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/about" element={<About />} />
        <Route path="/legend" element={<Legend />} />
        <Route path="/learn" element={<LearnIndex />} />
        <Route path="/learn/:slug" element={<TopicPage kind="learn" />} />
        <Route path="/insights" element={<InsightsIndex />} />
        <Route path="/insights/:slug" element={<TopicPage kind="insights" />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}
