import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getLang, t } from "@/lib/i18n";
import { lc } from "@/lib/content";
import { formatUSD } from "@/lib/currency";

export default async function DashboardPage() {
  const lang = await getLang();
  const user = await getSession();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const purchases = await prisma.purchase.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const coursePurchases = purchases.filter((p) => p.contentType === "COURSE");
  const columnPurchases = purchases.filter((p) => p.contentType === "COLUMN");

  const courses = await Promise.all(
    coursePurchases.map(async (p) => {
      const course = await prisma.course.findUnique({
        where: { id: p.contentId },
        select: {
          id: true,
          title: true,
          titleEn: true,
          teacher: true,
          teacherEn: true,
          price: true,
          _count: { select: { chapters: true } },
        },
      });
      return course ? { ...course, purchasedAt: p.createdAt } : null;
    })
  );

  const columns = await Promise.all(
    columnPurchases.map(async (p) => {
      const column = await prisma.column.findUnique({
        where: { id: p.contentId },
        select: {
          id: true,
          title: true,
          titleEn: true,
          author: true,
          authorEn: true,
          price: true,
          _count: { select: { articles: true } },
        },
      });
      return column ? { ...column, purchasedAt: p.createdAt } : null;
    })
  );

  const validCourses = courses.filter(Boolean) as NonNullable<typeof courses[number]>[];
  const validColumns = columns.filter(Boolean) as NonNullable<typeof columns[number]>[];

  const courseProgressMap = new Map<string, { completed: number; total: number }>();
  for (const course of validCourses) {
    const chapters = await prisma.chapter.findMany({
      where: { courseId: course.id },
      select: { id: true },
    });
    const chapterIds = chapters.map((c) => c.id);
    const completedCount = await prisma.progress.count({
      where: {
        userId: user.id,
        chapterId: { in: chapterIds },
        completed: true,
      },
    });
    courseProgressMap.set(course.id, { completed: completedCount, total: chapters.length });
  }

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const bookmarkedCourses = await Promise.all(
    bookmarks.filter((b) => b.targetType === "COURSE").map(async (b) => {
      const course = await prisma.course.findUnique({
        where: { id: b.targetId },
        select: { id: true, title: true, titleEn: true, teacher: true, teacherEn: true, price: true },
      });
      return course;
    })
  );

  const bookmarkedColumns = await Promise.all(
    bookmarks.filter((b) => b.targetType === "COLUMN").map(async (b) => {
      const column = await prisma.column.findUnique({
        where: { id: b.targetId },
        select: { id: true, title: true, titleEn: true, author: true, authorEn: true, price: true },
      });
      return column;
    })
  );

  const validBookmarkedCourses = bookmarkedCourses.filter(Boolean) as NonNullable<typeof bookmarkedCourses[number]>[];
  const validBookmarkedColumns = bookmarkedColumns.filter(Boolean) as NonNullable<typeof bookmarkedColumns[number]>[];

  const totalCompleted = Array.from(courseProgressMap.values()).reduce((sum, p) => sum + p.completed, 0);

  return (
    <div className="bg-paper-texture min-h-screen">
      {/* Header */}
      <div className="border-b border-gold/20 bg-rice-paper-dark/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full text-2xl text-rice-paper-light"
              style={{ background: "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)", fontFamily: "var(--font-brush)" }}
            >
              {user.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl text-ink sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                {user.name}
              </h1>
              <p className="text-sm text-ink-light">{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Stats */}
        <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="border-classical rounded-sm bg-rice-paper-light p-5 text-center">
            <div className="price-tag text-3xl">{validCourses.length}</div>
            <div className="mt-1 text-sm text-ink-light">{t(lang, "dashboard.courseCount")}</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-5 text-center">
            <div className="price-tag text-3xl">{validColumns.length}</div>
            <div className="mt-1 text-sm text-ink-light">{t(lang, "dashboard.columnCount")}</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-5 text-center">
            <div className="price-tag text-3xl">{totalCompleted}</div>
            <div className="mt-1 text-sm text-ink-light">{t(lang, "dashboard.completed")}</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-5 text-center">
            <div className="price-tag text-3xl">
              {formatUSD(purchases.reduce((sum, p) => sum + p.price, 0))}
            </div>
            <div className="mt-1 text-sm text-ink-light">{t(lang, "dashboard.totalSpent")}</div>
          </div>
        </div>

        {/* My Courses with Progress */}
        <section className="mb-12">
          <h2 className="section-title mb-6 text-xl">
            {t(lang, "dashboard.myCourses")}
          </h2>
          {validCourses.length === 0 ? (
            <div className="rounded-sm border border-dashed border-gold/30 bg-rice-paper-light/50 p-12 text-center">
              <p className="mb-4 text-ink-light">{t(lang, "dashboard.empty")}</p>
              <Link href="/courses" className="btn-outline">{t(lang, "dashboard.goExplore")}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {validCourses.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="card-hover rounded-sm border border-gold/20 bg-rice-paper-light p-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-sm text-lg text-rice-paper-light"
                      style={{ background: "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)", fontFamily: "var(--font-brush)" }}
                    >
                      {lc(lang, course.title, course.titleEn).charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="truncate font-bold text-ink">{lc(lang, course.title, course.titleEn)}</h3>
                      <p className="text-xs text-ink-light">{lc(lang, course.teacher, course.teacherEn)} · {course._count.chapters} {t(lang, "common.chapters")}</p>
                    </div>
                  </div>
                  {(() => {
                    const prog = courseProgressMap.get(course.id);
                    if (!prog || prog.total === 0) return null;
                    const percent = Math.round((prog.completed / prog.total) * 100);
                    return (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-ink-light">
                          <span>{t(lang, "dashboard.progress")}</span>
                          <span>{prog.completed}/{prog.total} · {percent}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-rice-paper-dark">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${percent}%`, background: "linear-gradient(90deg, #A23B2E, #C9503F)" }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* My Columns */}
        <section className="mb-12">
          <h2 className="section-title mb-6 text-xl">
            {t(lang, "dashboard.myColumns")}
          </h2>
          {validColumns.length === 0 ? (
            <div className="rounded-sm border border-dashed border-gold/30 bg-rice-paper-light/50 p-12 text-center">
              <p className="mb-4 text-ink-light">{t(lang, "dashboard.empty")}</p>
              <Link href="/columns" className="btn-outline">{t(lang, "dashboard.goExplore")}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {validColumns.map((column) => (
                <Link
                  key={column.id}
                  href={`/columns/${column.id}`}
                  className="card-hover flex items-center gap-4 rounded-sm border border-gold/20 bg-rice-paper-light p-4"
                >
                  <div
                    className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-sm text-lg text-rice-paper-light"
                    style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
                  >
                    {lc(lang, column.title, column.titleEn).charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="truncate font-bold text-ink">{lc(lang, column.title, column.titleEn)}</h3>
                    <p className="text-xs text-ink-light">{lc(lang, column.author, column.authorEn)} · {column._count.articles} {t(lang, "common.articles")}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Bookmarks */}
        {(validBookmarkedCourses.length > 0 || validBookmarkedColumns.length > 0) && (
          <section>
            <h2 className="section-title mb-6 text-xl">
              {t(lang, "dashboard.myBookmarks")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {validBookmarkedCourses.map((course) => (
                <Link
                  key={`bm-c-${course.id}`}
                  href={`/courses/${course.id}`}
                  className="card-hover flex items-center gap-4 rounded-sm border border-gold/15 bg-rice-paper-light/70 p-4"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="flex-shrink-0 text-cinnabar">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <h3 className="truncate text-sm font-bold text-ink">{lc(lang, course.title, course.titleEn)}</h3>
                    <p className="text-xs text-ink-light">{lc(lang, course.teacher, course.teacherEn)} · {t(lang, "search.courses")}</p>
                  </div>
                </Link>
              ))}
              {validBookmarkedColumns.map((column) => (
                <Link
                  key={`bm-col-${column.id}`}
                  href={`/columns/${column.id}`}
                  className="card-hover flex items-center gap-4 rounded-sm border border-gold/15 bg-rice-paper-light/70 p-4"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="flex-shrink-0 text-cinnabar">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <h3 className="truncate text-sm font-bold text-ink">{lc(lang, column.title, column.titleEn)}</h3>
                    <p className="text-xs text-ink-light">{lc(lang, column.author, column.authorEn)} · {t(lang, "search.columns")}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
