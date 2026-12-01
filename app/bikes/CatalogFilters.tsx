"use client";

import { useState, type ReactNode } from "react";
import { CatalogIcon } from "./CatalogIcon";
import {
  brandCounts, brands, categories, categoryCounts, countOptions, engineRanges,
  formatTaka, mileageRanges, priceBounds, quickBrands, type Filters,
} from "./catalogData";
import styles from "./catalog.module.css";

type Facet = Exclude<keyof Filters, "min" | "max">;

export const emptyFilters: Filters = {
  brands: [], categories: [], engine: [], mileage: [], ...priceBounds,
};

export function toggleOption(filters: Filters, facet: Facet, option: string) {
  const current = filters[facet];
  const next = current.includes(option) ? current.filter((value) => value !== option) : [...current, option];
  return { ...filters, [facet]: next };
}

const brandOrder = [...quickBrands, ...brands.filter((brand) => !quickBrands.includes(brand))];
const engineOptions = engineRanges.map(({ label }) => label);
const mileageOptions = mileageRanges.map(({ label }) => label);
const engineCounts = countOptions(engineOptions, ({ engineBand }) => engineBand);
const mileageCounts = countOptions(mileageOptions, ({ mileageBand }) => mileageBand);

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.filterGroup} open>
      <summary>{title}<CatalogIcon name="down" /></summary>
      {children}
    </details>
  );
}

export default function CatalogFilters({
  draft, open, onChange, onApply, onClear,
}: {
  draft: Filters;
  open: boolean;
  onChange: (filters: Filters) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  const [brandSearch, setBrandSearch] = useState("");
  const [showBrands, setShowBrands] = useState(false);
  const matchingBrands = brandOrder.filter((brand) => brand.toLowerCase().includes(brandSearch.trim().toLowerCase()));
  const visibleBrands = showBrands || brandSearch.trim()
    ? matchingBrands
    : matchingBrands.filter((brand, index) => index < 6 || draft.brands.includes(brand));

  function options(facet: Facet, labels: string[], counts: Map<string, number>) {
    return labels.map((label) => (
      <label className={styles.option} key={label}>
        <input type="checkbox" checked={draft[facet].includes(label)}
          onChange={() => onChange(toggleOption(draft, facet, label))} />
        <span>{label}</span><small>({counts.get(label) ?? 0})</small>
      </label>
    ));
  }

  function updatePrice(key: "min" | "max", value: number) {
    onChange({
      ...draft,
      [key]: key === "min"
        ? Math.min(draft.max, Math.max(priceBounds.min, value))
        : Math.max(draft.min, Math.min(priceBounds.max, value)),
    });
  }

  const priceSpan = priceBounds.max - priceBounds.min || 1;
  const left = ((draft.min - priceBounds.min) / priceSpan) * 100;
  const right = ((priceBounds.max - draft.max) / priceSpan) * 100;

  return (
    <form id="bike-filters" className={styles.filters} data-open={open} aria-label="Bike filters"
      onSubmit={(event) => { event.preventDefault(); onApply(); }}>
      <div className={styles.filterHeading}>
        <p><CatalogIcon name="filters" /> Filters</p>
        <button type="button" onClick={() => { setBrandSearch(""); setShowBrands(false); onClear(); }}>Clear All</button>
      </div>

      <FilterGroup title="Brand">
        <label className={styles.search}>
          <CatalogIcon name="search" />
          <span className="sr-only">Search filter brands</span>
          <input type="search" placeholder="Search brand..." value={brandSearch}
            onChange={(event) => setBrandSearch(event.target.value)} />
        </label>
        {options("brands", visibleBrands, brandCounts)}
        {!visibleBrands.length && <p className={styles.noBrands}>No matching brands</p>}
        {!brandSearch.trim() && matchingBrands.length > 6 && (
          <button type="button" className={styles.showBrands} onClick={() => setShowBrands(!showBrands)}>
            {showBrands ? "− Show Less" : "+ Show More"}
          </button>
        )}
      </FilterGroup>

      <FilterGroup title="Price Range (BDT)">
        <div className={styles.range}>
          <div className={styles.track}><span style={{ left: `${left}%`, right: `${right}%` }} /></div>
          <input type="range" aria-label="Minimum price in BDT" min={priceBounds.min} max={priceBounds.max}
            value={draft.min} onChange={(event) => updatePrice("min", event.target.valueAsNumber)} />
          <input type="range" aria-label="Maximum price in BDT" min={priceBounds.min} max={priceBounds.max}
            value={draft.max} onChange={(event) => updatePrice("max", event.target.valueAsNumber)} />
        </div>
        <div className={styles.priceValues}>
          <output>{formatTaka(draft.min)}</output><output>{formatTaka(draft.max)}</output>
        </div>
      </FilterGroup>

      <FilterGroup title="Engine (CC)">{options("engine", engineOptions, engineCounts)}</FilterGroup>
      <FilterGroup title="Body Type">{options("categories", categories, categoryCounts)}</FilterGroup>
      <FilterGroup title="Mileage (Approx)">{options("mileage", mileageOptions, mileageCounts)}</FilterGroup>
      <button type="submit" className={styles.primary}>Apply Filters</button>
    </form>
  );
}
