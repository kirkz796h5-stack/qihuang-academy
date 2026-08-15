"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export default function LanguageSwitcher({ currentLang }: { currentLang: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function switchLang(lang: string) {
    document.cookie = `lang=${lang};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
    setOpen(false);
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-sm border border-gold/40 px-2.5 py-1.5 text-xs font-bold text-ink transition-colors hover:border-cinnabar hover:text-cinnabar"
      >
        <span>{currentLang === "en" ? "EN" : "中"}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-28 rounded-sm border border-gold/30 bg-rice-paper-light py-1 shadow-lg">
          <button
            onClick={() => switchLang("zh")}
            className={`flex w-full items-center px-3 py-2 text-xs font-bold transition-colors hover:bg-rice-paper-dark ${currentLang === "zh" ? "text-cinnabar" : "text-ink"}`}
          >
            中文 {currentLang === "zh" && <span className="ml-auto">✓</span>}
          </button>
          <button
            onClick={() => switchLang("en")}
            className={`flex w-full items-center px-3 py-2 text-xs font-bold transition-colors hover:bg-rice-paper-dark ${currentLang === "en" ? "text-cinnabar" : "text-ink"}`}
          >
            English {currentLang === "en" && <span className="ml-auto">✓</span>}
          </button>
        </div>
      )}
    </div>
  );
}
