import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { lc, categoryLabel } from "@/lib/content";
import { formatUSD } from "@/lib/currency";

interface ColumnCardProps {
  column: {
    id: string;
    title: string;
    titleEn?: string | null;
    subtitle?: string | null;
    subtitleEn?: string | null;
    price: number;
    originalPrice?: number | null;
    author: string;
    authorEn?: string | null;
    category: string;
    coverImage?: string | null;
    _count?: { articles: number };
  };
  lang: Lang;
}

const coverGradients: string[] = [
  "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)",
  "linear-gradient(135deg, #6B8E4E 0%, #4A6B35 100%)",
  "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)",
  "linear-gradient(135deg, #C4A35A 0%, #A68A45 100%)",
  "linear-gradient(135deg, #5D4037 0%, #3E2723 100%)",
];

function getGradient(title: string): string {
  const index = title.charCodeAt(0) % coverGradients.length;
  return coverGradients[index];
}

export default function ColumnCard({ column, lang }: ColumnCardProps) {
  const articleCount = column._count?.articles ?? 0;
  const title = lc(lang, column.title, column.titleEn);
  const subtitle = lc(lang, column.subtitle, column.subtitleEn);
  const author = lc(lang, column.author, column.authorEn);

  return (
    <Link href={`/columns/${column.id}`} className="card-hover flex overflow-hidden rounded-sm border border-gold/20 bg-rice-paper-light" style={{ boxShadow: "var(--shadow-paper)" }}>
      {/* Cover */}
      <div
        className="flex w-28 flex-shrink-0 items-center justify-center"
        style={{ background: column.coverImage ? `url(${column.coverImage})` : getGradient(column.title) }}
      >
        {!column.coverImage && (
          <span className="font-brush text-3xl text-rice-paper-light/90" style={{ fontFamily: "var(--font-brush)", writingMode: "vertical-rl" }}>
            {lang === "en" ? (column.titleEn?.slice(0, 4) || column.title.slice(0, 4)) : column.title.slice(0, 4)}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="tag">{categoryLabel(lang, column.category)}</span>
            {articleCount > 0 && (
              <span className="text-xs text-ink-light/60">{articleCount} {t(lang, "columns.articles")}</span>
            )}
          </div>
          <h3 className="mb-1 line-clamp-2 text-base font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </h3>
          {subtitle && (
            <p className="line-clamp-1 text-xs text-ink-light/70">{subtitle}</p>
          )}
        </div>
        <div className="flex items-end justify-between">
          <div>
            {column.price === 0 ? (
              <span className="price-tag text-lg">{t(lang, "common.free")}</span>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="price-tag text-lg">{formatUSD(column.price)}</span>
                {column.originalPrice && column.originalPrice > column.price && (
                  <span className="text-xs text-ink-light/50 line-through">{formatUSD(column.originalPrice)}</span>
                )}
              </div>
            )}
          </div>
          <span className="text-xs text-ink-light">{t(lang, "columns.author")}: {author}</span>
        </div>
      </div>
    </Link>
  );
}
