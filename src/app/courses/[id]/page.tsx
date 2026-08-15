import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hasPurchased } from "@/lib/data";
import { getLang, t } from "@/lib/i18n";
import { lc, categoryLabel } from "@/lib/content";
import { formatUSD, convertPrice } from "@/lib/currency";
import { isStripeEnabled } from "@/lib/stripe";
import Paywall from "@/components/Paywall";
import VideoPlayer from "@/components/VideoPlayer";
import ProgressTracker from "@/components/ProgressTracker";
import CommentSection from "@/components/CommentSection";
import BookmarkButton from "@/components/BookmarkButton";
import ShareButton from "@/components/ShareButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const lang = await getLang();
  const course = await prisma.course.findUnique({
    where: { id },
    select: { title: true, titleEn: true, subtitle: true, subtitleEn: true, description: true, descriptionEn: true, teacher: true, teacherEn: true, price: true },
  });

  if (!course) {
    return { title: t(lang, "site.notFound.course") };
  }

  const title = lc(lang, course.title, course.titleEn);
  const subtitle = lc(lang, course.subtitle, course.subtitleEn);
  const description = lc(lang, course.description, course.descriptionEn);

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

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const lang = await getLang();
  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      chapters: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!course || !course.isPublished) {
    notFound();
  }

  const user = await getSession();
  const purchased = await hasPurchased("COURSE", id);
  const isLoggedIn = !!user;

  const previewChapter = course.chapters.find((c) => c.isFree) || course.chapters[0];

  const title = lc(lang, course.title, course.titleEn);
  const subtitle = lc(lang, course.subtitle, course.subtitleEn);
  const description = lc(lang, course.description, course.descriptionEn);
  const teacher = lc(lang, course.teacher, course.teacherEn);
  const teacherBio = lc(lang, course.teacherBio, course.teacherBioEn);
  const siteName = t(lang, "site.name");

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: title,
    description: subtitle || description.slice(0, 200),
    provider: {
      "@type": "Organization",
      name: siteName,
      sameAs: "https://qihuang.academy",
    },
    instructor: {
      "@type": "Person",
      name: teacher,
    },
    offers: {
      "@type": "Offer",
      price: convertPrice(course.price, "USD"),
      priceCurrency: "USD",
    },
  };

  return (
    <div className="bg-paper-texture min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <nav className="text-sm text-ink-light">
          <Link href="/" className="hover:text-cinnabar">{t(lang, "common.home")}</Link>
          <span className="mx-2">/</span>
          <Link href="/courses" className="hover:text-cinnabar">{t(lang, "nav.courses")}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{title}</span>
        </nav>
      </div>

      {/* Course Header */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Info */}
          <div className="lg:col-span-2">
            <div className="mb-3 flex items-center gap-3">
              <span className="tag">{categoryLabel(lang, course.category)}</span>
              {course.chapters.length > 0 && (
                <span className="text-sm text-ink-light">{course.chapters.length} {t(lang, "courses.chapters")}</span>
              )}
              <BookmarkButton targetType="COURSE" targetId={id} isLoggedIn={isLoggedIn} lang={lang} />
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

            {/* Teacher Info */}
            <div className="border-classical rounded-sm bg-rice-paper-light p-5">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full text-xl text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
                >
                  {teacher.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-ink">{teacher}</h3>
                  {teacherBio && (
                    <p className="text-sm text-ink-light">{teacherBio}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Tracker */}
            {purchased && course.chapters.length > 0 && (
              <ProgressTracker courseId={id} chapters={course.chapters} purchased={purchased} lang={lang} />
            )}
          </div>

          {/* Sidebar - Purchase Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 border-classical rounded-sm bg-rice-paper-light p-6" style={{ boxShadow: "var(--shadow-paper-lg)" }}>
              {/* Video Preview */}
              {previewChapter && previewChapter.videoUrl && (
                <div className="mb-4 overflow-hidden rounded-sm">
                  <VideoPlayer
                    videoUrl={previewChapter.videoUrl}
                    isPreview={true}
                    previewDuration={300}
                    lang={lang}
                  />
                </div>
              )}

              {/* Price */}
              <div className="mb-4 text-center">
                {course.price === 0 ? (
                  <span className="price-tag text-4xl">{t(lang, "common.free")}</span>
                ) : (
                  <div className="flex items-baseline justify-center gap-3">
                    <span className="price-tag text-4xl">{formatUSD(course.price)}</span>
                    {course.originalPrice && course.originalPrice > course.price && (
                      <span className="text-lg text-ink-light/50 line-through">{formatUSD(course.originalPrice)}</span>
                    )}
                  </div>
                )}
              </div>

              {purchased ? (
                <div className="rounded-sm bg-bamboo/10 p-3 text-center text-sm font-bold text-bamboo">
                  {t(lang, "courses.purchased")}
                </div>
              ) : course.price === 0 ? (
                <div className="rounded-sm bg-bamboo/10 p-3 text-center text-sm font-bold text-bamboo">
                  {t(lang, "courses.freeCourse")}
                </div>
              ) : (
                <Paywall
                  contentType="COURSE"
                  contentId={id}
                  price={course.price}
                  title={title}
                  isLoggedIn={isLoggedIn}
                  alreadyPurchased={purchased}
                  lang={lang}
                  stripeEnabled={isStripeEnabled()}
                />
              )}

              <div className="mt-6 space-y-2 border-t border-gold/20 pt-4 text-sm text-ink-light">
                <div className="flex justify-between">
                  <span>{t(lang, "courses.chapterCount")}</span>
                  <span className="font-bold text-ink">{course.chapters.length} {t(lang, "common.chapters")}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t(lang, "courses.teacher")}</span>
                  <span className="font-bold text-ink">{teacher}</span>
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

      {/* Chapter List */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 className="section-title mb-8 text-center text-2xl">
          {t(lang, "courses.viewAllChapters")}
        </h2>

        {course.chapters.length === 0 ? (
          <div className="py-12 text-center text-ink-light">{t(lang, "courses.chaptersComingSoon")}</div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-3">
            {course.chapters.map((chapter, index) => {
              const canAccess = chapter.isFree || purchased || course.price === 0;
              const chapterTitle = lc(lang, chapter.title, chapter.titleEn);
              return (
                <div
                  key={chapter.id}
                  className={`flex items-center gap-4 rounded-sm border p-4 transition-colors ${
                    canAccess
                      ? "border-gold/20 bg-rice-paper-light hover:border-cinnabar/40"
                      : "border-gold/10 bg-rice-paper-dark/30"
                  }`}
                >
                  {/* Chapter Number */}
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm text-sm font-bold"
                    style={{
                      background: canAccess ? "var(--color-cinnabar)" : "var(--color-rice-paper-dark)",
                      color: canAccess ? "var(--color-rice-paper-light)" : "var(--color-ink-light)",
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* Chapter Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-ink">{chapterTitle}</h3>
                      {chapter.isFree && (
                        <span className="rounded-sm bg-bamboo/15 px-2 py-0.5 text-xs font-bold text-bamboo">{t(lang, "courses.preview")}</span>
                      )}
                      {!canAccess && (
                        <span className="text-xs text-cinnabar">🔒 {t(lang, "courses.locked")}</span>
                      )}
                    </div>
                    {chapter.duration > 0 && (
                      <p className="mt-0.5 text-xs text-ink-light/50">{chapter.duration} {t(lang, "courses.minutes")}</p>
                    )}
                  </div>

                  {/* Play Button */}
                  {canAccess ? (
                    <a
                      href={chapter.videoUrl || "#"}
                      target={chapter.videoUrl ? "_blank" : undefined}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-cinnabar/10 text-cinnabar hover:bg-cinnabar hover:text-rice-paper-light transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </a>
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/10 text-ink-light/50">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Comments & Reviews Section */}
      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <h2 className="section-title mb-8 text-center text-2xl">
          {t(lang, "detail.studentReviews")}
        </h2>
        <CommentSection targetType="COURSE" targetId={id} isLoggedIn={isLoggedIn} lang={lang} />
      </div>
    </div>
  );
}
