"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, type ApiInsight } from "@/lib/api";
import { categoryImage, fmtDate } from "@/lib/live";
import { ArrowUpRightIcon, ChevronRightIcon, PulseIcon } from "@/components/icons";

function shortTitle(q: string): string {
  return q.length > 28 ? `${q.slice(0, 26)}...` : q;
}

const SENTIMENT_CLS: Record<string, string> = {
  bullish: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  bearish: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25",
  neutral: "bg-slate-500/10 text-mut border-line",
};

export function FeaturedCarousel() {
  const [items, setItems] = useState<ApiInsight[]>([]);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const load = () =>
      api<{ items: ApiInsight[] }>("/insights?per_page=6", { token: null })
        .then((r) => {
          if (r.items?.length) setItems(r.items);
          else throw new Error("empty");
        })
        .catch(() => {
          fetch("/api/news", { cache: "no-store" })
            .then((r) => r.json())
            .then((d: { items?: { title: string; summary: string; source: string; category: string; published: string }[] }) => {
              const news = (d.items || []).slice(0, 6);
              setItems(
                news.map((n, idx) => ({
                  id: `news-${idx}`,
                  title: n.title,
                  body: n.summary || `${n.source} live report covering ${n.category} developments across Kenya.`,
                  category: n.category === "Business" ? "Markets" : n.category === "Politics" ? "Macro" : "Trade",
                  kind: "commentary" as const,
                  sentiment: "neutral" as const,
                  related_commodity: null,
                  related_indicator: null,
                  sources: [n.source],
                  generated_by: "AI" as const,
                  created_at: n.published || new Date().toISOString(),
                }))
              );
            })
            .catch(() => {});
        });
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, []);

  const featured = useMemo(() => items.slice(0, 6), [items]);

  useEffect(() => {
    if (paused || featured.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % featured.length), 8000);
    return () => clearInterval(t);
  }, [paused, featured.length]);

  if (featured.length === 0) return null;
  const i = featured[idx % featured.length];
  const prev = featured[(idx - 1 + featured.length) % featured.length];
  const next = featured[(idx + 1) % featured.length];
  const imgUrl = categoryImage(i.category);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden border border-line bg-panel grid grid-cols-1 md:grid-cols-[260px_1fr]">
        {/* Editorial Cover Image */}
        <Link href={`/insights/${i.id}`} className="relative block h-44 md:h-full min-h-[190px] bg-panel-2 overflow-hidden group">
          <img
            src={imgUrl}
            alt={i.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/75 via-[#080d1a]/20 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#042a27] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#d2ff3a]">
              {i.category}
            </span>
            <span className="text-[10px] font-bold text-white/90">{fmtDate(i.created_at)}</span>
          </div>
        </Link>

        {/* Content Body */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <PulseIcon width={14} height={14} />
                </span>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mut">
                  {i.kind === "forecast" ? "Forecast" : i.kind === "recommendation" ? "Recommendation" : "Commentary"}
                </p>
              </div>
              {i.sentiment && (
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    SENTIMENT_CLS[i.sentiment] || SENTIMENT_CLS.neutral
                  }`}
                >
                  {i.sentiment}
                </span>
              )}
            </div>

            <Link
              href={`/insights/${i.id}`}
              className="mt-2 block font-[family-name:var(--font-editorial)] text-lg sm:text-xl font-extrabold tracking-tight text-[#0f172a] dark:text-white hover:text-brand transition"
            >
              {i.title}
            </Link>

            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#0f172a]/85 dark:text-slate-200">
              {i.body}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-mut">
              Market watch: Traders and households across Nairobi, Mombasa, Eldoret, and Kisumu should weigh regional supply shifts, CBK liquidity signals, and cross-border agricultural flows before locking in forward positions.
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-line">
            <span className="text-[11px] font-medium text-mut-2">Kenya Economic Intelligence</span>
            <Link
              href={`/insights/${i.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d2ff3a] hover:bg-[#dcff63] pl-3.5 pr-1.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0f172a] transition active:scale-95"
            >
              <span>Read Brief</span>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0f172a] text-white">
                <ArrowUpRightIcon width={11} height={11} />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Controls Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          {featured.map((f, j) => (
            <button
              key={f.id}
              onClick={() => setIdx(j)}
              aria-label={`Show ${f.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                j === idx % featured.length ? "w-6 bg-brand" : "w-1.5 bg-line hover:bg-mut-2"
              }`}
            />
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setIdx((idx - 1 + featured.length) % featured.length)}
            className="flex items-center gap-1 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-bold text-mut transition hover:border-brand/40 hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
          >
            <ChevronRightIcon width={13} height={13} className="rotate-180" />
            {shortTitle(prev.title)}
          </button>
          <button
            onClick={() => setIdx((idx + 1) % featured.length)}
            className="flex items-center gap-1 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-bold text-mut transition hover:border-brand/40 hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
          >
            {shortTitle(next.title)}
            <ChevronRightIcon width={13} height={13} />
          </button>
        </div>
      </div>
    </section>
  );
}
