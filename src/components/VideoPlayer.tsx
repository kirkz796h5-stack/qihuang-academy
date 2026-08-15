"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { t, type Lang } from "@/lib/i18n-shared";

interface VideoPlayerProps {
  videoUrl: string;
  isPreview: boolean;
  previewDuration?: number; // in seconds, default 300 (5 min)
  courseId?: string;
  lang?: Lang;
}

export default function VideoPlayer({
  videoUrl,
  isPreview,
  previewDuration = 300,
  courseId,
  lang = "zh",
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [timeWatched, setTimeWatched] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setTimeWatched(video.currentTime);
      if (isPreview && video.currentTime >= previewDuration) {
        video.pause();
        setShowPaywall(true);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => video.removeEventListener("timeupdate", handleTimeUpdate);
  }, [isPreview, previewDuration]);

  // Try to parse YouTube URL
  const isYouTube = videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be");
  const youtubeId = isYouTube
    ? videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/)?.[1]
    : null;

  if (isYouTube && youtubeId) {
    if (showPaywall) {
      return <PreviewEndedPaywall courseId={courseId} lang={lang} />;
    }
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-gold/30 bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}${isPreview ? `?start=0&end=${previewDuration}` : ""}`}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        {isPreview && (
          <div className="absolute right-3 top-3 rounded-sm bg-cinnabar/90 px-3 py-1 text-xs font-bold text-rice-paper-light">
            {lang === "en" ? `${t(lang, "video.preview")} (${Math.floor(previewDuration / 60)} min)` : `${t(lang, "video.preview")} ${Math.floor(previewDuration / 60)} ${t(lang, "courses.minutes")}`}
          </div>
        )}
      </div>
    );
  }

  if (showPaywall) {
    return <PreviewEndedPaywall courseId={courseId} lang={lang} />;
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-gold/30 bg-black">
      <video
        ref={videoRef}
        src={videoUrl}
        controls
        className="h-full w-full"
        preload="metadata"
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
      {isPreview && (
        <div className="pointer-events-none absolute right-3 top-3 rounded-sm bg-cinnabar/90 px-3 py-1 text-xs font-bold text-rice-paper-light">
          {lang === "en" ? `${t(lang, "video.preview")} (${Math.floor(previewDuration / 60)} min)` : `${t(lang, "video.preview")} ${Math.floor(previewDuration / 60)} ${t(lang, "courses.minutes")}`}
        </div>
      )}
    </div>
  );
}

function PreviewEndedPaywall({ courseId, lang }: { courseId?: string; lang: Lang }) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center rounded-sm border border-gold/30 bg-rice-paper-dark/50 p-8 text-center">
      <div className="mb-4 text-4xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}>
        {t(lang, "video.previewEndedShort")}
      </div>
      <p className="mb-6 max-w-md text-sm text-ink-light">
        {t(lang, "video.purchaseToWatch")}
      </p>
      {courseId && (
        <Link href={`/courses/${courseId}`} className="btn-primary">
          {t(lang, "video.buyNow")} →
        </Link>
      )}
    </div>
  );
}
