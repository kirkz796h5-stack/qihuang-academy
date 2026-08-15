"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

interface SearchBarProps {
  lang?: Lang;
  placeholder?: string;
}

export default function SearchBar({ lang = "zh", placeholder }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const ph = placeholder || t(lang, "nav.search");

  return (
    <form onSubmit={handleSearch} className="relative flex items-center">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ph}
        className="w-full rounded-sm border border-gold/20 bg-rice-paper-light px-4 py-2 pl-10 text-sm text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
      />
      <svg
        className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-light/50"
        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-light/40 hover:text-ink"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </form>
  );
}
