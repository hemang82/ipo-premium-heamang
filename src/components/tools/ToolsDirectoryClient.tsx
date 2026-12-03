"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ArrowRight, X, Calculator } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ToolIcon } from "./ToolIcon";
import { TOOLS_REGISTRY, TOOL_CATEGORIES } from "@/lib/tools/registry";
import { ToolCategory } from "@/lib/tools/types";

export function ToolsDirectoryClient() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<"All" | ToolCategory>("All");
  const [query, setQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Sync URL query params on mount (?category=...&q=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("category");
      const q = params.get("q");
      if (cat && TOOL_CATEGORIES.includes(cat as "All" | ToolCategory)) {
        setSelectedCategory(cat as "All" | ToolCategory);
      }
      if (q) setQuery(q);
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Update URL when filters change
  useEffect(() => {
    if (!hydrated) return;
    try {
      const url = new URL(window.location.href);
      if (selectedCategory !== "All") url.searchParams.set("category", selectedCategory);
      else url.searchParams.delete("category");

      if (query.trim()) url.searchParams.set("q", query.trim());
      else url.searchParams.delete("q");

      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore
    }
  }, [selectedCategory, query, hydrated]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: TOOLS_REGISTRY.length };
    for (const cat of TOOL_CATEGORIES) {
      if (cat !== "All") {
        counts[cat] = TOOLS_REGISTRY.filter((t) => t.category === cat).length;
      }
    }
    return counts;
  }, []);

  const mostUsedTools = useMemo(
    () => TOOLS_REGISTRY.filter((t) => t.badges?.includes("Most Used")).slice(0, 6),
    []
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((t) => {
      const matchesCat = selectedCategory === "All" || t.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-20 space-y-8">
      {/* Hero */}
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-xs font-semibold text-accent">
          <Calculator className="w-3.5 h-3.5" />
          <span>{TOOLS_REGISTRY.length} Free Offline IPO Calculators &amp; Utilities</span>
        </div>
        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-tx tracking-tightest leading-tight">
          IPO Calculators &amp; Investor Tools
        </h1>
        <p className="text-sm sm:text-base text-mut leading-relaxed">
          Accurate, browser-only Indian IPO calculators for lot sizing, allotment odds, net listing P/L,
          capital gains tax, SME eligibility, and RHP valuation checks.
        </p>
      </header>

      {/* Most Used Strip */}
      <section aria-label="Most Used Tools" className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <h2 className="font-heading font-bold text-sm uppercase tracking-wider text-mut">
            Most Used Tools
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {mostUsedTools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              prefetch={true}
              onMouseEnter={() => router.prefetch(`/tools/${tool.slug}`)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-card border border-line hover:border-accent text-xs font-semibold text-tx hover:text-accent active:scale-[0.98] transition-all"
            >
              <ToolIcon name={tool.iconName} className="w-3.5 h-3.5 text-accent" />
              <span>{tool.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Search & Category Filters */}
      <section aria-label="Filter Tools" className="space-y-4">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-mut absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IPO calculators (e.g., lot size, STCG tax, HNI, SME, P/E)..."
            aria-label="Search IPO calculators"
            className="w-full rounded-btn bg-card border border-line pl-10 pr-10 py-3 text-base text-tx focus:border-accent transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-mut hover:text-tx"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tool Categories">
          {TOOL_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-accent text-accent-foreground border-accent"
                    : "bg-card text-tx border-line hover:border-accent/50"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    active ? "bg-white/20 text-white" : "bg-card2 text-mut"
                  }`}
                >
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Grid / Skeleton / Empty State */}
      {!hydrated ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 rounded-3xl bg-card border border-line animate-pulse p-5"
            />
          ))}
        </div>
      ) : filteredTools.length === 0 ? (
        <Card variant="default" className="rounded-3xl p-10 text-center space-y-3">
          <p className="font-heading font-bold text-lg text-tx">No matching tools found</p>
          <p className="text-sm text-mut">
            Try clearing your search or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-accent text-accent-foreground text-xs font-bold"
          >
            Reset Filters
          </button>
        </Card>
      ) : (
        <div className="space-y-10">
          {TOOL_CATEGORIES.filter(
            (cat): cat is ToolCategory =>
              cat !== "All" && (selectedCategory === "All" || selectedCategory === cat)
          ).map((cat) => {
            const catTools = filteredTools.filter((t) => t.category === cat);
            if (catTools.length === 0) return null;

            return (
              <section key={cat} aria-label={cat} className="space-y-4">
                {/* Small Category Header */}
                <div className="flex items-center justify-between border-b border-line pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-heading font-bold text-sm sm:text-base uppercase tracking-wider text-tx">
                      {cat}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-card2 border border-line text-xs font-semibold text-mut">
                      {catTools.length}
                    </span>
                  </div>
                  {selectedCategory === "All" && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
                    >
                      Only {cat}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Tools Grid for this Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {catTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      prefetch={true}
                      onMouseEnter={() => router.prefetch(`/tools/${tool.slug}`)}
                      onFocus={() => router.prefetch(`/tools/${tool.slug}`)}
                      className="group active:scale-[0.99] transition-transform"
                    >
                      <Card
                        variant="interactive"
                        className="h-full rounded-3xl p-5 sm:p-6 flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="w-11 h-11 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                              <ToolIcon name={tool.iconName} className="w-5 h-5" />
                            </div>
                            <div className="flex flex-wrap gap-1.5 justify-end">
                              {tool.badges?.map((b) => (
                                <span
                                  key={b}
                                  className="px-2.5 py-0.5 rounded-full bg-card2 border border-line text-[11px] font-semibold text-accent"
                                >
                                  {b}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-heading font-bold text-base sm:text-lg text-tx group-hover:text-accent transition-colors leading-snug">
                              {tool.title}
                            </h3>
                          </div>

                          <p className="text-xs sm:text-sm text-mut leading-relaxed line-clamp-2">
                            {tool.shortDescription}
                          </p>
                        </div>

                        <div className="mt-5 pt-3.5 border-t border-line/60 flex items-center justify-between text-xs font-bold text-tx group-hover:text-accent transition-colors">
                          <span>Open Calculator</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
