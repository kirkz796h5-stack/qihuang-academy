import { prisma } from "@/lib/prisma";
import { getLang, t } from "@/lib/i18n";
import CourseCard from "@/components/CourseCard";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const lang = await getLang();
  const { category } = await searchParams;
  const activeCategory = category || "all";

  const categories = [
    { key: "all", label: t(lang, "courses.category.all") },
    { key: "theory", label: t(lang, "courses.category.theory") },
    { key: "acupuncture", label: t(lang, "courses.category.acupuncture") },
    { key: "herbs", label: t(lang, "courses.category.herbs") },
    { key: "diagnosis", label: t(lang, "courses.category.diagnosis") },
    { key: "wellness", label: t(lang, "courses.category.wellness") },
  ];

  const courses = await prisma.course.findMany({
    where: {
      isPublished: true,
      ...(activeCategory !== "all" ? { category: activeCategory } : {}),
    },
    include: { _count: { select: { chapters: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-paper-texture min-h-screen">
      {/* Page Header */}
      <div className="border-b border-gold/20 bg-rice-paper-dark/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="text-center">
            <p className="mb-2 text-sm font-bold tracking-widest text-gold-dark">VIDEO COURSES</p>
            <h1 className="text-3xl text-ink sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "courses.title")}
            </h1>
            <p className="mt-3 text-ink-light">{t(lang, "courses.subtitle")}</p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="sticky top-[57px] z-30 border-b border-gold/20 bg-rice-paper-light/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-3 sm:px-6">
          {categories.map((cat) => (
            <a
              key={cat.key}
              href={cat.key === "all" ? "/courses" : `/courses?category=${cat.key}`}
              className={`rounded-sm px-4 py-1.5 text-sm font-bold transition-colors ${
                activeCategory === cat.key
                  ? "bg-cinnabar text-rice-paper-light"
                  : "text-ink hover:bg-rice-paper-dark"
              }`}
            >
              {cat.label}
            </a>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {courses.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mb-4 text-4xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-gold)" }}>
              {t(lang, "courses.empty")}
            </div>
            <p className="text-ink-light">{t(lang, "courses.emptyDesc")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
