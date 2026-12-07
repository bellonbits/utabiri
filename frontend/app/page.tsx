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
  return (
    <Link
      href="/briefing"
      className="flex items-center gap-4 border-b border-line bg-panel p-4 transition hover:bg-panel-2"
    >
      <span className={`font-[family-name:var(--font-editorial)] text-3xl font-extrabold ${color}`}>
        {briefing.health_score}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mut">
          Daily Economic Briefing <span className={color}>· {trendLabel}</span>
        </p>
        <p className="truncate text-sm font-bold text-[#0f172a] dark:text-white">{briefing.executive_summary}</p>
      </div>
      <span className="shrink-0 rounded-full bg-[#d2ff3a] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
        View Report
      </span>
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
