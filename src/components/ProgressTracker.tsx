"use client";

import { useState, useEffect, useCallback } from "react";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

interface Chapter {
  id: string;
  title: string;
  isFree: boolean;
}

interface ProgressTrackerProps {
  courseId: string;
  chapters: Chapter[];
  purchased: boolean;
  lang: Lang;
}

interface ProgressMap {
  [chapterId: string]: { completed: boolean; watchedSeconds: number };
}

export default function ProgressTracker({ courseId, chapters, purchased, lang }: ProgressTrackerProps) {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!purchased) {
      setLoading(false);
      return;
    }

    fetch(`/api/progress?courseId=${courseId}`)
      .then((res) => res.json())
      .then((data) => {
        const map: ProgressMap = {};
        data.progress?.forEach((p: any) => {
          map[p.chapterId] = { completed: p.completed, watchedSeconds: p.watchedSeconds };
        });
        setProgress(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [courseId, purchased]);

  const toggleComplete = useCallback(async (chapterId: string) => {
    const current = progress[chapterId];
    const newCompleted = !current?.completed;
    setProgress((prev) => ({
      ...prev,
      [chapterId]: { completed: newCompleted, watchedSeconds: current?.watchedSeconds || 0 },
    }));

    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chapterId, completed: newCompleted }),
    }).catch(() => {
      // Revert on error
      setProgress((prev) => ({
        ...prev,
        [chapterId]: { completed: !newCompleted, watchedSeconds: current?.watchedSeconds || 0 },
      }));
    });
  }, [progress]);

  if (!purchased || loading) return null;

  const completedCount = Object.values(progress).filter((p) => p.completed).length;
  const totalCount = chapters.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="mb-6 border-classical rounded-sm bg-rice-paper-light p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-bold text-ink">{t(lang, "progress.title")}</span>
        <span className="text-sm text-ink-light">{completedCount} / {totalCount} {t(lang, "progress.completed")}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-rice-paper-dark">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, background: "linear-gradient(90deg, #A23B2E, #C9503F)" }}
        />
      </div>
      <div className="mt-1 text-right text-xs text-ink-light/60">{percent}%</div>
    </div>
  );
}
