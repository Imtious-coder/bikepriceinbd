import { BRAND_LOGOS } from "@/data/brandLogos";
import Image from "next/image";
import Link from "next/link";
import { CatalogIcon } from "./CatalogIcon";
import { brandCounts, brandHref, categories, categoryCounts, inventory, quickBrands } from "./catalogData";
import styles from "./catalog.module.css";

const questions = [
  ["How many bikes are listed on Bike price in bd?", `Bike price in bd lists ${inventory.length} motorcycles in this catalog.`],
  ["How can I find a bike by brand or budget?", "Choose one or more brands, set your price range in BDT, then select Apply Filters."],
  ["Are bike prices updated regularly?", "Listed prices can change by dealer, location, and availability. Check the bike’s details and confirm the current price with a dealer before buying."],
  ["Can I compare multiple bikes?", "Yes. Open Compare Bikes to compare up to three motorcycles by price, engine size, mileage, and other specifications."],
  ["Do you provide official showroom prices?", "The catalog shows the available listed price for each model. Confirm current showroom prices and any additional fees with the dealer."],
  ["Which bike is best for daily use in Bangladesh?", "Start with the Commuter category and narrow it by your budget and mileage needs. Check the model’s specifications and local service availability before choosing."],
];

export default function CatalogGuide({ onCategory }: { onCategory: (category: string) => void }) {
  return (
    <div className={styles.guide}>
      <section className={styles.compareBanner} aria-labelledby="bike-guide-heading">
        <h2 id="bike-guide-heading">All Bikes in Bangladesh – <span>Price, Specs &amp; Latest Models</span></h2>
        <p>Explore motorcycles in Bangladesh by price, engine capacity, mileage, and body type. Compare bikes from Honda, Yamaha, Suzuki, Bajaj, Hero, TVS, Royal Enfield, CFMOTO, and more.</p>
        <Link className={styles.primary} href="/compare">Compare Bikes <CatalogIcon name="arrow" /></Link>
      </section>

      <section aria-labelledby="popular-brands-heading">
        <div className={styles.guideHeading}>
          <h2 id="popular-brands-heading">Popular Brands</h2>
          <Link href="/brands">View All Brands <CatalogIcon name="arrow" /></Link>
        </div>
        <div className={styles.brandTiles}>
          {quickBrands.map((brand) => (
            <Link key={brand} href={brandHref(brand)} prefetch={false}>
              {BRAND_LOGOS[brand] ? <Image src={BRAND_LOGOS[brand]} alt="" width={36} height={28} /> : <CatalogIcon name="tag" />}
              <strong>{brand}</strong>
              <small>{brandCounts.get(brand)} bikes</small>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="bike-categories-heading">
        <div className={styles.guideHeading}>
          <h2 id="bike-categories-heading">Explore by Category</h2>
        </div>
        <div className={styles.categoryTiles}>
          {categories.map((category) => (
            <button key={category} type="button" onClick={() => onCategory(category)}>
              <CatalogIcon name={category === "Others" ? "grid" : "bike"} />
              <strong>{category}</strong>
              <small>{categoryCounts.get(category)} bikes</small>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="bike-faq-heading">
        <div className={styles.guideHeading}><h2 id="bike-faq-heading">Frequently Asked Questions</h2></div>
        <div className={styles.questions}>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
