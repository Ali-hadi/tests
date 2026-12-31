import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock3, Tag, UserRound } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import {
  formatNewsDate,
  getNewsPost,
  getNewsReadTime,
  getRelatedNewsPosts,
  getRelatedServices,
  type NewsArticleSection,
  type NewsArticleSubsection,
} from "@/lib/news";
import { absoluteUrl, createSeo, siteConfig } from "@/lib/seo";

function getBlogRouteHead(slug: string) {
  const post = getNewsPost(slug);
  const keywords = post
    ? [
        post.focusKeyword,
        post.title,
        post.category,
        post.source,
        ...post.tags,
        ...(post.secondaryKeywords ?? []),
        ...(post.longTailKeywords ?? []),
      ].filter((keyword): keyword is string => Boolean(keyword))
    : ["AI blog", "IT blog"];

  return createSeo({
    title: post
      ? post.seoTitle || `${post.title} | AiTouchSolutions Blog`
      : "Blog Article | AiTouchSolutions",
    description: post
      ? post.metaDescription || post.excerpt
      : "Read AI and IT blog details from AiTouchSolutions.",
    path: post ? `/blog/${post.slug}` : `/blog/${slug}`,
    image: post?.image,
    type: "article",
    keywords,
    noIndex: post ? !post.indexable : true,
    noFollow: !post,
    author: post?.indexable ? post.author : null,
    publishedAt: post?.publishedAt,
    updatedAt: post?.updatedAt,
  });
}

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => getBlogRouteHead(params.slug),
  loader: ({ params }) => {
    const post = getNewsPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  component: BlogDetailPage,
});

function BlogDetailPage() {
  const { post } = Route.useLoaderData();

  const relatedPosts = getRelatedNewsPosts(post, 3);
  const articleJsonLd = post.indexable
    ? {
        "@context": "https://schema.org",
        "@type": post.contentType === "pillar" ? "Article" : "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        image: [absoluteUrl(post.image)],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        author: {
          "@type": "Organization",
          name: post.author,
          url: siteConfig.url,
        },
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          logo: {
            "@type": "ImageObject",
            url: absoluteUrl("/logo-white.png"),
          },
        },
        mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
        keywords: post.tags.join(", "),
        articleSection: post.category,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        ...(post.supportingSources?.length
          ? {
              citation: post.supportingSources.map((source) => ({
                "@type": "CreativeWork",
                name: source.name,
                url: source.url,
              })),
            }
          : {}),
      }
    : null;
  const faqJsonLd =
    post.faq && post.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faq.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: absoluteUrl(`/blog/${post.slug}`),
      },
    ],
  };

  return (
    <>
      {articleJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}

      <section className="pt-32 pb-12 lg:pt-44 lg:pb-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <Reveal>
            <nav
              aria-label="Breadcrumb"
              className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link to="/" className="hover:text-teal">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link to="/blog" className="hover:text-teal">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="max-w-[32ch] truncate">
                  {post.title}
                </li>
              </ol>
            </nav>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] ${
                  post.category === "AI" ? "bg-teal/15 text-teal" : "bg-orange/15 text-orange"
                }`}
              >
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatNewsDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5" />
                {getNewsReadTime(post)} min read
              </span>
              {post.updatedAt && post.updatedAt !== post.publishedAt ? (
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Updated {formatNewsDate(post.updatedAt)}
                </span>
              ) : null}
            </div>
            <h1 className="mt-7 max-w-5xl font-display text-5xl font-bold leading-[0.95] tracking-[-0.04em] md:text-7xl lg:text-8xl">
              {post.title}
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground lg:text-xl">
              {post.excerpt}
            </p>
          </Reveal>
        </div>
      </section>

      {post.indexable ? (
        <section className="pb-16">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <Reveal>
              <div className="overflow-hidden rounded-md border border-border bg-ink">
                <img
                  src={post.image}
                  alt={post.imageAlt || post.title}
                  className="h-[340px] w-full object-cover opacity-90 md:h-[520px]"
                  loading="eager"
                />
                <div className="grid gap-px bg-border md:grid-cols-4">
                  {[
                    { label: "Source", value: post.source },
                    ...(post.indexable ? [{ label: "Author", value: post.author }] : []),
                    { label: "Category", value: post.category },
                    {
                      label: "Stored",
                      value: post.contentType === "pillar" ? "Pillar guide" : "JSON article",
                    },
                  ].map((item) => (
                    <div key={item.label} className="bg-ink p-5">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="font-display text-xl font-bold">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="pb-24 lg:pb-32">
        <div className="max-w-[1200px] mx-auto grid gap-12 px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10">
          <article className="min-w-0">
            {!post.indexable ? (
              <>
                <p className="mb-6 border-l-2 border-border bg-ink p-6 text-sm leading-relaxed text-muted-foreground">
                  Archived feed entry. The article source is linked below; this page is retained for
                  URL compatibility and is not an AiTouchSolutions editorial article.
                </p>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-10 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink hover:bg-teal-glow"
                >
                  Read the original at {post.source}
                </a>
              </>
            ) : null}

            {post.keyTakeaways.length > 0 ? (
              <Reveal>
                <div className="mb-10 border-l-2 border-teal bg-ink p-6 lg:p-8">
                  <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-teal">
                    Key takeaways
                  </p>
                  <div className="grid gap-4">
                    {post.keyTakeaways.map((takeaway) => (
                      <p key={takeaway} className="text-base leading-relaxed text-muted-foreground">
                        {takeaway}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ) : null}

            {post.content.length > 0 ? (
              <div className="space-y-12">
                {post.content.map((section, index) => (
                  <Reveal key={section.heading} delay={index % 4}>
                    <ArticleSection section={section} />
                  </Reveal>
                ))}
              </div>
            ) : null}

            <section
              className="mt-14 border-t border-border pt-10"
              aria-labelledby="article-sources"
            >
              <h2 id="article-sources" className="mb-5 font-display text-2xl font-bold">
                Sources and further reading
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {[{ name: post.source, url: post.url }, ...(post.supportingSources ?? [])]
                  .filter(
                    (source, index, all) =>
                      source.url && all.findIndex((item) => item.url === source.url) === index,
                  )
                  .map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal underline underline-offset-4"
                      >
                        {source.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </section>

            {post.indexable && post.faq && post.faq.length > 0 ? (
              <Reveal>
                <section className="mt-14 border-t border-border pt-12">
                  <h2 className="mb-7 font-display text-3xl font-bold tracking-tight lg:text-4xl">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-6">
                    {post.faq.map((faq) => (
                      <div key={faq.question}>
                        <h3 className="mb-2 font-display text-xl font-bold leading-tight">
                          {faq.question}
                        </h3>
                        <p className="text-base leading-8 text-muted-foreground lg:text-lg">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </Reveal>
            ) : null}

            {post.cta ? (
              <Reveal>
                <div className="mt-14 border-l-2 border-orange bg-ink p-6 lg:p-8">
                  <p className="mb-5 text-base leading-8 text-muted-foreground lg:text-lg">
                    {post.cta.text}
                  </p>
                  <a
                    href={post.cta.href}
                    className="inline-flex items-center gap-2 rounded-md bg-teal px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink"
                  >
                    {post.cta.label}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </Reveal>
            ) : null}

            {post.indexable ? (
              <Reveal>
                <div className="mt-14 border-t border-border pt-10">
                  <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-teal">
                    Related services
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {getRelatedServices(post).map((service) => (
                      <Link
                        key={service.href}
                        to={service.href}
                        className="rounded-md border border-border bg-ink px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-teal hover:text-teal"
                      >
                        {service.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </Reveal>
            ) : null}
          </article>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <div className="rounded-md border border-border bg-ink p-6">
                <div className="mb-5 flex items-center gap-2 text-teal">
                  <Tag className="h-4 w-4" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em]">Tags</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={1}>
              <div className="rounded-md border border-border bg-ink p-6">
                <div className="mb-5 flex items-center gap-2 text-orange">
                  <UserRound className="h-4 w-4" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em]">Editorial</p>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {post.contentType === "pillar"
                    ? "This editorial guide is rendered with internal routes, article schema, FAQ schema, tags, and metadata for search visibility."
                    : "This feed brief is retained for readers and URL compatibility, attributed to its source, and excluded from search indexes pending editorial review."}
                </p>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {relatedPosts.length > 0 ? (
        <section className="border-t border-border bg-ink py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <div className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-teal">
                  Related briefs
                </p>
                <h2 className="mt-4 font-display text-4xl font-bold tracking-tight">
                  Continue reading on this site.
                </h2>
              </div>
              <ArrowRight className="hidden h-7 w-7 text-orange md:block" />
            </div>
            <div className="grid gap-px bg-border md:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link
                  key={related.id}
                  to="/blog/$slug"
                  params={{ slug: related.slug }}
                  className="group bg-background p-6 transition-colors hover:bg-ink-2"
                >
                  <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {related.category} / {formatNewsDate(related.publishedAt)}
                  </p>
                  <h3 className="font-display text-2xl font-bold leading-tight group-hover:text-teal">
                    {related.title}
                  </h3>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                    {related.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function ArticleSection({ section }: { section: NewsArticleSection }) {
  return (
    <section>
      <h2 className="mb-5 font-display text-3xl font-bold tracking-tight lg:text-4xl">
        {section.heading}
      </h2>
      <ArticleBody body={section.body} />
      <ArticleList items={section.items} ordered={section.ordered} />
      {section.table ? <ArticleTable table={section.table} /> : null}
      {section.subsections && section.subsections.length > 0 ? (
        <div className="mt-8 space-y-8">
          {section.subsections.map((subsection) => (
            <ArticleSubsection key={subsection.heading} subsection={subsection} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function ArticleSubsection({ subsection }: { subsection: NewsArticleSubsection }) {
  return (
    <section>
      <h3 className="mb-3 font-display text-2xl font-bold leading-tight tracking-tight">
        {subsection.heading}
      </h3>
      <ArticleBody body={subsection.body} />
      <ArticleList items={subsection.items} ordered={subsection.ordered} />
    </section>
  );
}

function ArticleBody({ body }: { body?: string[] }) {
  if (!body || body.length === 0) return null;

  return (
    <div className="space-y-5">
      {body.map((paragraph, index) => (
        <p
          key={`${paragraph}-${index}`}
          className="text-base leading-8 text-muted-foreground lg:text-lg"
        >
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function ArticleList({ items, ordered }: { items?: string[]; ordered?: boolean }) {
  if (!items || items.length === 0) return null;

  const className = "mt-5 space-y-3 pl-5 text-base leading-8 text-muted-foreground lg:text-lg";

  if (ordered) {
    return (
      <ol className={`${className} list-decimal`}>
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="pl-2">
            {item}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className={`${className} list-disc marker:text-teal`}>
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="pl-2">
          {item}
        </li>
      ))}
    </ul>
  );
}

function ArticleTable({ table }: { table: NewsArticleSection["table"] }) {
  if (!table) return null;

  return (
    <div className="mt-7 overflow-x-auto rounded-md border border-border bg-ink">
      <table className="min-w-[760px] w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border">
            {table.columns.map((column) => (
              <th
                key={column}
                className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-teal"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr
              key={`${row.join("-")}-${rowIndex}`}
              className="border-b border-border last:border-b-0"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={`${cell}-${cellIndex}`}
                  className="px-4 py-3 leading-relaxed text-muted-foreground"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
