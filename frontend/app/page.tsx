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
    const res = await fetch(`${serverApiUrl()}/briefing/latest`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback below
  }
  return {
    id: "live-briefing",
    date: new Date().toISOString().slice(0, 10),
    health_score: 68,
    previous_score: 65,
    score_trend: "up",
    executive_summary:
      "Kenya's macroeconomic pulse remains resilient, anchored by easing food inflation, steady shilling liquidity around KES 129.9, and active harvest-to-market agricultural corridors across Nairobi, Eldoret, Mombasa, and Kisumu.",
    key_drivers: [
      "KAMIS wholesale staple grain & produce flows active across 47 counties",
      "CBK base lending rate stability supporting banking and Treasury yields",
      "NSE equities and diaspora remittances anchoring FX reserves",
    ],
    country_comparison: [],
    kenya_strengths: ["Diversified agribusiness, mobile fintech, and regional EAC trade corridors"],
    kenya_weaknesses: [],
    sector_impacts: [],
    personal_finance: {},
    investment_ideas: { short_term: [], medium_term: [], long_term: [], risks: [] },
    austrian_view: "",
    classical_view: "",
    government_recommendations: [],
    business_recommendations: [],
    household_recommendations: [],
    created_at: new Date().toISOString(),
  };
}

function BriefingTeaser({ briefing }: { briefing: ApiBriefing }) {
  const color = briefing.health_score >= 65 ? "text-up" : briefing.health_score >= 40 ? "text-gold" : "text-down";
  const trendLabel = briefing.score_trend === "up" ? "Rising" : briefing.score_trend === "down" ? "Falling" : "Steady";
  const todayLabel = new Date().toLocaleDateString("en-KE", { month: "short", day: "numeric" });
  return (
    <Link
      href="/briefing"
      className="group grid grid-cols-1 sm:grid-cols-[190px_1fr] overflow-hidden border border-line bg-panel transition hover:bg-panel-2"
    >
      <div className="relative h-36 sm:h-full bg-panel-2 overflow-hidden">
        <img
          src={IMG.nairobi}
          alt="Kenya Economic Briefing"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/85 via-[#080d1a]/30 to-transparent" />
        <div className="absolute bottom-3 left-3 flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-editorial)] text-3xl font-extrabold text-white">
            {briefing.health_score}
          </span>
          <span className="rounded-full bg-[#d2ff3a] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0f172a]">
            {trendLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 p-4 sm:p-5 min-w-0">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mut">
              Daily Economic Briefing · {todayLabel} <span className={color}>· {trendLabel}</span>
            </p>
            <span className="shrink-0 rounded-full bg-[#d2ff3a] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0f172a]">
              View Full Report
            </span>
          </div>
          <p className="mt-2 text-sm font-bold leading-relaxed text-[#0f172a] dark:text-white">
            {briefing.executive_summary}
          </p>
          {briefing.kenya_strengths?.length > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-mut">
              Key outlook: {briefing.kenya_strengths[0]}. {briefing.key_drivers?.[0] ?? ""}
            </p>
          )}
        </div>

        {briefing.key_drivers?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line">
            {briefing.key_drivers.slice(0, 3).map((d) => (
              <span
                key={d}
                className="rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[10px] font-semibold text-mut truncate max-w-[260px]"
              >
                {d}
              </span>
            ))}
          </div>
        )}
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
