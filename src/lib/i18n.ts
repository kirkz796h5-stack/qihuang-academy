import { cookies } from "next/headers";

// Re-export everything from the shared module
export type { Lang } from "./i18n-shared";
export { LANGS, DEFAULT_LANG, t, tArray, getCurrency } from "./i18n-shared";

import type { Lang } from "./i18n-shared";

export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const lang = cookieStore.get("lang")?.value as Lang | undefined;
  return lang === "en" ? "en" : "zh";
}
