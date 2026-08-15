import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { lc, categoryLabel } from "@/lib/content";
import { formatUSD } from "@/lib/currency";

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    titleEn?: string | null;
    subtitle?: string | null;
    subtitleEn?: string | null;
    price: number;
    originalPrice?: number | null;
    teacher: string;
    teacherEn?: string | null;
    category: string;
    coverImage?: string | null;
    _count?: { chapters: number };
  };
  lang: Lang;
}

const coverGradients: string[] = [
  "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)",
  "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)",
  "linear-gradient(135deg, #6B8E4E 0%, #4A6B35 100%)",
  "linear-gradient(135deg, #C4A35A 0%, #A68A45 100%)",
  "linear-gradient(135deg, #8B4513 0%, #5D2F0D 100%)",
];

function getGradient(title: string): string {
  const index = title.charCodeAt(0) % coverGradients.length;
  return coverGradients[index];
}

export default function CourseCard({ course, lang }: CourseCardProps) {
  const chapterCount = course._count?.chapters ?? 0;
  const title = lc(lang, course.title, course.titleEn);
  const subtitle = lc(lang, course.subtitle, course.subtitleEn);
  const teacher = lc(lang, course.teacher, course.teacherEn);

  return (
    <Link href={`/courses/${course.id}`} className="card-hover block overflow-hidden rounded-sm border border-gold/20 bg-rice-paper-light" style={{ boxShadow: "var(--shadow-paper)" }}>
      {/* Cover */}
      <div
        className="relative flex h-40 items-center justify-center"
        style={{ background: course.coverImage ? `url(${course.coverImage})` : getGradient(course.title) }}
      >
        {!course.coverImage && (
          <span className="font-brush text-5xl text-rice-paper-light/90" style={{ fontFamily: "var(--font-brush)" }}>
            {lang === "en" ? (course.titleEn?.charAt(0) || course.title.charAt(0)) : course.title.charAt(0)}
          </span>
        )}
        <span className="absolute right-2 top-2 rounded-sm bg-ink/50 px-2 py-0.5 text-xs text-rice-paper-light">
          {categoryLabel(lang, course.category)}
        </span>
        {course.originalPrice && course.originalPrice > course.price && (
          <span className="absolute left-2 top-2 seal-stamp text-xs">
            {t(lang, "detail.sale")}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="mb-1 line-clamp-2 text-base font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          {title}
        </h3>
        {subtitle && (
          <p className="mb-2 line-clamp-1 text-xs text-ink-light/70">{subtitle}</p>
        )}
        <p className="mb-3 text-xs text-ink-light">
          {t(lang, "courses.teacher")}: {teacher} · {chapterCount} {t(lang, "courses.chapters")}
        </p>
        <div className="flex items-end justify-between">
          <div>
            {course.price === 0 ? (
              <span className="price-tag text-lg">{t(lang, "common.free")}</span>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="price-tag text-lg">{formatUSD(course.price)}</span>
                {course.originalPrice && course.originalPrice > course.price && (
                  <span className="text-xs text-ink-light/50 line-through">{formatUSD(course.originalPrice)}</span>
                )}
              </div>
            )}
          </div>
          <span className="text-xs text-cinnabar">
            {t(lang, "detail.viewDetails")}
          </span>
        </div>
      </div>
    </Link>
  );
}
