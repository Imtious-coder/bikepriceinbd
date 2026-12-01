import type { Metadata } from "next";
import Link from "next/link";
import { bikes } from "@/data/bike";
import BikeCatalog from "./BikeCatalog";
import { CatalogIcon, type CatalogIconName } from "./CatalogIcon";
import { brands, engineBounds, formatTaka, priceBounds } from "./catalogData";
import { catalogPageHref, getCatalogPage, type CatalogSearchParams } from "./pagination";
import styles from "./catalog.module.css";

const SITE_URL = "https://bikepriceinbangladesh.com";
const description =
  "Browse motorcycle prices in Bangladesh and compare engine sizes, mileage, and body styles. Find bikes by brand, budget, or displacement.";

type PageProps = { searchParams: CatalogSearchParams };

export function generateMetadata({ searchParams }: PageProps): Metadata {
  const page = getCatalogPage(searchParams, bikes.length);
  const title = `All Bikes and Motorcycle Prices in Bangladesh${page > 1 ? ` | Page ${page}` : ""}`;
  const canonical = SITE_URL + catalogPageHref(page);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website" },
  };
}

export default function AllBikesPage({ searchParams }: PageProps) {
  const page = getCatalogPage(searchParams, bikes.length);
  const stats: { icon: CatalogIconName; value: string | number; label: string }[] = [
    { icon: "bike", value: bikes.length, label: "Bikes Listed" },
    { icon: "tag", value: brands.length, label: "Brands" },
    { icon: "engine", value: `${engineBounds.min}?${engineBounds.max}cc`, label: "Engine Range" },
    { icon: "budget", value: `${formatTaka(priceBounds.min)}?${formatTaka(priceBounds.max)}`, label: "Price Range" },
  ];
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "All Bikes", item: SITE_URL + "/bikes" },
    ],
  };

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <div className={styles.hero}>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link href="/"><CatalogIcon name="home" /> Home</Link>
            <CatalogIcon name="right" />
            <span aria-current="page">All Bikes</span>
          </nav>
          <h1>All <span>Bikes</span></h1>
          <p>Browse every motorcycle in our database — filter by brand, budget, engine size, and body style.</p>
          <dl className={styles.stats}>
            {stats.map(({ icon, value, label }) => (
              <div key={label}>
                <CatalogIcon name={icon} />
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <BikeCatalog initialPage={page} />
    </main>
  );
}

