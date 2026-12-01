import Link from "next/link";
import { blogPhotoCredits } from "@/data/BlogCovers";
import { CatalogIcon, type CatalogIconName } from "../bikes/CatalogIcon";
import styles from "./blogs.module.css";

const benefits: { icon: CatalogIconName; title: string; text: string }[] = [
  { icon: "tag", title: "Local Bike Prices", text: "Find prices and specifications for bikes sold in Bangladesh." },
  { icon: "list", title: "Practical Reviews", text: "Explore performance, comfort, and everyday usability." },
  { icon: "engine", title: "Ownership Tips", text: "Read about fuel economy, maintenance, and running costs." },
  { icon: "bike", title: "Bangladesh Context", text: "Advice shaped by local roads and riding conditions." },
];

const topics: { href: string; icon: CatalogIconName; title: string; text: string }[] = [
  { href: "/bikes", icon: "grid", title: "Bike Prices", text: "Browse prices, specs, and available models." },
  { href: "/blogs/first-motorcycle-buying-guide", icon: "list", title: "Beginner Guides", text: "Start with the first-bike buying guide." },
  { href: "/blogs/suzuki-gixxer-sf-250-review", icon: "bike", title: "Bike Reviews", text: "Read our Suzuki Gixxer SF 250 review." },
  { href: "/compare", icon: "sort", title: "Bike Comparisons", text: "Compare specifications side by side." },
  { href: "/blogs/monsoon-motorcycle-maintenance", icon: "engine", title: "Seasonal Maintenance", text: "Prepare your motorcycle for monsoon riding." },
];

const questions = [
  { question: "What should I look for in a daily-use bike in Bangladesh?", answer: "Compare comfort, fuel economy, local service availability, and running costs against your budget.", href: "/blogs/best-bikes-for-office-commute-dhaka", link: "Read the Dhaka commuting guide" },
  { question: "How do I compare bike prices and specifications?", answer: "Use the comparison tool to see prices, engine sizes, mileage, and other specifications side by side.", href: "/compare", link: "Compare bikes" },
  { question: "How often should I service my motorcycle?", answer: "Follow the schedule in your owner’s manual. Check it before longer rides and pay attention to the manufacturer’s guidance for severe conditions.", href: "/blogs/monsoon-motorcycle-maintenance", link: "Read the monsoon maintenance guide" },
  { question: "What should I check before buying a used bike?", answer: "Check the paperwork and service records, inspect for damage, and arrange an independent inspection when possible.", href: "/blogs/how-to-check-used-bike-before-buying", link: "Read the used-bike checklist" },
];

export default function BlogGuide() {
  return (
    <div className={styles.guide}>
      <section className={styles.benefits} aria-labelledby="benefits-heading">
        <div className={styles.benefitsIntro}>
          <h2 id="benefits-heading">Why Read Our <span>Bike Guides?</span></h2>
          <p>Find practical advice on choosing a bike, comparing models, and keeping your motorcycle running in Bangladesh.</p>
        </div>
        {benefits.map(({ icon, title, text }) => (
          <div key={title} className={styles.benefit}>
            <CatalogIcon name={icon} /><h3>{title}</h3><p>{text}</p>
          </div>
        ))}
      </section>
      <nav className={styles.topics} aria-label="Motorcycle guides and tools">
        {topics.map(({ href, icon, title, text }) => (
          <Link key={href} href={href} prefetch={false}>
            <CatalogIcon name={icon} /><div><strong>{title}</strong><p>{text}</p></div>
          </Link>
        ))}
      </nav>
      <section className={styles.faq} aria-labelledby="faq-heading">
        <div><h2 id="faq-heading">Frequently Asked <span>Questions</span></h2><p>Answers about buying and maintaining a motorcycle.</p></div>
        <div>
          {questions.map(({ question, answer, href, link }) => (
            <details key={question}>
              <summary>{question}<CatalogIcon name="down" /></summary>
              <p>{answer} <Link href={href} prefetch={false}>{link}</Link>.</p>
            </details>
          ))}
        </div>
      </section>
      <details className={styles.credits}>
        <summary>Photo credits</summary>
        <ul>
          {blogPhotoCredits.map(({ alt, credit }) => (
            <li key={credit.source}><a href={credit.source}>{alt}</a> by {credit.creator}, <a href={credit.license}>{credit.label}</a>. Resized and cropped for display.</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
