import React, { useState } from "react";
import { Play, RotateCcw, ThermometerSun, Zap } from "lucide-react";
import { LabButton, LabShell, Toggle } from "./LabShell";

const STABLE = 5000;
const FRESH = 500;
const INPUT_PRICE = 3 / 1_000_000;
const CACHED_PRICE = 0.3 / 1_000_000;

export function CacheLab() {
  const [stable, setStable] = useState(true);
  const [date, setDate] = useState(false);
  const [warm, setWarm] = useState(false);
  const [visible, setVisible] = useState(0);
  const [running, setRunning] = useState(false);

  const results = Array.from({ length: 4 }, (_, i) => {
    let cached = 0;
    if (stable && !date && i > 0) cached = STABLE;
    if (i === 3 && !warm) cached = 0; // an idle gap lets the cache expire
    const freshTokens = STABLE + FRESH - cached;
    const cost = cached * CACHED_PRICE + freshTokens * INPUT_PRICE;
    return { turn: i + 1, cached, fresh: freshTokens, cost, idle: i === 3 && !warm };
  });

  const shown = results.slice(0, visible);
  const totalCost = shown.reduce((a, r) => a + r.cost, 0);
  const worstCost = Math.max(1, visible) * (STABLE + FRESH) * INPUT_PRICE;
  const saved = worstCost - totalCost;
  const hitRate =
    visible === 0
      ? 0
      : Math.round((shown.reduce((a, r) => a + r.cached, 0) / (visible * (STABLE + FRESH))) * 100);

  const run = () => {
    setVisible(0);
    setRunning(true);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setVisible(i);
      if (i >= 4) {
        clearInterval(id);
        setRunning(false);
      }
    }, 420);
  };

  const reset = () => {
    setVisible(0);
    setRunning(false);
  };

  return (
    <LabShell
      stage="caching"
      title="See what a stable prefix is worth"
      intro="Providers charge much less for tokens they have already seen. Run four requests, then break the prefix or let the cache go cold and watch the bill change."
      badge="Cost simulator"
      note="These numbers are illustrative, not a price list. The shape is the lesson: repeated stable tokens are roughly ten times cheaper than fresh ones."
    >
      <div className="cache-lab">
        <div className="cache-toggles">
          <Toggle checked={stable} onChange={(v) => { setStable(v); reset(); }} label="Keep the prompt prefix byte-stable" />
          <Toggle checked={date} onChange={(v) => { setDate(v); reset(); }} label="Put today's date in the prefix" />
          <Toggle checked={warm} onChange={(v) => { setWarm(v); reset(); }} label="Keep the cache warm during idle time" />
        </div>

        <div className="cache-chart">
          <div className="cache-chart-head">
            <span>Cost per request</span>
            <span className="cache-legend">
              <i className="cache-cached" /> cached (0.1×) <i className="cache-fresh" /> fresh (1×)
            </span>
          </div>
          {results.map((r, i) => {
            const shown = i < visible;
            const max = STABLE + FRESH;
            return (
              <div key={r.turn} className={`cache-row ${shown ? "shown" : ""}`}>
                <span className="cache-turn">Turn {r.turn}</span>
                <span className="cache-bar">
                  {shown ? (
                    <>
                      <span className="cache-seg cached" style={{ width: `${(r.cached / max) * 100}%` }}>
                        {r.cached > 0 ? `${(r.cached / 1000).toFixed(1)}k cached` : ""}
                      </span>
                      <span className="cache-seg fresh" style={{ width: `${(r.fresh / max) * 100}%` }}>
                        {(r.fresh / 1000).toFixed(1)}k fresh
                      </span>
                    </>
                  ) : (
                    <span className="cache-placeholder">waiting to run…</span>
                  )}
                </span>
                <span className="cache-cost">{shown ? `$${r.cost.toFixed(4)}` : "—"}</span>
                {shown && r.idle && <span className="cache-expired">expired</span>}
              </div>
            );
          })}
        </div>

        <div className="cache-summary">
          <div className="cache-stat">
            <span>Total bill</span>
            <strong>${totalCost.toFixed(4)}</strong>
            <small>vs ${worstCost.toFixed(4)} with no cache</small>
          </div>
          <div className="cache-stat">
            <span>Saved</span>
            <strong className="good">${saved.toFixed(4)}</strong>
            <small>{visible ? Math.round((saved / worstCost) * 100) : 0}% cheaper</small>
          </div>
          <div className="cache-stat">
            <span>Cache hit rate</span>
            <strong>{hitRate}%</strong>
            <small>of all prompt tokens</small>
          </div>
          <div className="cache-actions">
            <LabButton tone="primary" onClick={run} disabled={running}>
              <Play size={14} /> {running ? "Running…" : "Run 4 turns"}
            </LabButton>
            <LabButton onClick={reset}>
              <RotateCcw size={14} /> Reset
            </LabButton>
          </div>
        </div>

        <div className={`cache-insight ${stable && !date ? "good" : "bad"}`}>
          {stable && !date ? <Zap size={16} /> : <ThermometerSun size={16} />}
          <p>
            {stable && !date
              ? "The prefix is stable, so turns 2 and 3 reuse almost everything. Turn 4 goes cold only because the session sat idle."
              : date
              ? "A date near the top changes the prefix. Every request is billed as fresh, even if only one word changed."
              : "With a changing prefix there is nothing safe to reuse. Every turn pays full price."}
          </p>
        </div>
      </div>
    </LabShell>
  );
}
