"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, type ApiCommodityPrice } from "@/lib/api";
import { IMG } from "@/lib/data";
import { fmtDate, fmtPriceKES } from "@/lib/live";
import { SearchIcon } from "@/components/icons";

function commodityImage(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("maize") || n.includes("corn") || n.includes("wheat")) return IMG.maize;
  if (n.includes("milk") || n.includes("dairy")) return "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=160&q=75";
  if (n.includes("banana") || n.includes("matoke")) return "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=160&q=75";
  if (n.includes("carrot")) return "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=160&q=75";
  if (n.includes("tomato")) return "https://images.unsplash.com/photo-1546470427-e26264be0b0d?auto=format&fit=crop&w=160&q=75";
  if (n.includes("potato")) return "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=160&q=75";
  if (n.includes("bean") || n.includes("gram")) return "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=160&q=75";
  if (n.includes("rice")) return "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=160&q=75";
  if (n.includes("onion")) return "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=160&q=75";
  return IMG.maize;
}

export function CommodityPriceTable() {
  const [items, setItems] = useState<ApiCommodityPrice[]>([]);
  const [commodities, setCommodities] = useState<string[]>([]);
  const [commodity, setCommodity] = useState("");
  const [county, setCounty] = useState("");

  useEffect(() => {
    api<{ items: string[] }>("/commodities", { token: null })
      .then((r) => {
        if (r.items?.length) setCommodities(r.items);
        else throw new Error("empty");
      })
      .catch(() => {
        fetch("/api/live-commodities", { cache: "no-store" })
          .then((r) => r.json())
          .then((d) => setCommodities(d.commodities || []))
          .catch(() => {});
      });
  }, []);

  const loadPrices = useCallback(() => {
    const params = new URLSearchParams({ per_page: "30" });
    if (commodity) params.set("commodity", commodity);
    if (county) params.set("county", county);
    api<{ items: ApiCommodityPrice[] }>(`/commodities/prices?${params}`, { token: null })
      .then((r) => {
        if (r.items?.length) setItems(r.items);
        else throw new Error("empty");
      })
      .catch(() => {
        fetch(`/api/live-commodities?${params.toString()}`, { cache: "no-store" })
          .then((r) => r.json())
          .then((d) => setItems(d.items || []))
          .catch(() => {});
      });
  }, [commodity, county]);

  useEffect(() => {
    loadPrices();
  }, [loadPrices]);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-editorial)] text-xl font-extrabold tracking-tight text-[#0f172a] dark:text-white">
          Commodity prices
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-mut">
            Source · KAMIS / WFP
          </span>
          <button
            type="button"
            onClick={loadPrices}
            className="rounded-full border border-line bg-panel px-2.5 py-1 text-[10px] font-bold text-[#0f172a] dark:text-white hover:border-brand/40 cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 sm:max-w-xs">
          <SearchIcon className="shrink-0 text-mut-2" width={16} height={16} />
          <select
            value={commodity}
            onChange={(e) => setCommodity(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="">All commodities</option>
            {commodities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <input
          value={county}
          onChange={(e) => setCounty(e.target.value)}
          placeholder="Filter by county…"
          className="rounded-lg border border-line bg-panel px-3 py-2 text-sm outline-none placeholder:text-mut-2 sm:max-w-xs"
        />
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-panel p-10 text-center">
          <p className="text-base font-bold">No price data yet</p>
          <p className="mt-1 text-sm text-mut">KAMIS ingestion runs automatically — check back soon.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs font-semibold text-mut">
                <th className="px-3 py-2.5">Commodity</th>
                <th className="px-3 py-2.5">Market</th>
                <th className="px-3 py-2.5">County</th>
                <th className="px-3 py-2.5">Wholesale</th>
                <th className="px-3 py-2.5">Retail</th>
                <th className="px-3 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-panel-2">
                  <td className="px-3 py-2.5 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={commodityImage(r.commodity)}
                        alt={r.commodity}
                        className="h-8 w-8 rounded-lg object-cover border border-line shrink-0 bg-panel-2"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/commodities/${encodeURIComponent(r.commodity)}`}
                          className="text-[#0f172a] dark:text-white hover:text-brand font-bold block truncate"
                        >
                          {r.commodity}
                        </Link>
                        {r.classification && (
                          <span className="text-[11px] text-mut">{r.classification}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-mut">{r.market}</td>
                  <td className="px-3 py-2.5 text-mut">{r.county}</td>
                  <td className="px-3 py-2.5">{fmtPriceKES(r.wholesale_price, r.unit)}</td>
                  <td className="px-3 py-2.5">{fmtPriceKES(r.retail_price, r.unit)}</td>
                  <td className="px-3 py-2.5 text-mut-2">{fmtDate(r.price_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
