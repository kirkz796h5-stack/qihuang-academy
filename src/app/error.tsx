"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-paper-texture px-4">
      <div className="max-w-md text-center">
        <div className="mb-6 text-6xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}>
          出錯了
        </div>
        <h2 className="mb-3 text-xl font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          Something went wrong
        </h2>
        <p className="mb-6 text-sm text-ink-light">
          {error.message || "页面加载时发生错误，请重试"}
        </p>
        <button
          onClick={reset}
          className="btn-primary"
        >
          重试 / Retry
        </button>
      </div>
    </div>
  );
}
