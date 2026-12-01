import { getBikeBySlug } from "@/data/bike";
// import { blogPosts, getBlogBySlug, getRelatedPosts } from "@/data/blog";
import { blogPosts, getBlogBySlug, getRelatedPosts } from "@/data/Blog";
import { getBlogCover } from "@/data/BlogCovers";
import { BlogContentBlock } from "@/types/Blog";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogIcon } from "../../bikes/CatalogIcon";
import { absoluteBlogUrl, articleHref } from "../blogIndex";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatPrice(price?: string): string {
  if (!price || price.trim() === "") return "Price on request";
  const cleaned = price.replace(/BDT/gi, "").trim();
  return cleaned ? `৳ ${cleaned}` : "Price on request";
}

function renderBlock(block: BlogContentBlock, key: number) {
  switch (block.type) {
    case "heading":
      return (
        <h2 key={key} className="text-xl font-bold text-slate-900 mt-8 mb-3">
          {block.text}
        </h2>
      );
    case "paragraph":
      return (
        <p key={key} className="text-slate-600 leading-relaxed mb-4">
          {block.text}
        </p>
      );
    case "quote":
      return (
        <blockquote
          key={key}
          className="border-l-4 border-blue-300 bg-blue-50/50 rounded-r-xl px-5 py-4 my-6 text-slate-700 italic"
        >
          {block.text}
        </blockquote>
      );
    case "list":
      return (
        <ul key={key} className="list-disc pl-5 mb-4 space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="text-slate-600 leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      );
    case "image":
      return (
        <figure key={key} className="my-6">
          <div className="relative h-64 sm:h-80 rounded-xl overflow-hidden bg-slate-50">
            <Image src={block.src} alt={block.alt} fill className="object-cover" />
          </div>
          {block.caption && (
            <figcaption className="text-xs text-slate-400 text-center mt-2">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    default:
      return null;
  }
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  const cover = getBlogCover(post);
  const canonical = absoluteBlogUrl(articleHref(post.slug));
  return {
    title: `${post.title} | Bike price in bd`,
    description: post.excerpt,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      images: [{ url: absoluteBlogUrl(cover.src), alt: cover.alt }],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedBikes = (post.relatedBikeSlugs ?? [])
    .map((bikeSlug) => getBikeBySlug(bikeSlug))
    .filter((b): b is NonNullable<typeof b> => !!b);

  const relatedPosts = getRelatedPosts(post);
  const cover = getBlogCover(post);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: absoluteBlogUrl(articleHref(post.slug)),
    headline: post.title,
    description: post.excerpt,
    image: [absoluteBlogUrl(cover.src)],
    datePublished: post.publishedAt,
    author: {
      "@type": post.author.endsWith(" Editorial") ? "Organization" : "Person",
      name: post.author,
    },
    publisher: { "@type": "Organization", name: "Bike price in bd", url: absoluteBlogUrl("/") },
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] pb-16 pt-16 md:pt-[118px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />

      {/* Breadcrumb */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-sm text-slate-400">
          <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blogs" className="hover:text-blue-600 transition-colors">Blogs</Link>
          <span>/</span>
          <span className="text-slate-700 font-medium truncate">{post.title}</span>
        </nav>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Article header */}
        <span className="inline-block text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3">
          {post.category}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          {post.title}
        </h1>
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-blue-100 text-blue-700 [&>svg]:h-4 [&>svg]:w-4"><CatalogIcon name="profile" /></span>
          <span className="font-medium text-slate-600">{post.author}</span>
          <span>•</span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span>•</span>
          <span>{post.readTimeMinutes} min read</span>
        </div>

        {/* Cover image */}
        <figure className="mb-8">
          <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-blue-50/60 border border-blue-100">
            <Image src={cover.src} alt={cover.alt} fill className="object-cover" priority
              sizes="(max-width: 767px) 95vw, 720px" />
          </div>
          {cover.credit && (
            <figcaption className="mt-2 text-xs text-slate-600">
              <a className="underline" href={cover.credit.source}>Photo by {cover.credit.creator}</a>
              {" · "}<a className="underline" href={cover.credit.license}>{cover.credit.label}</a>
              {" · Resized and cropped for display"}
            </figcaption>
          )}
        </figure>

        {/* Article body */}
        <article className="bg-white border border-blue-100 rounded-2xl px-6 sm:px-10 py-8">
          {post.content.map((block, i) => renderBlock(block, i))}

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-blue-100">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Related bikes */}
        {relatedBikes.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Bikes Mentioned in This Article
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedBikes.map((bike) => (
                <Link
                  key={bike.slug}
                  href={`/bikes/${bike.slug}`}
                  className="group flex items-center gap-4 bg-white border border-blue-100 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.3)]"
                >
                  <div className="relative w-20 h-20 flex-shrink-0 bg-gradient-to-b from-slate-50 to-blue-50/60 rounded-xl">
                    <Image
                      src={bike.images?.primary || "/placeholder-bike.png"}
                      alt={bike.name}
                      fill
                      className="object-contain p-2"
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide mb-0.5">
                      {bike.brand}
                    </p>
                    <p className="text-sm font-bold text-slate-900 leading-snug truncate group-hover:text-blue-700 transition-colors">
                      {bike.name}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-1">
                      {formatPrice(bike.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Related articles */}
        {relatedPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 mb-4">More in {post.category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blogs/${related.slug}`}
                  className="group block bg-white border border-blue-100 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.3)]"
                >
                  <div className="relative h-32 bg-gradient-to-b from-slate-50 to-blue-50/60">
                    <Image
                      src={getBlogCover(related).src}
                      alt={getBlogCover(related).alt}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-700 transition-colors">
                      {related.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back link */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-semibold text-sm hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to all articles
          </Link>
        </div>
      </main>
    </div>
  );
}
