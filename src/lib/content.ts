import type { Lang } from "./i18n";

/**
 * Localized content helper.
 * Returns the English field value when lang is "en" and the En field exists,
 * otherwise falls back to the Chinese field.
 */
export function lc(lang: Lang, zh: string | null | undefined, en: string | null | undefined): string {
  if (lang === "en" && en) return en;
  return zh || en || "";
}

/**
 * Localized content helper for nullable fields.
 * Returns { value: string | null } for optional fields.
 */
export function lcOpt(lang: Lang, zh: string | null | undefined, en: string | null | undefined): string | null {
  if (lang === "en" && en) return en;
  return zh || null;
}

/**
 * Localized category label.
 */
export function categoryLabel(lang: Lang, category: string): string {
  const labels: Record<string, { zh: string; en: string }> = {
    theory: { zh: "中医理论", en: "TCM Theory" },
    acupuncture: { zh: "针灸推拿", en: "Acupuncture & Tui Na" },
    herbs: { zh: "中药方剂", en: "Herbs & Formulas" },
    diagnosis: { zh: "辨证论治", en: "Pattern Diagnosis" },
    wellness: { zh: "养生保健", en: "Wellness & Health" },
    general: { zh: "综合", en: "General" },
  };
  const label = labels[category];
  if (!label) return category;
  return lang === "en" ? label.en : label.zh;
}
