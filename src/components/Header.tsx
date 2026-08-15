import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getLang, t, LANGS } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import SearchBar from "./SearchBar";

export default async function Header() {
  const user = await getSession();
  const lang = await getLang();

  return (
    <header className="sticky top-0 z-50 border-b border-gold/30 bg-rice-paper-light/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="seal-stamp text-lg" style={{ width: "40px", height: "40px", borderRadius: "4px", fontSize: "18px" }}>
            岐
          </div>
          <div>
            <h1 className="font-display text-xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "site.name")}
            </h1>
            <p className="text-xs text-gold-dark" style={{ letterSpacing: "0.15em" }}>
              QIHUANG ACADEMY
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 lg:flex">
          <Link href="/" className="text-sm font-bold text-ink hover:text-cinnabar transition-colors">
            {t(lang, "nav.home")}
          </Link>
          <Link href="/courses" className="text-sm font-bold text-ink hover:text-cinnabar transition-colors">
            {t(lang, "nav.courses")}
          </Link>
          <Link href="/columns" className="text-sm font-bold text-ink hover:text-cinnabar transition-colors">
            {t(lang, "nav.columns")}
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="text-sm font-bold text-indigo-blue hover:text-cinnabar transition-colors">
              {t(lang, "nav.admin")}
            </Link>
          )}
        </nav>

        {/* Search Bar (desktop) */}
        <div className="hidden flex-1 max-w-xs xl:block">
          <SearchBar lang={lang} />
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher currentLang={lang} />
          {user ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-sm border border-gold/40 px-3 py-1.5 text-sm text-ink hover:border-cinnabar hover:text-cinnabar transition-colors"
            >
              <span className="text-cinnabar">●</span>
              {user.name}
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="hidden rounded-sm px-3 py-1.5 text-sm font-bold text-ink hover:text-cinnabar transition-colors sm:block"
              >
                {t(lang, "nav.login")}
              </Link>
              <Link
                href="/register"
                className="rounded-sm bg-cinnabar px-3 py-1.5 text-sm font-bold text-rice-paper-light hover:bg-cinnabar-dark transition-colors"
              >
                {t(lang, "nav.register")}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="flex items-center justify-center gap-6 border-t border-gold/20 py-2 lg:hidden">
        <Link href="/" className="text-xs font-bold text-ink hover:text-cinnabar">{t(lang, "nav.home")}</Link>
        <Link href="/courses" className="text-xs font-bold text-ink hover:text-cinnabar">{t(lang, "nav.courses")}</Link>
        <Link href="/columns" className="text-xs font-bold text-ink hover:text-cinnabar">{t(lang, "nav.columns")}</Link>
        {user?.role === "ADMIN" && (
          <Link href="/admin" className="text-xs font-bold text-indigo-blue">{t(lang, "nav.admin")}</Link>
        )}
      </nav>
    </header>
  );
}
