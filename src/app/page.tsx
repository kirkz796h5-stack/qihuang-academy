import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getLang, t, tArray } from "@/lib/i18n";
import CourseCard from "@/components/CourseCard";
import ColumnCard from "@/components/ColumnCard";

export default async function HomePage() {
  const lang = await getLang();
  const [courses, columns] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true },
      include: { _count: { select: { chapters: true } } },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.column.findMany({
      where: { isPublished: true },
      include: { _count: { select: { articles: true } } },
      orderBy: { sortOrder: "asc" },
      take: 4,
    }),
  ]);

  const philosophyItems = tArray(lang, "home.philosophyItems");

  return (
    <div className="bg-paper-texture">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="ink-wash absolute inset-0" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Ctext x='50%25' y='50%25' font-size='180' text-anchor='middle' fill='%23A23B2E' font-family='serif'%3E醫%3C/text%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat",
            backgroundSize: "300px",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-3">
              <span className="h-px w-12 bg-gold" />
              <span className="text-sm font-bold tracking-widest text-gold-dark">{t(lang, "home.tagline")}</span>
              <span className="h-px w-12 bg-gold" />
            </div>
            <h1
              className="mb-6 text-5xl text-ink sm:text-7xl"
              style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.1em" }}
            >
              {t(lang, "home.title")}
            </h1>
            <p className="mx-auto mb-8 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink-light sm:text-xl">
              {t(lang, "home.subtitle")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/courses" className="btn-primary">
                {t(lang, "home.exploreCourses")}
              </Link>
              <Link href="/register" className="btn-outline">
                {t(lang, "home.freeRegister")}
              </Link>
            </div>

            {/* Stats */}
            <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-4">
              {[
                { num: `${courses.length}+`, label: t(lang, "home.stat.courses") },
                { num: `${columns.length}+`, label: t(lang, "home.stat.columns") },
                { num: t(lang, "home.stat.heritageNum"), label: t(lang, "home.stat.heritage") },
              ].map((stat) => (
                <div key={stat.label} className="border-classical rounded-sm p-4 text-center">
                  <div className="price-tag text-2xl sm:text-3xl">{stat.num}</div>
                  <div className="mt-1 text-xs text-ink-light sm:text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="bg-rice-paper-dark/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="section-title mb-10 text-center text-2xl sm:text-3xl">
            {t(lang, "home.philosophy")}
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
            {philosophyItems.map((item) => (
              <div key={item.title} className="border-classical rounded-sm bg-rice-paper-light p-6 text-center card-hover">
                <div
                  className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-sm text-3xl text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)", fontFamily: "var(--font-brush)" }}
                >
                  {item.icon}
                </div>
                <h3 className="mb-2 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-light">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-bold tracking-widest text-gold-dark">VIDEO COURSES</p>
              <h2 className="text-2xl text-ink sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                {t(lang, "home.featuredCourses")}
              </h2>
            </div>
            <Link href="/courses" className="text-sm font-bold text-cinnabar hover:text-cinnabar-dark">
              {t(lang, "home.viewAll")}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Columns */}
      <section className="bg-rice-paper-dark/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-bold tracking-widest text-gold-dark">WRITTEN COLUMNS</p>
              <h2 className="text-2xl text-ink sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                {t(lang, "home.popularColumns")}
              </h2>
            </div>
            <Link href="/columns" className="text-sm font-bold text-cinnabar hover:text-cinnabar-dark">
              {t(lang, "home.viewAll")}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {columns.map((column) => (
              <ColumnCard key={column.id} column={column} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="border-classical rounded-sm bg-rice-paper-light p-12" style={{ boxShadow: "var(--shadow-paper-lg)" }}>
            <div className="mb-4 text-5xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}>
              {t(lang, "home.foodAsMedicine")}
            </div>
            <h2 className="mb-4 text-2xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "home.cta.title")}
            </h2>
            <p className="mb-8 text-ink-light">
              {t(lang, "home.cta.desc")}
            </p>
            <Link href="/register" className="btn-primary">
              {t(lang, "home.cta.button")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
