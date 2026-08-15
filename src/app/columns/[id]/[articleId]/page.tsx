import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hasPurchased } from "@/lib/data";
import { getLang, t } from "@/lib/i18n";
import { lc } from "@/lib/content";
import Paywall from "@/components/Paywall";
import CommentSection from "@/components/CommentSection";
import BookmarkButton from "@/components/BookmarkButton";
import ShareButton from "@/components/ShareButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; articleId: string }>;
}): Promise<Metadata> {
  const { articleId } = await params;
  const lang = await getLang();
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { title: true, titleEn: true, excerpt: true, excerptEn: true, column: { select: { title: true, titleEn: true } } },
  });

  if (!article) {
    return { title: t(lang, "site.notFound.article") };
  }

  const title = lc(lang, article.title, article.titleEn);
  const excerpt = lc(lang, article.excerpt, article.excerptEn);
  const columnTitle = lc(lang, article.column.title, article.column.titleEn);

  return {
    title,
    description: excerpt?.slice(0, 160) || columnTitle,
    openGraph: {
      type: "article",
      title: `${title} | ${t(lang, "site.name")}`,
      description: excerpt?.slice(0, 160) || "",
      images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string; articleId: string }>;
}) {
  const lang = await getLang();
  const { id, articleId } = await params;

  const column = await prisma.column.findUnique({
    where: { id },
    include: {
      articles: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!column || !column.isPublished) notFound();

  const article = column.articles.find((a) => a.id === articleId);
  if (!article) notFound();

  const user = await getSession();
  const purchased = await hasPurchased("COLUMN", id);
  const canAccess = article.isFree || purchased || column.price === 0;
  const isLoggedIn = !!user;

  const currentIndex = column.articles.findIndex((a) => a.id === articleId);
  const prevArticle = currentIndex > 0 ? column.articles[currentIndex - 1] : null;
  const nextArticle = currentIndex < column.articles.length - 1 ? column.articles[currentIndex + 1] : null;

  const columnTitle = lc(lang, column.title, column.titleEn);
  const articleTitle = lc(lang, article.title, article.titleEn);
  const articleSummary = lc(lang, article.summary, article.summaryEn);
  const articleContent = lc(lang, article.content, article.contentEn);
  const author = lc(lang, column.author, column.authorEn);

  return (
    <div className="bg-paper-texture min-h-screen">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <nav className="text-sm text-ink-light">
          <Link href="/" className="hover:text-cinnabar">{t(lang, "common.home")}</Link>
          <span className="mx-2">/</span>
          <Link href="/columns" className="hover:text-cinnabar">{t(lang, "nav.columns")}</Link>
          <span className="mx-2">/</span>
          <Link href={`/columns/${id}`} className="hover:text-cinnabar">{columnTitle}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{articleTitle}</span>
        </nav>
      </div>

      {/* Article Content */}
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="border-classical rounded-sm bg-rice-paper-light p-8 sm:p-12" style={{ boxShadow: "var(--shadow-paper)" }}>
          {/* Article Header */}
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center gap-2">
              {article.isFree && (
                <span className="rounded-sm bg-bamboo/15 px-2 py-0.5 text-xs font-bold text-bamboo">{t(lang, "columns.preview")}</span>
              )}
              <span className="text-xs text-ink-light/60">
                {author} · {t(lang, "detail.chapter")} {currentIndex + 1} {t(lang, "detail.chapterUnit")}
              </span>
              <BookmarkButton targetType="ARTICLE" targetId={articleId} isLoggedIn={isLoggedIn} lang={lang} />
              <ShareButton title={articleTitle} lang={lang} />
            </div>
            <h1 className="text-3xl text-ink sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
              {articleTitle}
            </h1>
            <p className="mt-3 text-ink-light">{articleSummary}</p>
          </div>

          <div className="divider-classical">
            <span style={{ fontFamily: "var(--font-brush)" }}>{t(lang, "detail.content")}</span>
          </div>

          {/* Article Body */}
          {canAccess ? (
            <div
              className="prose-tcm"
              dangerouslySetInnerHTML={{ __html: articleContent }}
            />
          ) : (
            <div className="relative">
              {/* Preview - show first portion of content */}
              <div
                className="prose-tcm max-h-96 overflow-hidden"
                dangerouslySetInnerHTML={{ __html: articleContent.substring(0, 500) + "..." }}
              />
              {/* Blur overlay */}
              <div className="paywall-overlay absolute bottom-0 left-0 right-0 h-48" />

              {/* Paywall */}
              <div className="mt-8">
                <Paywall
                  contentType="COLUMN"
                  contentId={id}
                  price={column.price}
                  title={columnTitle}
                  isLoggedIn={isLoggedIn}
                  alreadyPurchased={purchased}
                  lang={lang}
                />
              </div>
            </div>
          )}

          {/* Prev/Next Navigation */}
          {(prevArticle || nextArticle) && (
            <div className="mt-12 grid grid-cols-2 gap-4 border-t border-gold/20 pt-6">
              {prevArticle ? (
                <Link
                  href={`/columns/${id}/${prevArticle.id}`}
                  className="flex items-center gap-2 rounded-sm border border-gold/20 p-4 hover:border-cinnabar/40 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 text-cinnabar">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-xs text-ink-light">{t(lang, "detail.previous")}</p>
                    <p className="truncate text-sm font-bold text-ink">{lc(lang, prevArticle.title, prevArticle.titleEn)}</p>
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {nextArticle ? (
                <Link
                  href={`/columns/${id}/${nextArticle.id}`}
                  className="flex items-center justify-end gap-2 rounded-sm border border-gold/20 p-4 text-right hover:border-cinnabar/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-ink-light">{t(lang, "detail.next")}</p>
                    <p className="truncate text-sm font-bold text-ink">{lc(lang, nextArticle.title, nextArticle.titleEn)}</p>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 text-cinnabar">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </Link>
              ) : (
                <div />
              )}
            </div>
          )}
        </div>

        {/* Comments Section */}
        <div className="mt-8 border-classical rounded-sm bg-rice-paper-light p-8" style={{ boxShadow: "var(--shadow-paper)" }}>
          <h2 className="section-title mb-6 text-center text-xl">{t(lang, "detail.discussion")}</h2>
          <CommentSection targetType="ARTICLE" targetId={articleId} isLoggedIn={isLoggedIn} lang={lang} />
        </div>
      </div>
    </div>
  );
}
