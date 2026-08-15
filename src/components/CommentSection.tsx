"use client";

import { useState, useEffect } from "react";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

interface Comment {
  id: string;
  content: string;
  rating: number;
  createdAt: string;
  user: { id: string; name: string };
}

interface CommentSectionProps {
  targetType: "COURSE" | "COLUMN" | "ARTICLE";
  targetId: string;
  isLoggedIn: boolean;
  lang: Lang;
}

export default function CommentSection({ targetType, targetId, isLoggedIn, lang }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchComments = () => {
    fetch(`/api/comments?type=${targetType}&id=${targetId}`)
      .then((res) => res.json())
      .then((data) => {
        setComments(data.comments || []);
        setAvgRating(data.avgRating || 0);
        setTotalRatings(data.totalRatings || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchComments();
  }, [targetType, targetId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, content: content.trim(), rating }),
      });

      if (res.status === 429) {
        setError(t(lang, "comment.tooFast"));
        return;
      }
      if (!res.ok) {
        setError(t(lang, "comment.failed"));
        return;
      }

      setContent("");
      setRating(0);
      setShowForm(false);
      fetchComments();
    } catch {
      setError(t(lang, "comment.networkError"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-8 text-center text-ink-light">{t(lang, "comment.loading")}</div>
    );
  }

  return (
    <div>
      {/* Rating Summary */}
      {totalRatings > 0 && (
        <div className="mb-6 flex items-center gap-4 rounded-sm bg-rice-paper-light border border-gold/20 p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-cinnabar">{avgRating.toFixed(1)}</div>
            <div className="flex gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className={star <= Math.round(avgRating) ? "text-gold" : "text-ink-light/20"}>★</span>
              ))}
            </div>
          </div>
          <div className="text-sm text-ink-light">{totalRatings} {t(lang, "comment.rateCount")}</div>
        </div>
      )}

      {/* Add Comment Button */}
      {isLoggedIn && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 btn-outline text-sm"
        >
          {t(lang, "comment.write")}
        </button>
      )}

      {/* Comment Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 border border-gold/20 rounded-sm bg-rice-paper-light p-4">
          {/* Rating Stars */}
          <div className="mb-3 flex items-center gap-2">
            <span className="text-sm text-ink-light">{t(lang, "comment.rating")}</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-2xl transition-colors ${
                    star <= (hoverRating || rating) ? "text-gold" : "text-ink-light/20"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          {/* Comment Text */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t(lang, "comment.placeholder")}
            maxLength={1000}
            rows={4}
            className="w-full rounded-sm border border-gold/20 bg-rice-paper p-3 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-ink-light/50">{content.length} / 1000</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setShowForm(false); setContent(""); setRating(0); }}
                className="btn-outline text-sm"
              >
                {t(lang, "comment.cancel")}
              </button>
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="btn-primary text-sm disabled:opacity-50"
              >
                {submitting ? t(lang, "comment.submitting") : t(lang, "comment.submit")}
              </button>
            </div>
          </div>
          {error && <p className="mt-2 text-sm text-cinnabar">{error}</p>}
        </form>
      )}

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="py-8 text-center text-ink-light">
          {isLoggedIn ? t(lang, "comment.empty.loggedIn") : t(lang, "comment.empty.loggedOut")}
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border-b border-gold/10 pb-4">
              <div className="mb-2 flex items-center gap-3">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-sm text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
                >
                  {comment.user.name.charAt(0)}
                </div>
                <div>
                  <span className="font-bold text-ink text-sm">{comment.user.name}</span>
                  {comment.rating > 0 && (
                    <span className="ml-2 text-gold text-sm">
                      {"★".repeat(comment.rating)}<span className="text-ink-light/20">{"★".repeat(5 - comment.rating)}</span>
                    </span>
                  )}
                </div>
                <span className="ml-auto text-xs text-ink-light/50">
                  {new Date(comment.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "zh-CN")}
                </span>
              </div>
              <p className="text-sm text-ink/80 whitespace-pre-wrap">{comment.content}</p>
            </div>
          ))}
        </div>
      )}

      {!isLoggedIn && (
        <div className="mt-6 text-center">
          <a href="/login" className="btn-outline text-sm">{t(lang, "comment.loginToComment")}</a>
        </div>
      )}
    </div>
  );
}
