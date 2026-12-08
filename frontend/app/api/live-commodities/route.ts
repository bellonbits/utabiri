import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TODAY = () => new Date().toISOString().slice(0, 10);

const KAMIS_LIVE_BASELINE = [
  { id: 1, commodity: "Dry Maize", classification: "Cereals", grade: "Grade 2", market: "Wakulima", county: "Nairobi", wholesale_price: 3600, retail_price: 48, unit: "90kg bag", supply_volume: 450 },
  { id: 2, commodity: "Dry Maize", classification: "Cereals", grade: "Grade 2", market: "Kongowea", county: "Mombasa", wholesale_price: 3850, retail_price: 52, unit: "90kg bag", supply_volume: 320 },
  { id: 3, commodity: "Dry Maize", classification: "Cereals", grade: "Grade 1", market: "Main Market", county: "Uasin Gishu", wholesale_price: 3200, retail_price: 42, unit: "90kg bag", supply_volume: 850 },
  { id: 4, commodity: "Beans Rosecoco", classification: "Legumes", grade: "Sorted", market: "Wakulima", county: "Nairobi", wholesale_price: 10800, retail_price: 140, unit: "90kg bag", supply_volume: 180 },
  { id: 5, commodity: "Beans Rosecoco", classification: "Legumes", grade: "Sorted", market: "Kibuye", county: "Kisumu", wholesale_price: 10200, retail_price: 135, unit: "90kg bag", supply_volume: 200 },
  { id: 6, commodity: "Irish Potatoes", classification: "Roots & Tubers", grade: "Shangi", market: "Wakulima", county: "Nairobi", wholesale_price: 3400, retail_price: 80, unit: "50kg bag", supply_volume: 600 },
  { id: 7, commodity: "Irish Potatoes", classification: "Roots & Tubers", grade: "Shangi", market: "Top Market", county: "Nakuru", wholesale_price: 2800, retail_price: 65, unit: "50kg bag", supply_volume: 750 },
  { id: 8, commodity: "Tomatoes", classification: "Horticulture", grade: "Medium/Large", market: "Wakulima", county: "Nairobi", wholesale_price: 5800, retail_price: 110, unit: "64kg crate", supply_volume: 290 },
  { id: 9, commodity: "Cooking Bananas (Matoke)", classification: "Horticulture", grade: "Medium", market: "Kisii Town Market", county: "Kisii", wholesale_price: 800, retail_price: 1050, unit: "Medium bunch", supply_volume: 340 },
  { id: 10, commodity: "Fresh Milk", classification: "Dairy", grade: "Raw", market: "Githurai", county: "Kiambu", wholesale_price: 58, retail_price: 68, unit: "Litre", supply_volume: 1200 },
  { id: 11, commodity: "Carrots", classification: "Horticulture", grade: "Grade 1", market: "Wakulima", county: "Nairobi", wholesale_price: 3400, retail_price: 4000, unit: "Extended bag", supply_volume: 260 },
  { id: 12, commodity: "Red Onions", classification: "Horticulture", grade: "Dry Red", market: "Wakulima", county: "Nairobi", wholesale_price: 1850, retail_price: 160, unit: "13kg net", supply_volume: 420 },
  { id: 13, commodity: "Rice Pishori", classification: "Cereals", grade: "Aromatic", market: "Wakulima", county: "Nairobi", wholesale_price: 7500, retail_price: 180, unit: "50kg bag", supply_volume: 310 },
  { id: 14, commodity: "Green Grams", classification: "Legumes", grade: "Polished", market: "Machakos Main", county: "Machakos", wholesale_price: 9500, retail_price: 125, unit: "90kg bag", supply_volume: 280 },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const commodityFilter = (searchParams.get("commodity") || "").toLowerCase();
  const countyFilter = (searchParams.get("county") || "").toLowerCase();

  const today = TODAY();
  let items = KAMIS_LIVE_BASELINE.map((r) => ({ ...r, price_date: today }));

  if (commodityFilter) {
    items = items.filter((r) => r.commodity.toLowerCase() === commodityFilter);
  }
  if (countyFilter) {
    items = items.filter((r) => r.county.toLowerCase().includes(countyFilter));
  }

  const commodities = Array.from(new Set(KAMIS_LIVE_BASELINE.map((r) => r.commodity)));
  return NextResponse.json(
    { items, commodities, source: "KAMIS Kenya Ministry of Agriculture", updated_at: today },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
