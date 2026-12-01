"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CatalogIcon } from "./CatalogIcon";
import CatalogFilters, { emptyFilters, toggleOption } from "./CatalogFilters";
import CatalogGuide from "./CatalogGuide";
import { filterInventory, formatTaka, priceBounds, quickBrands } from "./catalogData";
import { catalogPageHref, BIKES_PER_PAGE as PER_PAGE, type CatalogRoute } from "./pagination";
import styles from "./catalog.module.css";

type SortMode = "priceAsc" | "priceDesc" | "nameAsc" | "ccAsc" | "ccDesc" | "mileageDesc";

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "nameAsc", label: "Name: A to Z" },
  { value: "ccAsc", label: "Displacement: Low to High" },
  { value: "ccDesc", label: "Displacement: High to Low" },
  { value: "mileageDesc", label: "Mileage: High to Low" },
];

export default function BikeCatalog({ initialPage, route = "/bikes" }: { initialPage: number; route?: CatalogRoute }) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [draft, setDraft] = useState(emptyFilters);
  const [sortBy, setSortBy] = useState<SortMode>("priceAsc");
  const [page, setPage] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("bike-catalog-favorites") ?? "[]");
      if (Array.isArray(saved)) setFavorites(saved.filter((slug) => typeof slug === "string"));
    } catch {
      // Keep favorites available for the current visit if storage is unavailable.
    }
  }, []);

  const query = search.trim().toLowerCase();
  const hasPriceFilter = filters.min !== priceBounds.min || filters.max !== priceBounds.max;

  const sorted = useMemo(() => {
    const list = filterInventory(query, filters);
    switch (sortBy) {
      case "priceAsc": return list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      case "priceDesc": return list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      case "nameAsc": return list.sort((a, b) => a.bike.name.localeCompare(b.bike.name));
      case "ccAsc": return list.sort((a, b) => (a.cc ?? Infinity) - (b.cc ?? Infinity));
      case "ccDesc": return list.sort((a, b) => (b.cc ?? 0) - (a.cc ?? 0));
      case "mileageDesc": return list.sort((a, b) => (b.mileage ?? 0) - (a.mileage ?? 0));
    }
  }, [filters, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const clampedPage = Math.min(page ?? initialPage - 1, totalPages - 1);
  const visible = sorted.slice(clampedPage * PER_PAGE, clampedPage * PER_PAGE + PER_PAGE);

  const activeFilterCount = filters.brands.length + filters.categories.length
    + filters.engine.length + filters.mileage.length + Number(hasPriceFilter);

  function apply(next: typeof emptyFilters) {
    setFilters(next);
    setDraft(next);
    setPage(0);
    setFiltersOpen(false);
  }

  function clearFilters() {
    setSearch("");
    apply(emptyFilters);
  }

  function toggleFavorite(slug: string) {
    const next = favorites.includes(slug)
      ? favorites.filter((favorite) => favorite !== slug)
      : [...favorites, slug];
    setFavorites(next);
    try {
      localStorage.setItem("bike-catalog-favorites", JSON.stringify(next));
    } catch {
      // The current selection still works without persistent storage.
    }
  }

  const hasCustomResults = Boolean(query) || activeFilterCount > 0 || sortBy !== "priceAsc";
  const current = clampedPage + 1;
  const firstPage = Math.max(1, Math.min(current - 2, totalPages - 4));
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === totalPages || (number >= firstPage && number < firstPage + 5));

  function pageControl(number: number, label: string, icon?: "left" | "right") {
    const content = icon ? <CatalogIcon name={icon} /> : number;
    const disabled = number < 1 || number > totalPages;
    const selected = !icon && number === current;
    if (disabled || selected || hasCustomResults) {
      return (
        <button type="button" disabled={disabled || selected} aria-current={selected ? "page" : undefined} aria-label={label}
          onClick={() => { setPage(number - 1); document.getElementById("bike-results")?.scrollIntoView(); }}>
          {content}
        </button>
      );
    }
    return <Link href={`${catalogPageHref(number, route)}#bike-results`} prefetch={false} aria-label={label} onClick={() => setPage(null)}>{content}</Link>;
  }

  function brandChip(brand: string) {
    return (
      <button key={brand} type="button" aria-pressed={filters.brands.includes(brand)}
        onClick={() => apply(toggleOption(filters, "brands", brand))}>{brand}</button>
    );
  }

  return (
    <div className={`${styles.container} ${styles.catalog}`} id="bike-catalog">
      <div className={styles.controls}>
        <label className={styles.search}>
          <CatalogIcon name="search" />
          <span className="sr-only">Search by bike name or brand</span>
          <input type="search" value={search} placeholder="Search by bike name..."
            onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
        </label>
        <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls="bike-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}>
          <CatalogIcon name="filters" /> Filters {activeFilterCount > 0 && <span>({activeFilterCount})</span>}
        </button>
        <label className={styles.sort}>
          <select aria-label="Sort bikes" value={sortBy}
            onChange={(event) => { setSortBy(event.target.value as SortMode); setPage(0); }}>
            {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>Sort: {label}</option>)}
          </select>
          <CatalogIcon name="down" />
        </label>
        <div className={styles.view} role="group" aria-label="Results view">
          {(["grid", "list"] as const).map((mode) => (
            <button key={mode} type="button" aria-label={mode === "grid" ? "Grid view" : "List view"}
              aria-pressed={view === mode} onClick={() => setView(mode)}><CatalogIcon name={mode} /></button>
          ))}
        </div>
      </div>

      <div className={styles.catalogLayout}>
        <CatalogFilters draft={draft} open={filtersOpen} onChange={setDraft}
          onApply={() => apply(draft)} onClear={clearFilters} />
        <section aria-label="Bike listings" id="bike-results" className={styles.results}>
          <div className={styles.resultsHeader}>
            <p aria-live="polite"><strong>{sorted.length}</strong> {sorted.length === 1 ? "bike" : "bikes"} found</p>
            <div className={styles.chips} role="group" aria-label="Filter by brand">
              <button type="button" aria-pressed={filters.brands.length === 0}
                onClick={() => apply({ ...filters, brands: [] })}>All Bikes</button>
              {quickBrands.slice(0, 4).map(brandChip)}
              <span className={styles.extraChips}>{quickBrands.slice(4).map(brandChip)}</span>
              <button type="button" className={styles.moreBrands}
                onClick={() => {
                  setFiltersOpen(true);
                  requestAnimationFrame(() => {
                    const input = document.querySelector<HTMLInputElement>("#bike-filters input[type=search]");
                    const group = input?.closest("details");
                    if (group) group.open = true;
                    input?.focus();
                  });
                }}>More <CatalogIcon name="down" /></button>
            </div>
          </div>
          {activeFilterCount > 0 && (
            <div className={styles.activeFilters}>
              <span>{activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"} applied</span>
              <button type="button" onClick={clearFilters}>Clear All</button>
            </div>
          )}

          {visible.length ? (
            <div className={styles.cards} data-view={view}>
              {visible.map(({ bike, cc, mileage, price, imageUrl }) => {
                const detailHref = `/bikes/${bike.slug}`;
                const saved = favorites.includes(bike.slug);
                return (
                  <article key={bike.slug} className={styles.card}>
                    <div className={styles.cardHeader}>
                      {bike.bike_type && <span className={styles.badge}>{bike.bike_type}</span>}
                      {bike.availability === "upcoming" && <span className={styles.badge}>Upcoming</span>}
                      <div className={styles.actions}>
                        <button type="button" aria-label={`Favorite ${bike.name}`} aria-pressed={saved} onClick={() => toggleFavorite(bike.slug)}>
                          <CatalogIcon name="heart" />
                        </button>
                        <Link href={`/compare?bike=${encodeURIComponent(bike.slug)}#compare-tool`} prefetch={false} aria-label={`Compare ${bike.name}`}>
                          <CatalogIcon name="sort" />
                        </Link>
                      </div>
                    </div>
                    <div className={styles.photo}>
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={bike.name}
                          fill
                          sizes={view === "list"
                            ? "(max-width: 599px) 32vw, (max-width: 1023px) 16vw, 230px"
                            : "(max-width: 599px) 32vw, (max-width: 1023px) 16vw, (max-width: 1199px) 26vw, (max-width: 1366px) 20vw, 260px"}
                        />
                      ) : <CatalogIcon name="bike" />}
                    </div>
                    <div className={styles.details}>
                      <p className={styles.brand}>{bike.brand}</p>
                      <h2><Link href={detailHref} prefetch={false}>{bike.name}</Link></h2>
                      <div className={styles.specs}>
                        {cc !== null && <span><CatalogIcon name="engine" /> {cc}cc</span>}
                        {mileage !== null && <span><CatalogIcon name="fuel" /> {mileage} km/l</span>}
                      </div>
                      <div className={styles.cardFooter}>
                        <strong>{price === null ? "Price on request" : formatTaka(price)}</strong>
                        <Link href={detailHref} prefetch={false} aria-label={`View details for ${bike.name}`}>
                          <span>View Details</span><CatalogIcon name="arrow" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>No bikes match your filters.</p>
              <button type="button" className={styles.clear} onClick={clearFilters}>Clear all filters</button>
            </div>
          )}

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Bike results pages">
              {pageControl(current - 1, "Previous page", "left")}
              {pageNumbers.map((number, index) => (
                <span key={number}>
                  {index > 0 && number > pageNumbers[index - 1] + 1 && <span aria-hidden="true">…</span>}
                  {pageControl(number, `Page ${number}`)}
                </span>
              ))}
              {pageControl(current + 1, "Next page", "right")}
            </nav>
          )}
        </section>
      </div>
      <CatalogGuide onCategory={(category) => {
        apply({ ...filters, categories: [category] });
        document.getElementById("bike-results")?.scrollIntoView();
      }} />
    </div>
  );
}
