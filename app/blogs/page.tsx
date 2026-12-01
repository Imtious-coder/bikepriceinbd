import { getBlogCover } from "@/data/BlogCovers";
import { blogPosts, getAllCategories } from "@/data/Blog";
import type { Metadata } from "next";
import BlogArchive, { FeaturedArticle } from "./BlogArchive";
import BlogGuide from "./BlogGuide";
import { absoluteBlogUrl, articleHref, blogPageHref, featuredSlug, POSTS_PER_PAGE, type BlogSummary } from "./blogIndex";
import styles from "./blogs.module.css";

const description = "Explore motorcycle reviews, comparisons, buying guides, maintenance tips and ownership advice for riders in Bangladesh.";
const archive = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const featuredPost = archive.find(({ slug }) => slug === featuredSlug) ?? archive[0];
const posts = archive.filter((post) => post !== featuredPost);
const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
const categoryOrder = ["Buying Guide", "Comparison", "Review", "Maintenance", "Ownership", "Safety", "News", "Editorial"];
const availableCategories = getAllCategories();
const categories = [...categoryOrder.filter((category) => availableCategories.includes(category)),
  ...availableCategories.filter((category) => !categoryOrder.includes(category))];

type PageProps = { searchParams: { page?: string | string[] } };

function pageNumber({ page }: PageProps["searchParams"]) {
  return typeof page === "string" && /^\d+$/.test(page)
    ? Math.max(1, Math.min(totalPages, Number(page))) : 1;
}

function summarize({ slug, title, excerpt, category, author, publishedAt, readTimeMinutes, tags, coverImage }: (typeof archive)[number]): BlogSummary {
  return { slug, title, excerpt, category, author, publishedAt, readTimeMinutes, tags, cover: getBlogCover({ slug, title, category, coverImage }) };
}

export function generateMetadata({ searchParams }: PageProps): Metadata {
  const page = pageNumber(searchParams);
  const title = `Bike Blogs & Guides in Bangladesh${page > 1 ? ` | Page ${page}` : ""} | Bike price in bd`;
  const canonical = absoluteBlogUrl(blogPageHref(page));
  return {
    title, description, alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", images: featuredPost ? [{ url: absoluteBlogUrl(getBlogCover(featuredPost).src), alt: getBlogCover(featuredPost).alt }] : [] },
  };
}

export default function BlogsPage({ searchParams }: PageProps) {
  const page = pageNumber(searchParams);
  const featured = featuredPost ? summarize(featuredPost) : undefined;
  const summaries = posts.map(summarize);
  const start = (page - 1) * POSTS_PER_PAGE;
  const visible = summaries.slice(start, start + POSTS_PER_PAGE);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteBlogUrl("/") },
        { "@type": "ListItem", position: 2, name: "Bike Blogs & Guides", item: absoluteBlogUrl("/blogs") },
      ] },
      { "@type": "CollectionPage", name: "Bike Blogs & Guides", description, url: absoluteBlogUrl(blogPageHref(page)),
        mainEntity: { "@type": "ItemList", itemListElement: (page === 1 && featured ? [featured, ...visible] : visible).map((post, index) => ({
          "@type": "ListItem", position: index + 1, name: post.title, url: absoluteBlogUrl(articleHref(post.slug)),
        })) },
      },
    ],
  };

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <header className={styles.heading}>
        <h1>Bike <span>Blogs &amp; Guides</span></h1>
        <p>Reviews, price guides, comparisons, maintenance tips, buying advice, and ownership help for Bangladesh riders.</p>
      </header>
      <div className={styles.container}>
        {page === 1 && featured && <FeaturedArticle post={featured} />}
        <BlogArchive key={page} page={page} posts={summaries} featured={featured} categories={categories} />
        {page === 1 && <BlogGuide />}
      </div>
    </main>
  );
}

