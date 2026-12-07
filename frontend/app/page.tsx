import Link from "next/link";
import { BottomNav } from "@/components/bottom-nav";
import { Footer } from "@/components/footer";
import { CategoryTabs } from "@/components/category-tabs";
import { CommodityPriceTable } from "@/components/commodity-price-table";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { HotTopics } from "@/components/hot-topics";
import { LiveTicker } from "@/components/live-markets";
import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";
import { TrendPulse } from "@/components/trend-pulse";
import type { ApiBriefing } from "@/lib/api";
import { IMG } from "@/lib/data";
import { serverApiUrl } from "@/lib/live";

export const dynamic = "force-dynamic";

async function getLatestBriefing(): Promise<ApiBriefing | null> {
  try {
    const res = await fetch(`${serverApiUrl()}/briefing/latest`, { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

function BriefingTeaser({ briefing }: { briefing: ApiBriefing }) {
  const color = briefing.health_score >= 65 ? "text-up" : briefing.health_score >= 40 ? "text-gold" : "text-down";
  const trendLabel = briefing.score_trend === "up" ? "Rising" : briefing.score_trend === "down" ? "Falling" : "Steady";
  const todayLabel = new Date().toLocaleDateString("en-KE", { month: "short", day: "numeric" });
  return (
    <Link
      href="/briefing"
      className="group grid grid-cols-1 sm:grid-cols-[150px_1fr] overflow-hidden border border-line bg-panel transition hover:bg-panel-2"
    >
      <div className="relative h-28 sm:h-full bg-panel-2 overflow-hidden">
        <img
          src={IMG.nairobi}
          alt="Kenya Economic Briefing"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/80 via-[#080d1a]/25 to-transparent" />
        <div className="absolute bottom-2 left-2.5 flex items-baseline gap-1.5">
          <span className={`font-[family-name:var(--font-editorial)] text-2xl font-extrabold text-white`}>
            {briefing.health_score}
          </span>
          <span className="rounded-full bg-[#d2ff3a] px-2 py-0.5 text-[9px] font-bold uppercase text-[#0f172a]">
            {trendLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 min-w-0">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mut">
            Daily Economic Briefing · {todayLabel} <span className={color}>· {trendLabel}</span>
          </p>
          <p className="mt-1 line-clamp-2 text-sm font-bold text-[#0f172a] dark:text-white">
            {briefing.executive_summary}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#d2ff3a] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
          View Report
        </span>
      </div>
    </Link>
  );
}

export default async function Home() {
  const briefing = await getLatestBriefing();

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <CategoryTabs />
      <LiveTicker />

      <main className="flex-1 w-full mx-auto max-w-screen-2xl px-4 pb-10 pt-4 md:pb-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="flex min-w-0 flex-col gap-5">
            {briefing && <BriefingTeaser briefing={briefing} />}
            <FeaturedCarousel />
            <CommodityPriceTable />
          </div>

          <div className="hidden flex-col gap-3 lg:flex">
            <TrendPulse />
            <HotTopics />
            <Sidebar />
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
