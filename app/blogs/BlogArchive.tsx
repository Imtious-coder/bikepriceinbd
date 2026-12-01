"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CatalogIcon } from "../bikes/CatalogIcon";
import { articleHref, blogPageHref, formatBlogDate, POSTS_PER_PAGE, type BlogSummary } from "./blogIndex";
import styles from "./blogs.module.css";

function Byline({ post }: { post: BlogSummary }) {
  return (
    <div className={styles.byline}>
      <span className={styles.avatar} aria-hidden="true">
        <CatalogIcon name="profile" />
      </span>
      <div>
        <strong>{post.author}</strong>
        <span className={styles.bylineDetails}>
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readTimeMinutes} min read</span>
        </span>
      </div>
    </div>
  );
}

export function FeaturedArticle({ post }: { post: BlogSummary }) {
  return (
    <article className={styles.featured}>
      <Link href={articleHref(post.slug)} className={styles.featuredImage} aria-label={post.title} prefetch={false}>
        <Image src={post.cover.src} alt={post.cover.alt} fill priority sizes="(max-width: 767px) 96vw, (max-width: 1100px) 48vw, 540px" />
        <span>Featured</span>
      </Link>
      <div className={styles.featuredBody}>
        <span className={styles.category}>{post.category}</span>
        <h2><Link href={articleHref(post.slug)} prefetch={false}>{post.title}</Link></h2>
        <p>{post.excerpt}</p>
        <div className={styles.featuredFooter}>
          <Byline post={post} />
          <Link className={styles.primary} href={articleHref(post.slug)} prefetch={false}>Read Article <CatalogIcon name="arrow" /></Link>
        </div>
      </div>
    </article>
  );
}

function ArticleCard({ post }: { post: BlogSummary }) {
  return (
    <article className={styles.card}>
      <Link href={articleHref(post.slug)} className={styles.cardImage} aria-label={post.title} prefetch={false}>
        <Image src={post.cover.src} alt={post.cover.alt} fill sizes="(max-width: 599px) 28vw, (max-width: 849px) 48vw, (max-width: 1099px) 32vw, (max-width: 1320px) 20vw, 244px" />
      </Link>
      <div className={styles.cardBody}>
        <span className={styles.category}>{post.category}</span>
        <h3><Link href={articleHref(post.slug)} prefetch={false}>{post.title}</Link></h3>
        <p>{post.excerpt}</p>
        <div className={styles.cardFooter}>
          <Byline post={post} />
          <Link href={articleHref(post.slug)} className={styles.iconLink} aria-label={`Read ${post.title}`} prefetch={false}><CatalogIcon name="arrow" /></Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogArchive({ page, posts, featured, categories }: {
  page: number; posts: BlogSummary[]; featured?: BlogSummary; categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<"latest" | "oldest" | "quick">("latest");
  const [limit, setLimit] = useState(POSTS_PER_PAGE);

  const search = query.trim().toLowerCase();
  const custom = Boolean(search) || category !== "All" || sort !== "latest";
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
  const pool = custom && featured ? [...posts, featured] : posts;
  const matches = pool.filter((post) =>
    (category === "All" || post.category === category)
    && (!search || [post.title, post.excerpt, post.author, post.category, ...(post.tags ?? [])].join(" ").toLowerCase().includes(search)),
  );
  if (sort === "oldest") matches.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  if (sort === "quick") matches.sort((a, b) => a.readTimeMinutes - b.readTimeMinutes);
  if (custom && sort === "latest") matches.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const start = custom ? 0 : (page - 1) * POSTS_PER_PAGE;
  const visible = matches.slice(start, start + limit);
  const count = matches.length + (!custom && featured ? 1 : 0);

  return (
    <section id="articles" className={styles.archive} aria-labelledby="article-list-heading">
      <h2 id="article-list-heading" className="sr-only">Browse articles</h2>
      <div className={styles.controls}>
        <label className={styles.search}>
          <CatalogIcon name="search" /><span className="sr-only">Search articles</span>
          <input type="search" value={query} placeholder="Search articles…"
            onChange={(event) => { setQuery(event.target.value); setLimit(POSTS_PER_PAGE); }} />
        </label>
        <div className={styles.categories} role="group" aria-label="Article category">
          {["All", ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => { setCategory(name); setLimit(POSTS_PER_PAGE); }}>{name}</button>
          ))}
        </div>
      </div>
      <div className={styles.results}>
        <p aria-live="polite"><strong>{count}</strong> {count === 1 ? "article" : "articles"}</p>
        <label className={styles.sort}>Sort by
          <select value={sort} onChange={(event) => { setSort(event.target.value as typeof sort); setLimit(POSTS_PER_PAGE); }}>
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="quick">Quick reads</option>
          </select>
        </label>
      </div>
      {visible.length ? (
        <div className={styles.grid}>{visible.map((post) => <ArticleCard key={post.slug} post={post} />)}</div>
      ) : (
        <div className={styles.empty}>
          <p>No articles match your search.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("All"); setSort("latest"); setLimit(POSTS_PER_PAGE); }}>Clear filters</button>
        </div>
      )}
      {custom && visible.length < matches.length && (
        <button type="button" className={styles.more} onClick={() => setLimit(limit + POSTS_PER_PAGE)}>View More Articles <CatalogIcon name="arrow" /></button>
      )}
      {!custom && totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Article pages">
          {page > 1 && <Link href={`${blogPageHref(page - 1)}#articles`} prefetch={false}><CatalogIcon name="left" /> Previous Articles</Link>}
          {page < totalPages && <Link href={`${blogPageHref(page + 1)}#articles`} prefetch={false}>View More Articles <CatalogIcon name="arrow" /></Link>}
        </nav>
      )}
    </section>
  );
}
