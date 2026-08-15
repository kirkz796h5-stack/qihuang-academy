"use client";

import { useState, useEffect } from "react";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

interface BookmarkButtonProps {
  targetType: "COURSE" | "COLUMN" | "ARTICLE";
  targetId: string;
  isLoggedIn: boolean;
  lang: Lang;
}

export default function BookmarkButton({ targetType, targetId, isLoggedIn, lang }: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    fetch(`/api/bookmarks?type=${targetType}`)
      .then((res) => res.json())
      .then((data) => {
        const found = data.bookmarks?.some((b: any) => b.targetId === targetId);
        setBookmarked(!!found);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [targetType, targetId, isLoggedIn]);

  const toggle = async () => {
    if (!isLoggedIn) return;
    setLoading(true);

    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      const data = await res.json();
      setBookmarked(data.bookmarked);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) return null;

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-sm transition-colors ${
        bookmarked
          ? "border-cinnabar/40 bg-cinnabar/10 text-cinnabar"
          : "border-gold/20 bg-rice-paper-light text-ink-light hover:border-cinnabar/30"
      }`}
      title={bookmarked ? t(lang, "bookmark.remove") : t(lang, "bookmark.bookmark")}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill={bookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      <span>{bookmarked ? t(lang, "bookmark.bookmarked") : t(lang, "bookmark.bookmark")}</span>
    </button>
  );
}
