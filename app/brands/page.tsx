import { bikes } from "@/data/bike";
import { OBike } from "@/types/bike";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BikeCatalog from "../bikes/BikeCatalog";
import { CatalogIcon } from "../bikes/CatalogIcon";
import { engineBounds, formatTaka, priceBounds } from "../bikes/catalogData";
import { catalogPageHref, getCatalogPage, type CatalogSearchParams } from "../bikes/pagination";
import styles from "./brands.module.css";

const BASE_URL = "https://bikepriceinbangladesh.com";
const BIKES_PER_BRAND_PREVIEW = 4;

// ─── Helpers ─────────────────────────────────────────────────────────────

function slugifyBrand(brand: string) {
  return brand
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function priceToNumber(price?: string): number {
  if (!price) return 0;
  const digits = price.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function formatPrice(price?: string): string {
  if (!price || price.trim() === "") return "Price on request";
  const cleaned = price.replace(/BDT/gi, "").trim();
  return cleaned ? `৳ ${cleaned}` : "Price on request";
}

function formatBDT(n: number): string {
  return `৳${n.toLocaleString("en-IN")}`;
}

function getImageUrl(image?: string): string {
  if (!image) return "/placeholder-bike.png";
  const markdownMatch = image.match(/\]\((https?:\/\/[^)]+)\)/);
  if (markdownMatch?.[1]) return markdownMatch[1];
  return image.trim();
}

function groupByBrand(list: OBike[]) {
  const map = new Map<string, { name: string; slug: string; bikes: OBike[] }>();

  for (const bike of list) {
    const slug = slugifyBrand(bike.brand);
    if (!map.has(slug)) {
      map.set(slug, { name: bike.brand, slug, bikes: [] });
    }
    map.get(slug)!.bikes.push(bike);
  }

  return Array.from(map.values()).sort(
    (a, b) => b.bikes.length - a.bikes.length,
  );
}

// ─── Icons (inline, no deps) ────────────────────────────────────────────

function ArrowRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function BikePlaceholderIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M5.5 17.5 9 10h5l3.5 7.5" />
      <path d="M9 10 7 6h3" />
    </svg>
  );
}

function TagIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.59 2.59 20 10a2 2 0 0 1 0 2.83l-6.17 6.17a2 2 0 0 1-2.83 0L3 11V4a2 2 0 0 1 2-2h7.59Z" />
      <circle cx="7.5" cy="7.5" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ─── Metadata ────────────────────────────────────────────────────────────

const metadata: Metadata = {
  title: "All Motorcycle Brands in Bangladesh 2026 | Bike Price In Bangladesh",
  description:
    "Browse every motorcycle brand available in Bangladesh — Honda, Yamaha, Suzuki, Bajaj, TVS, Hero, Royal Enfield, CFMOTO and more. Compare prices, models and specifications by brand.",
  alternates: { canonical: `${BASE_URL}/brands` },
  openGraph: {
    title: "All Motorcycle Brands in Bangladesh 2026",
    description:
      "Browse every motorcycle brand available in Bangladesh, with current prices and models for each.",
    url: `${BASE_URL}/brands`,
    type: "website",
  },
  robots: { index: true, follow: true },
};

type PageProps = { searchParams: CatalogSearchParams };

export function generateMetadata({ searchParams }: PageProps): Metadata {
  const page = getCatalogPage(searchParams, bikes.length);
  if (page === 1) return metadata;

  const canonical = BASE_URL + catalogPageHref(page, "/brands");
  return {
    ...metadata,
    title: `All Motorcycle Brands in Bangladesh 2026 | Page ${page} | Bike Price In Bangladesh`,
    alternates: { canonical },
    openGraph: {
      ...metadata.openGraph,
      title: `All Motorcycle Brands in Bangladesh 2026 | Page ${page}`,
      url: canonical,
    },
  };
}

// ─── Page ────────────────────────────────────────────────────────────────

function BrandIndex({ groups }: { groups: ReturnType<typeof groupByBrand> }) {
  return (
    <nav aria-label="Jump to a brand" className={styles.index}>
      {groups.map((group) => (
        <a key={group.slug} href={`#brand-${group.slug}`}>
          {group.name}
          <span aria-label={`${group.bikes.length} models`}>{group.bikes.length}</span>
        </a>
      ))}
    </nav>
  );
}

export default function BrandsPage({ searchParams }: PageProps) {
  const page = getCatalogPage(searchParams, bikes.length);
  const grouped = groupByBrand(bikes);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Brands",
        item: `${BASE_URL}/brands`,
      },
    ],
  };

const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Motorcycle Brands in Bangladesh",
    itemListElement: grouped.map((group, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/brands/${group.slug}`,
      name: `${group.name} Bike Price in Bangladesh`,
    })),
  };

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbSchema, itemListSchema]),
        }}
      />

      <div className={styles.hero}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Brands</span>
          </nav>

          <div className={styles.intro}>
            <h1>
              All Motorcycle Brands in{" "}
              <span>Bangladesh</span>
            </h1>
            <p>
              Browse every motorcycle brand sold in Bangladesh, from Honda and
              Yamaha to Royal Enfield and CFMOTO. Each brand below links to a
              dedicated page with the full price list, specifications, and reviews
              for that brand's lineup.
            </p>
          </div>
          <dl className={styles.stats}>
            <div><BikePlaceholderIcon /><dt>Models tracked</dt><dd>{bikes.length}</dd></div>
            <div><TagIcon /><dt>Brands</dt><dd>{grouped.length}</dd></div>
            <div><CatalogIcon name="engine" /><dt>Engine Range</dt><dd>{engineBounds.min}–{engineBounds.max}cc</dd></div>
            <div><CatalogIcon name="budget" /><dt>Price Range</dt><dd>{formatTaka(priceBounds.min)}–{formatTaka(priceBounds.max)}</dd></div>
          </dl>
          <a className={styles.directoryLink} href="#brand-directory">Browse the brand directory <ArrowRightIcon /></a>
        </div>
      </div>

      <BikeCatalog initialPage={page} route="/brands" />

      <div className={`${styles.container} ${styles.directorySection}`} id="brand-directory">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <details className={styles.mobileIndex}>
              <summary>Browse brands</summary>
              <BrandIndex groups={grouped} />
            </details>
            <div className={styles.desktopIndex}>
              <p>Browse brands</p>
              <BrandIndex groups={grouped} />
            </div>
          </aside>
          <div className={styles.directory}>
            {grouped.map((group) => {
              const pricedBikes = group.bikes.filter(
                (b) => priceToNumber(b.price) > 0,
              );
              const minPrice = pricedBikes.length
                ? Math.min(...pricedBikes.map((b) => priceToNumber(b.price)))
                : 0;
              const maxPrice = pricedBikes.length
                ? Math.max(...pricedBikes.map((b) => priceToNumber(b.price)))
                : 0;
              const preview = group.bikes.slice(0, BIKES_PER_BRAND_PREVIEW);
              const remaining = group.bikes.length - preview.length;

              return (
                <section
                  key={group.slug}
                  aria-labelledby={`brand-${group.slug}-heading`}
                  id={`brand-${group.slug}`}
                  className={styles.brandSection}
                >
                  {/* Section header — links to the brand's dedicated page */}
                  <div className={styles.brandHeader}>
                    <div>
                      <h2 id={`brand-${group.slug}-heading`}>
                        <Link href={`/brands/${group.slug}`}>
                          {group.name} Bike Price in <ArrowRightIcon />
                        </Link>
                      </h2>
                      <p className={styles.brandSummary}>
                        {group.bikes.length} model
                        {group.bikes.length !== 1 ? "s" : ""}
                        {pricedBikes.length > 0
                          ? ` · ${formatBDT(minPrice)} – ${formatBDT(maxPrice)}`
                          : ""}
                      </p>
                    </div>

                    <Link
                      href={`/brands/${group.slug}`}
                      className={styles.brandLink}
                    >
                      View all {group.name} bikes
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Bike cards — link straight to bike detail pages */}
                  <div className={styles.cards}>
                    {preview.map((bike) => (
                      <Link
                        key={bike.slug}
                        href={`/bikes/${bike.slug}`}
                        className={styles.card}
                      >
                        <div className={styles.photo}>
                          {bike.images?.primary ? (
                            <Image
                              src={getImageUrl(bike.images.primary)}
                              alt={`${bike.name} price in Bangladesh`}
                              fill
                              className={styles.image}
                              sizes="(max-width: 599px) 32vw, (max-width: 1023px) 16vw, (max-width: 1199px) 26vw, (max-width: 1366px) 20vw, 260px"
                            />
                          ) : (
                            <BikePlaceholderIcon className="h-10 w-10 text-slate-300" />
                          )}
                        </div>
                        <div className={styles.cardDetails}>
                          <span className={styles.cardBrand}>{bike.brand}</span>
                          <h3>
                            {bike.name}
                          </h3>
                          <span className={styles.price}>
                            {formatPrice(bike.price)}
                          </span>
                          <span className={styles.detailsLabel} aria-hidden="true"><span>View Details</span><ArrowRightIcon /></span>
                        </div>
                      </Link>
                    ))}

                  </div>
                  {remaining > 0 && (
                    <Link href={`/brands/${group.slug}`} className={styles.more}>
                      <strong>+{remaining}</strong> more {group.name} bikes <ArrowRightIcon />
                    </Link>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        {/* Back link */}
        <div className={styles.footer}>
          <Link
            href="/bikes"
            className={styles.allBikes}
          >
            View All Bikes in Bangladesh
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
