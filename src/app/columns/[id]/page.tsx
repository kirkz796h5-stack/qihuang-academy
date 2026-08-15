import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hasPurchased } from "@/lib/data";
import { getLang, t } from "@/lib/i18n";
import { lc, categoryLabel } from "@/lib/content";
import { formatUSD } from "@/lib/currency";
import { isStripeEnabled } from "@/lib/stripe";
import Paywall from "@/components/Paywall";
import BookmarkButton from "@/components/BookmarkButton";
import ShareButton from "@/components/ShareButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const lang = await getLang();
  const column = await prisma.column.findUnique({
    where: { id },
    select: { title: true, titleEn: true, subtitle: true, subtitleEn: true, description: true, descriptionEn: true, author: true, authorEn: true },
  });

  if (!column) {
    return { title: t(lang, "site.notFound.column") };
  }

  const title = lc(lang, column.title, column.titleEn);
  const subtitle = lc(lang, column.subtitle, column.subtitleEn);
  const description = lc(lang, column.description, column.descriptionEn);

  return {
    title,
    description: subtitle || description.slice(0, 160),
    openGraph: {
      type: "website",
      title: `${title} | ${t(lang, "site.name")}`,
      description: subtitle || description.slice(0, 160),
      images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    },
  };
}

export default async function ColumnDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const lang = await getLang();
  const { id } = await params;
  const column = await prisma.column.findUnique({
    where: { id },
    include: {
      articles: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!column || !column.isPublished) {
    notFound();
  }

  const user = await getSession();
  const purchased = await hasPurchased("COLUMN", id);
  const isLoggedIn = !!user;

  const title = lc(lang, column.title, column.titleEn);
  const subtitle = lc(lang, column.subtitle, column.subtitleEn);
  const description = lc(lang, column.description, column.descriptionEn);
  const author = lc(lang, column.author, column.authorEn);
  const authorBio = lc(lang, column.authorBio, column.authorBioEn);

  return (
    <div className="bg-paper-texture min-h-screen">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <nav className="text-sm text-ink-light">
          <Link href="/" className="hover:text-cinnabar">{t(lang, "common.home")}</Link>
          <span className="mx-2">/</span>
          <Link href="/columns" className="hover:text-cinnabar">{t(lang, "nav.columns")}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{title}</span>
        </nav>
      </div>

      {/* Column Header */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Info */}
          <div className="lg:col-span-2">
            <div className="mb-3 flex items-center gap-3">
              <span className="tag">{categoryLabel(lang, column.category)}</span>
              <span className="text-sm text-ink-light">{column.articles.length} {t(lang, "columns.articles")}</span>
              <BookmarkButton targetType="COLUMN" targetId={id} isLoggedIn={isLoggedIn} lang={lang} />
              <ShareButton title={title} lang={lang} />
            </div>
            <h1 className="mb-3 text-3xl text-ink sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
              {title}
            </h1>
            {subtitle && (
              <p className="mb-4 text-lg text-ink-light">{subtitle}</p>
            )}
            <div className="prose-tcm mb-6">
              <p style={{ textIndent: 0 }}>{description}</p>
            </div>

            {/* Author Info */}
            <div className="border-classical rounded-sm bg-rice-paper-light p-5">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full text-xl text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #6B8E4E 0%, #4A6B35 100%)", fontFamily: "var(--font-brush)" }}
                >
                  {author.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-ink">{author}</h3>
                  {authorBio && (
                    <p className="text-sm text-ink-light">{authorBio}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Purchase Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 border-classical rounded-sm bg-rice-paper-light p-6" style={{ boxShadow: "var(--shadow-paper-lg)" }}>
              <div className="mb-4 text-center">
                {column.price === 0 ? (
                  <span className="price-tag text-4xl">{t(lang, "common.free")}</span>
                ) : (
                  <div className="flex items-baseline justify-center gap-3">
                    <span className="price-tag text-4xl">{formatUSD(column.price)}</span>
                    {column.originalPrice && column.originalPrice > column.price && (
                      <span className="text-lg text-ink-light/50 line-through">{formatUSD(column.originalPrice)}</span>
                    )}
                  </div>
                )}
              </div>

              {purchased ? (
                <div className="rounded-sm bg-bamboo/10 p-3 text-center text-sm font-bold text-bamboo">
                  {t(lang, "columns.purchased")}
                </div>
              ) : column.price === 0 ? (
                <div className="rounded-sm bg-bamboo/10 p-3 text-center text-sm font-bold text-bamboo">
                  {t(lang, "columns.freeColumn")}
                </div>
              ) : (
                <Paywall
                  contentType="COLUMN"
                  contentId={id}
                  price={column.price}
                  title={title}
                  isLoggedIn={isLoggedIn}
                  alreadyPurchased={purchased}
                  lang={lang}
                  stripeEnabled={isStripeEnabled()}
                />
              )}

              <div className="mt-6 space-y-2 border-t border-gold/20 pt-4 text-sm text-ink-light">
                <div className="flex justify-between">
                  <span>{t(lang, "columns.articleCount")}</span>
                  <span className="font-bold text-ink">{column.articles.length} {t(lang, "common.articles")}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t(lang, "columns.author")}</span>
                  <span className="font-bold text-ink">{author}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t(lang, "detail.access")}</span>
                  <span className="font-bold text-ink">{t(lang, "courses.permanentAccess")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Article List */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 className="section-title mb-8 text-center text-2xl">
          {t(lang, "columns.articleList")}
        </h2>

        {column.articles.length === 0 ? (
          <div className="py-12 text-center text-ink-light">{t(lang, "detail.articlesComingSoon")}</div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-3">
            {column.articles.map((article, index) => {
              const canAccess = article.isFree || purchased || column.price === 0;
              const articleTitle = lc(lang, article.title, article.titleEn);
              const articleSummary = lc(lang, article.summary, article.summaryEn);
              return (
                <Link
                  key={article.id}
                  href={`/columns/${id}/${article.id}`}
                  className={`flex items-start gap-4 rounded-sm border p-5 transition-colors ${
                    canAccess
                      ? "border-gold/20 bg-rice-paper-light hover:border-cinnabar/40 card-hover"
                      : "border-gold/10 bg-rice-paper-dark/30"
                  }`}
                >
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm text-sm font-bold"
                    style={{
                      background: canAccess ? "var(--color-indigo-blue)" : "var(--color-rice-paper-dark)",
                      color: canAccess ? "var(--color-rice-paper-light)" : "var(--color-ink-light)",
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-ink">{articleTitle}</h3>
                      {article.isFree && (
                        <span className="rounded-sm bg-bamboo/15 px-2 py-0.5 text-xs font-bold text-bamboo">{t(lang, "columns.preview")}</span>
                      )}
                      {!canAccess && (
                        <span className="text-xs text-cinnabar">🔒</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink-light/70 line-clamp-2">{articleSummary}</p>
                  </div>

                  <div className="flex-shrink-0 self-center text-cinnabar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
