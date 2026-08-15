import Link from "next/link";
import { getLegalDoc, type LegalDocKey } from "@/lib/legal-content";
import { getLang, t } from "@/lib/i18n";

export default async function LegalDoc({ docKey }: { docKey: LegalDocKey }) {
  const lang = await getLang();
  const doc = getLegalDoc(docKey, lang);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav className="mb-6 text-sm text-ink-light">
        <Link href="/" className="hover:text-cinnabar transition-colors">
          {t(lang, "common.home")}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{doc.title}</span>
      </nav>

      <header className="mb-10 border-b-2 border-gold/30 pb-6 text-center">
        <h1
          className="text-4xl text-ink"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {doc.title}
        </h1>
        <p className="mt-2 text-xs text-ink-light/70">{doc.lastUpdated}</p>
      </header>

      <article className="space-y-8">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2
              className="mb-3 text-lg font-bold text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {section.heading}
            </h2>
            <div className="space-y-3">
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-sm leading-7 text-ink-light">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-6">
                  {section.bullets.map((b, i) => (
                    <li key={i} className="text-sm leading-7 text-ink-light">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </article>

      <footer className="mt-12 border-t border-gold/20 pt-6 text-center text-xs text-ink-light/60">
        <Link href="/" className="hover:text-cinnabar transition-colors">
          ← {t(lang, "common.backHome")}
        </Link>
      </footer>
    </div>
  );
}
