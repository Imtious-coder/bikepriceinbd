import { bikes } from "@/data/bike";
import type { OBike } from "@/types/bike";

export const featuredBrands = ["Honda", "Yamaha", "Suzuki", "Bajaj", "Hero", "TVS", "Royal Enfield", "CFMOTO"];
export const categories = ["Commuter", "Sports", "Naked", "Scooter", "Cruiser", "Others"];

export const engineRanges = [
  { label: "Up to 125cc", min: 0, max: 125 },
  { label: "Over 125–160cc", min: 125, max: 160 },
  { label: "Over 160–200cc", min: 160, max: 200 },
  { label: "Over 200–250cc", min: 200, max: 250 },
  { label: "Above 250cc", min: 250, max: Infinity },
];

export const mileageRanges = [
  { label: "Up to 40 km/l", min: 0, max: 40 },
  { label: "Over 40–50 km/l", min: 40, max: 50 },
  { label: "Over 50–60 km/l", min: 50, max: 60 },
  { label: "Above 60 km/l", min: 60, max: Infinity },
];

function positiveNumber(raw?: string) {
  const value = Number(raw?.replace(/,/g, "").match(/\d+(?:\.\d+)?/)?.[0]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function categoryOf(type?: string) {
  if (type === "Naked Sports") return "Naked";
  if (type === "Maxi Scooter") return "Scooter";
  return type && categories.includes(type) ? type : "Others";
}

export function brandHref(brand: string) {
  return `/brands/${brand.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
}

export function formatTaka(value: number) {
  return `৳ ${value.toLocaleString("en-IN")}`;
}

function rangeOf(value: number | null, ranges: typeof engineRanges) {
  return ranges.find((range) => value !== null && value > range.min && value <= range.max)?.label ?? "";
}

function catalogEntry(bike: OBike) {
  const cc = positiveNumber(bike.engine?.displacement) ?? positiveNumber(bike.cc);
  const mileage = positiveNumber(bike.mileage_top_speed?.mileage) ?? positiveNumber(bike.mileage?.city);
  const image = bike.images?.primary?.trim();
  return {
    bike,
    cc,
    mileage,
    price: positiveNumber(bike.price),
    category: categoryOf(bike.bike_type),
    engineBand: rangeOf(cc, engineRanges),
    mileageBand: rangeOf(mileage, mileageRanges),
    imageUrl: image?.match(/\]\((https?:\/\/[^)]+)\)/)?.[1] ?? image,
  };
}

export const inventory = bikes.map(catalogEntry);

function bounds(values: (number | null)[]) {
  const known = values.filter((value): value is number => value !== null);
  return known.length ? { min: Math.min(...known), max: Math.max(...known) } : { min: 0, max: 0 };
}

export const priceBounds = bounds(inventory.map(({ price }) => price));
export const engineBounds = bounds(inventory.map(({ cc }) => cc));
export const brands = Array.from(new Set(bikes.map(({ brand }) => brand))).sort((a, b) => a.localeCompare(b));
export const quickBrands = featuredBrands.filter((brand) => brands.includes(brand));

type Facet = "brands" | "categories" | "engine" | "mileage";
export type Filters = Record<Facet, string[]> & { min: number; max: number };

function matches(selection: string[], value: string) {
  return !selection.length || selection.includes(value);
}

export function filterInventory(query: string, filters: Filters) {
  const hasPriceFilter = filters.min !== priceBounds.min || filters.max !== priceBounds.max;

  return inventory.filter(({ bike, category, engineBand, mileageBand, price }) =>
    (!query || `${bike.name} ${bike.brand}`.toLowerCase().includes(query))
    && matches(filters.brands, bike.brand)
    && matches(filters.categories, category)
    && matches(filters.engine, engineBand)
    && matches(filters.mileage, mileageBand)
    && (!hasPriceFilter || (price !== null && price >= filters.min && price <= filters.max)),
  );
}

export function countOptions<T>(options: T[], valueOf: (entry: (typeof inventory)[number]) => T) {
  const counts = new Map<T, number>(options.map((option) => [option, 0]));
  for (const entry of inventory) {
    const value = valueOf(entry);
    if (counts.has(value)) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

export const brandCounts = countOptions(brands, ({ bike }) => bike.brand);
export const categoryCounts = countOptions(categories, ({ category }) => category);
