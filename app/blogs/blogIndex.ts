import type { BlogPost } from "@/types/Blog";

export const BLOG_SITE_URL = "https://bikepriceinbangladesh.com";
export const POSTS_PER_PAGE = 10;
export const featuredSlug = "suzuki-gixxer-sf-250-review";

export type BlogSummary = Pick<BlogPost, "slug" | "title" | "excerpt" | "category" | "author" | "publishedAt" | "readTimeMinutes" | "tags"> & {
  cover: ReturnType<typeof import("@/data/BlogCovers").getBlogCover>;
};

export function blogPageHref(page: number) {
  return page === 1 ? "/blogs" : `/blogs?page=${page}`;
}

export function formatBlogDate(iso: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

export function articleHref(slug: string) {
  return `/blogs/${slug}`;
}

export function absoluteBlogUrl(path: string) {
  return new URL(path, BLOG_SITE_URL).href;
}
