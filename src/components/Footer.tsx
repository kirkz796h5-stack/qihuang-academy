import Link from "next/link";
import { getLang, t } from "@/lib/i18n";
import { LEGAL_LINKS } from "@/lib/legal-content";

export default async function Footer() {
  const lang = await getLang();

  return (
    <footer className="mt-16 border-t-2 border-gold/30 bg-rice-paper-dark/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="seal-stamp" style={{ width: "36px", height: "36px", borderRadius: "4px", fontSize: "16px" }}>
                岐
              </div>
              <div>
                <h2 className="font-display text-lg text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {t(lang, "site.name")}
                </h2>
                <p className="text-xs text-gold-dark" style={{ letterSpacing: "0.15em" }}>
                  QIHUANG ACADEMY
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-light">
              {t(lang, "footer.about")}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "footer.quickLinks")}
            </h3>
            <ul className="space-y-2 text-sm text-ink-light">
              <li><Link href="/courses" className="hover:text-cinnabar transition-colors">{t(lang, "nav.courses")}</Link></li>
              <li><Link href="/columns" className="hover:text-cinnabar transition-colors">{t(lang, "nav.columns")}</Link></li>
              <li><Link href="/dashboard" className="hover:text-cinnabar transition-colors">{t(lang, "nav.dashboard")}</Link></li>
              <li><Link href="/search" className="hover:text-cinnabar transition-colors">{t(lang, "footer.search")}</Link></li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              {t(lang, "footer.aboutUs")}
            </h3>
            <ul className="space-y-2 text-sm text-ink-light">
              <li>contact@qihuang.academy</li>
              <li>{t(lang, "footer.motto")}</li>
            </ul>
          </div>
        </div>

        <div className="divider-classical">
          <span style={{ fontFamily: "var(--font-brush)", fontSize: "1.2rem" }}>{t(lang, "footer.theWay")}</span>
        </div>

        <p className="text-center text-xs text-ink-light/60">
          {t(lang, "footer.copyright")}
        </p>

        {/* Legal links */}
        <div className="mt-3 flex items-center justify-center gap-4 text-xs">
          <span className="text-ink-light/40">{t(lang, "footer.legal")}:</span>
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-ink-light/70 underline-offset-4 hover:text-cinnabar hover:underline transition-colors"
            >
              {t(lang, link.key)}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
