import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getLang, t } from "@/lib/i18n";
import { lc } from "@/lib/content";
import CourseCard from "@/components/CourseCard";
import ColumnCard from "@/components/ColumnCard";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const lang = await getLang();
  const query = q?.trim() || "";

  let courses: any[] = [];
  let columns: any[] = [];
  let articles: any[] = [];

  if (query) {
    [courses, columns, articles] = await Promise.all([
      prisma.course.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { subtitle: { contains: query } },
            { description: { contains: query } },
            { teacher: { contains: query } },
            { titleEn: { contains: query } },
            { subtitleEn: { contains: query } },
            { descriptionEn: { contains: query } },
            { teacherEn: { contains: query } },
          ],
        },
        include: { _count: { select: { chapters: true } } },
      }),
      prisma.column.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { subtitle: { contains: query } },
            { description: { contains: query } },
            { author: { contains: query } },
            { titleEn: { contains: query } },
            { subtitleEn: { contains: query } },
            { descriptionEn: { contains: query } },
            { authorEn: { contains: query } },
          ],
        },
        include: { _count: { select: { articles: true } } },
      }),
      prisma.article.findMany({
        where: {
          column: { isPublished: true },
          OR: [
            { title: { contains: query } },
            { excerpt: { contains: query } },
            { titleEn: { contains: query } },
            { excerptEn: { contains: query } },
          ],
        },
        include: { column: { select: { title: true, titleEn: true } } },
      }),
    ]);
  }

  const total = courses.length + columns.length + articles.length;

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="border-b border-gold/20 bg-rice-paper-dark/30">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="mb-2 text-sm font-bold tracking-widest text-gold-dark">SEARCH</p>
          <h1 className="text-3xl text-ink sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
            {t(lang, "search.title")}
          </h1>
          <p className="mt-2 text-ink-light">
            &ldquo;{query}&rdquo; — {total} {t(lang, "search.results")}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {total === 0 ? (
          <div className="py-20 text-center">
            <div className="mb-4 text-4xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-gold)" }}>
              {t(lang, "search.noResults")}
            </div>
            <p className="text-ink-light">{t(lang, "search.noResultsDesc")}</p>
            <Link href="/courses" className="btn-primary mt-6 inline-flex">
              {t(lang, "search.browseCourses")}
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {courses.length > 0 && (
              <section>
                <h2 className="mb-6 text-xl font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {t(lang, "search.courses")} ({courses.length})
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {courses.map((c) => <CourseCard key={c.id} course={c} lang={lang} />)}
                </div>
              </section>
            )}

            {columns.length > 0 && (
              <section>
                <h2 className="mb-6 text-xl font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {t(lang, "search.columns")} ({columns.length})
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {columns.map((c) => <ColumnCard key={c.id} column={c} lang={lang} />)}
                </div>
              </section>
            )}

            {articles.length > 0 && (
              <section>
                <h2 className="mb-6 text-xl font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {t(lang, "search.articles")} ({articles.length})
                </h2>
                <div className="mx-auto max-w-4xl space-y-3">
                  {articles.map((a) => (
                    <Link
                      key={a.id}
                      href={`/columns/${a.columnId}/${a.id}`}
                      className="block rounded-sm border border-gold/20 bg-rice-paper-light p-4 transition-colors hover:border-cinnabar/40"
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-sm bg-bamboo/10 px-2 py-0.5 text-xs font-bold text-bamboo">
                          {t(lang, "search.articles")}
                        </span>
                        {a.isFree && <span className="text-xs font-bold text-cinnabar">{t(lang, "columns.preview")}</span>}
                      </div>
                      <h3 className="mt-1 font-bold text-ink">{lc(lang, a.title, a.titleEn)}</h3>
                      {a.excerpt && <p className="mt-0.5 text-sm text-ink-light line-clamp-1">{lc(lang, a.excerpt, a.excerptEn)}</p>}
                      <p className="mt-1 text-xs text-ink-light/60">{lc(lang, a.column.title, a.column.titleEn)}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
