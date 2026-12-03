"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  RotateCcw,
  Copy,
  Check,
  Share2,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  BookOpen,
  Info,
  ArrowRight,
  Trash2,
  Plus,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ToolIcon } from "./ToolIcon";
import { getToolBySlug, getRelatedTools } from "@/lib/tools/registry";
import { formatINR } from "@/lib/tools/helpers";

interface WatchlistEntry {
  id: string;
  name: string;
  issuePrice: number;
  lotSize: number;
  oneLotCost: number;
}

interface ToolPageLayoutProps {
  slug: string;
}

export function ToolPageLayout({ slug }: ToolPageLayoutProps) {
  const router = useRouter();
  const tool = getToolBySlug(slug);
  if (!tool) return null;

  const relatedTools = useMemo(() => getRelatedTools(tool), [tool]);

  // Build defaults map
  const defaults = useMemo(() => {
    const map: Record<string, string | number> = {};
    for (const f of tool.inputsSchema) {
      map[f.key] = f.defaultValue;
    }
    return map;
  }, [tool]);

  const [inputs, setInputs] = useState<Record<string, string | number>>(defaults);
  const [hydrated, setHydrated] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [, setClockTick] = useState(0);

  // Special state for Watchlist Builder
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [watchName, setWatchName] = useState("Sample IPO");

  // Load URL query params or localStorage after mount (SSR-safe)
  useEffect(() => {
    const next = { ...defaults };
    let loadedFromUrl = false;

    try {
      const params = new URLSearchParams(window.location.search);
      for (const f of tool.inputsSchema) {
        const val = params.get(f.key);
        if (val !== null) {
          next[f.key] = val;
          loadedFromUrl = true;
        }
      }
    } catch {
      // ignore URL parse issues
    }

    if (!loadedFromUrl) {
      try {
        const saved = localStorage.getItem(`ipo_tool_inputs_${tool.slug}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object") {
            for (const f of tool.inputsSchema) {
              if (parsed[f.key] !== undefined) {
                next[f.key] = parsed[f.key];
              }
            }
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    if (tool.specialMode === "watchlist") {
      try {
        const savedList = localStorage.getItem("ipo_watchlist_items_v1");
        if (savedList) {
          const parsedList = JSON.parse(savedList);
          if (Array.isArray(parsedList)) setWatchlist(parsedList);
        }
      } catch {
        // ignore
      }
    }

    setInputs(next);
    setHydrated(true);
  }, [tool.slug, tool.inputsSchema, tool.specialMode, defaults]);

  // Persist inputs to localStorage on change after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(`ipo_tool_inputs_${tool.slug}`, JSON.stringify(inputs));
    } catch {
      // ignore quota/private mode errors
    }
  }, [inputs, hydrated, tool.slug]);

  // Live 1-second tick for Deadline Countdown
  useEffect(() => {
    if (tool.specialMode !== "countdown") return;
    const id = window.setInterval(() => {
      setClockTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tool.specialMode]);

  const result = useMemo(() => tool.calculate(inputs), [tool, inputs]);

  const handleInputChange = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setInputs(defaults);
    try {
      localStorage.removeItem(`ipo_tool_inputs_${tool.slug}`);
      const url = new URL(window.location.href);
      url.search = "";
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore
    }
  };

  const copyText = async (text: string, onDone: () => void) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      onDone();
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyResult = () => {
    if (!result.valid) return;
    const lines = [
      `${tool.title}`,
      `${result.primaryLabel}: ${result.primaryValue}`,
      result.primarySubtext ? result.primarySubtext : "",
      ...result.breakdown.map((b) => `- ${b.label}: ${b.value}`),
    ]
      .filter(Boolean)
      .join("\n");
    copyText(lines, () => {
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 2000);
    });
  };

  const handleShareLink = () => {
    try {
      const url = new URL(window.location.href);
      url.search = "";
      for (const f of tool.inputsSchema) {
        const val = inputs[f.key];
        if (val !== undefined && val !== "") {
          url.searchParams.set(f.key, String(val));
        }
      }
      copyText(url.toString(), () => {
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
      });
    } catch {
      // ignore
    }
  };

  const handleAddWatchlist = () => {
    const price = Number(inputs.issuePrice);
    const lot = Number(inputs.lotSize);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(lot) || lot <= 0) return;
    const nextItem: WatchlistEntry = {
      id: `${Date.now()}`,
      name: watchName.trim() || "Untitled IPO",
      issuePrice: price,
      lotSize: lot,
      oneLotCost: price * lot,
    };
    const updated = [nextItem, ...watchlist];
    setWatchlist(updated);
    setWatchName("");
    try {
      localStorage.setItem("ipo_watchlist_items_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleRemoveWatchlist = (id: string) => {
    const updated = watchlist.filter((w) => w.id !== id);
    setWatchlist(updated);
    try {
      localStorage.setItem("ipo_watchlist_items_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const toneTextClass = (tone?: "positive" | "negative" | "neutral" | "accent") => {
    if (tone === "positive") return "text-up";
    if (tone === "negative") return "text-dn";
    if (tone === "accent") return "text-accent";
    return "text-tx";
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 pb-20 space-y-8 print:py-2 print:space-y-4">
      {/* 1. Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-mut print:hidden">
        <Link href="/" className="hover:text-accent transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/tools" className="hover:text-accent transition-colors">
          Tools
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/tools?category=${encodeURIComponent(tool.category)}`}
          className="hover:text-accent transition-colors"
        >
          {tool.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-tx font-semibold truncate">{tool.title}</span>
      </nav>

      {/* 2. Hero */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-xs font-semibold text-accent">
            <ToolIcon name={tool.iconName} className="w-3.5 h-3.5" />
            {tool.category}
          </span>
          {tool.badges?.map((b) => (
            <span
              key={b}
              className="inline-flex items-center px-2.5 py-1 rounded-full bg-card2 border border-line text-xs font-semibold text-tx"
            >
              {b}
            </span>
          ))}
          <span className="text-xs text-mut ml-auto">
            Last reviewed: <time dateTime={tool.lastReviewed}>{tool.lastReviewed}</time>
          </span>
        </div>

        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl text-tx tracking-tightest leading-tight">
          {tool.title}
        </h1>
        <p className="text-sm sm:text-base text-mut max-w-3xl leading-relaxed">
          {tool.shortDescription}
        </p>

        {tool.manualDataNote && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-card2 border border-line text-xs text-tx/90">
            <Info className="w-4 h-4 text-accent shrink-0" />
            <span>{tool.manualDataNote}</span>
          </div>
        )}
      </header>

      {/* 3. Two-Column Calculator Card */}
      <section aria-label="Calculator">
        <Card variant="default" className="rounded-3xl p-5 sm:p-7 border-line shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left: Inputs */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h2 className="font-heading font-bold text-base sm:text-lg text-tx">
                  Enter Details
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-card2 hover:bg-line/60 border border-line text-xs font-semibold text-tx transition-colors print:hidden"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {tool.specialMode === "watchlist" && (
                <div className="space-y-1.5">
                  <label htmlFor="watch-ipo-name" className="block text-xs font-semibold text-tx">
                    IPO Name (for Watchlist)
                  </label>
                  <input
                    id="watch-ipo-name"
                    type="text"
                    value={watchName}
                    onChange={(e) => setWatchName(e.target.value)}
                    placeholder="e.g., Acme Tech IPO"
                    className="w-full rounded-btn bg-card2 border border-line px-3.5 py-2.5 text-base text-tx focus:border-accent transition-colors"
                  />
                </div>
              )}

              <div className="space-y-4">
                {tool.inputsSchema.map((field) => {
                  const err = result.errors?.[field.key];
                  const val = inputs[field.key] ?? "";
                  const inputId = `tool-input-${field.key}`;

                  return (
                    <div key={field.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor={inputId} className="text-xs font-semibold text-tx">
                          {field.label}
                          {field.optional && (
                            <span className="text-mut font-normal ml-1">(Optional)</span>
                          )}
                        </label>
                        {field.unit && (
                          <span className="text-xs font-medium text-mut">{field.unit}</span>
                        )}
                      </div>

                      {field.type === "select" && field.options ? (
                        <select
                          id={inputId}
                          value={String(val)}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          className={`w-full rounded-btn bg-card2 border px-3.5 py-2.5 text-base text-tx transition-colors ${
                            err ? "border-dn" : "border-line focus:border-accent"
                          }`}
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={inputId}
                          type={field.type === "date" ? "date" : field.type === "text" ? "text" : "number"}
                          value={String(val)}
                          min={field.min}
                          max={field.max}
                          step={field.step ?? (field.type === "number" ? "any" : undefined)}
                          placeholder={field.placeholder}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          className={`w-full rounded-btn bg-card2 border px-3.5 py-2.5 text-base text-tx tabular-nums transition-colors ${
                            err ? "border-dn" : "border-line focus:border-accent"
                          }`}
                        />
                      )}

                      {err ? (
                        <p className="text-xs text-dn font-medium" role="alert">
                          {err}
                        </p>
                      ) : (
                        field.helperText && (
                          <p className="text-xs text-mut leading-snug">{field.helperText}</p>
                        )
                      )}
                    </div>
                  );
                })}
              </div>

              {tool.specialMode === "watchlist" && (
                <button
                  type="button"
                  onClick={handleAddWatchlist}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-btn bg-accent hover:opacity-95 text-accent-foreground font-heading font-bold text-sm transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                  Save to My Watchlist
                </button>
              )}
            </div>

            {/* Right: Live Results */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5 lg:border-l lg:border-line lg:pl-8">
              {!result.valid ? (
                <div className="rounded-2xl bg-card2 border border-line p-6 text-center space-y-2 my-auto">
                  <AlertTriangle className="w-7 h-7 text-dn mx-auto" />
                  <h3 className="font-heading font-bold text-base text-tx">
                    Fix Input Errors to View Results
                  </h3>
                  <p className="text-xs text-mut">
                    Please enter valid values in the highlighted fields on the left.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Primary Highlighted Result */}
                  <div className="rounded-2xl bg-card2 border border-line p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-mut uppercase tracking-wider">
                          {result.primaryLabel}
                        </p>
                        <p
                          className={`font-heading font-extrabold text-2xl sm:text-4xl mt-1 tabular-nums ${toneTextClass(
                            result.primaryTone
                          )}`}
                        >
                          {result.primaryValue}
                        </p>
                        {result.primarySubtext && (
                          <p className="text-xs sm:text-sm text-tx/85 mt-1.5 leading-relaxed">
                            {result.primarySubtext}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Secondary Metric Cards */}
                  {result.secondaryMetrics.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {result.secondaryMetrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-2xl bg-card border border-line p-3.5 flex flex-col justify-between"
                        >
                          <span className="text-xs text-mut font-medium">{m.label}</span>
                          <span
                            className={`font-heading font-bold text-base mt-1 tabular-nums ${toneTextClass(
                              m.tone
                            )}`}
                          >
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Optional Lightweight SVG Bar Visualization */}
                  {result.chartBars && result.chartBars.length > 0 && (
                    <div className="rounded-2xl bg-card border border-line p-4 space-y-3">
                      <p className="text-xs font-semibold text-mut uppercase tracking-wider">
                        Visual Comparison
                      </p>
                      <div className="space-y-2.5">
                        {(() => {
                          const maxVal = Math.max(...result.chartBars.map((b) => Math.max(0, b.value)), 1);
                          return result.chartBars.map((bar) => {
                            const pct = Math.min(100, Math.max(4, (Math.max(0, bar.value) / maxVal) * 100));
                            const fill =
                              bar.color === "up"
                                ? "bg-up"
                                : bar.color === "dn"
                                ? "bg-dn"
                                : bar.color === "accent"
                                ? "bg-accent"
                                : "bg-mut/50";
                            return (
                              <div key={bar.label} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-tx">{bar.label}</span>
                                  <span className="font-heading font-semibold text-tx tabular-nums">
                                    {bar.display}
                                  </span>
                                </div>
                                <div className="w-full h-2.5 rounded-full bg-card2 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${fill} transition-all duration-300`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Step-by-Step Breakdown Table */}
                  {result.breakdown.length > 0 && (
                    <div className="rounded-2xl border border-line overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-card2 border-b border-line">
                            <th className="py-2.5 px-4 text-xs font-semibold text-mut uppercase tracking-wider">
                              Breakdown Item
                            </th>
                            <th className="py-2.5 px-4 text-xs font-semibold text-mut uppercase tracking-wider text-right">
                              Value
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line text-xs sm:text-sm">
                          {result.breakdown.map((row, idx) => (
                            <tr key={idx} className="bg-card hover:bg-card2/40 transition-colors">
                              <td className="py-2.5 px-4 text-tx/90">
                                <span className="font-medium">{row.label}</span>
                                {row.subtext && (
                                  <span className="block text-xs text-mut mt-0.5">{row.subtext}</span>
                                )}
                              </td>
                              <td
                                className={`py-2.5 px-4 text-right font-heading font-semibold tabular-nums ${
                                  row.highlight === "positive"
                                    ? "text-up"
                                    : row.highlight === "negative"
                                    ? "text-dn"
                                    : "text-tx"
                                }`}
                              >
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Saved Watchlist Table (Watchlist Mode) */}
                  {tool.specialMode === "watchlist" && (
                    <div className="rounded-2xl border border-line p-4 space-y-3 bg-card">
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading font-bold text-sm text-tx">
                          Saved Watchlist ({watchlist.length})
                        </h3>
                        <span className="text-xs text-mut">
                          Total 1-Lot Capital:{" "}
                          <strong className="text-tx">
                            {formatINR(watchlist.reduce((acc, w) => acc + w.oneLotCost, 0))}
                          </strong>
                        </span>
                      </div>
                      {watchlist.length === 0 ? (
                        <p className="text-xs text-mut">
                          No IPOs saved yet. Enter an IPO name, price, and lot size, then click Save.
                        </p>
                      ) : (
                        <div className="divide-y divide-line">
                          {watchlist.map((item) => (
                            <div
                              key={item.id}
                              className="py-2 flex items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-tx">{item.name}</p>
                                <p className="text-mut">
                                  {formatINR(item.issuePrice)} × {item.lotSize} shares
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-heading font-bold text-tx tabular-nums">
                                  {formatINR(item.oneLotCost)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveWatchlist(item.id)}
                                  aria-label={`Remove ${item.name}`}
                                  className="p-1.5 rounded-lg text-mut hover:text-dn hover:bg-dn/10 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Warnings / Assumptions */}
                  {result.warnings && result.warnings.length > 0 && (
                    <div className="rounded-2xl bg-card2 border border-line p-3.5 space-y-1.5">
                      {result.warnings.map((w, i) => (
                        <p key={i} className="text-xs text-mut flex items-start gap-2 leading-relaxed">
                          <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line print:hidden">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  disabled={!result.valid}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-card2 hover:bg-line/60 border border-line text-xs font-semibold text-tx disabled:opacity-50 transition-colors"
                >
                  {copiedResult ? <Check className="w-3.5 h-3.5 text-up" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedResult ? "Copied" : "Copy Result"}
                </button>

                <button
                  type="button"
                  onClick={handleShareLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-card2 hover:bg-line/60 border border-line text-xs font-semibold text-tx transition-colors"
                >
                  {copiedShare ? <Check className="w-3.5 h-3.5 text-up" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copiedShare ? "Link Copied" : "Share Link"}
                </button>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. How It Is Calculated & Worked Example */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="default" className="rounded-3xl p-5 sm:p-6 border-line space-y-4">
          <h2 className="font-heading font-bold text-lg text-tx flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent" />
            How It Is Calculated
          </h2>
          <div className="rounded-2xl bg-card2 border border-line p-4 font-mono text-xs sm:text-sm text-tx overflow-x-auto">
            {tool.formulaExplanation.formula}
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-mut">
            {tool.formulaExplanation.variables.map((v) => (
              <li key={v.symbol} className="flex items-start gap-2">
                <span className="font-semibold text-tx shrink-0">{v.symbol}:</span>
                <span>{v.meaning}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card variant="default" className="rounded-3xl p-5 sm:p-6 border-line space-y-4">
          <h2 className="font-heading font-bold text-lg text-tx">
            Worked Example
          </h2>
          <p className="text-xs sm:text-sm text-tx/90 leading-relaxed">
            {tool.workedExample.scenario}
          </p>
          <div className="flex flex-wrap gap-2">
            {tool.workedExample.inputsSummary.map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-card2 border border-line text-xs font-medium text-tx"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="rounded-2xl bg-up/5 border border-up/20 p-4 text-xs sm:text-sm font-medium text-tx">
            {tool.workedExample.resultSummary}
          </div>
        </Card>
      </section>

      {/* 5. How to Read & Common Mistakes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card variant="default" className="rounded-3xl p-5 sm:p-6 border-line space-y-3">
          <h2 className="font-heading font-bold text-lg text-tx">
            How to Read the Result
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-mut leading-relaxed">
            {tool.howToRead.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-up mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card variant="default" className="rounded-3xl p-5 sm:p-6 border-line space-y-3">
          <h2 className="font-heading font-bold text-lg text-tx">
            Common Mistakes to Avoid
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-mut leading-relaxed">
            {tool.commonMistakes.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-dn mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* 6. FAQ Accordion */}
      <section className="space-y-4">
        <h2 className="font-heading font-bold text-xl text-tx flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-accent" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5">
          {tool.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={idx} variant="default" className="rounded-2xl border-line overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-4 text-left font-heading font-semibold text-sm sm:text-base text-tx hover:text-accent transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-mut transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-mut leading-relaxed border-t border-line/60 pt-3">
                    {faq.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* 7. Related Tools */}
      <section className="space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading font-bold text-xl text-tx">Related IPO Tools</h2>
          <Link
            href={`/tools?category=${encodeURIComponent(tool.category)}`}
            className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
          >
            View all in {tool.category}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedTools.map((rel) => (
            <Link
              key={rel.slug}
              href={`/tools/${rel.slug}`}
              prefetch={true}
              onMouseEnter={() => router.prefetch(`/tools/${rel.slug}`)}
              onFocus={() => router.prefetch(`/tools/${rel.slug}`)}
              className="group active:scale-[0.99] transition-transform"
            >
              <Card variant="interactive" className="h-full p-4 rounded-2xl flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                    <ToolIcon name={rel.iconName} className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading font-bold text-sm text-tx group-hover:text-accent transition-colors">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-mut line-clamp-2">{rel.shortDescription}</p>
                </div>
                <span className="mt-3 text-xs font-semibold text-accent inline-flex items-center gap-1">
                  Open Tool <ArrowRight className="w-3 h-3" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Disclaimer */}
      <footer className="rounded-2xl bg-card2 border border-line p-4 text-xs text-mut leading-relaxed">
        <strong className="text-tx">Educational Disclaimer:</strong> All calculations, tax estimates, and
        allotment odds on this page are for educational and informational purposes only and do not constitute
        SEBI-registered investment, tax, or financial advice. Always verify final issue terms, lot sizes, and
        charges against the official RHP, NSE/BSE circulars, and your broker tariff sheet before investing.
      </footer>
    </div>
  );
}
