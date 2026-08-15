import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper-texture px-4">
      <div className="max-w-lg text-center">
        <div className="mb-6 flex justify-center gap-4">
          <div className="seal-stamp" style={{ width: "60px", height: "60px", borderRadius: "4px", fontSize: "28px" }}>
            404
          </div>
        </div>
        <h1 className="mb-4 text-3xl text-ink sm:text-4xl" style={{ fontFamily: "var(--font-brush)" }}>
          页面未找到
        </h1>
        <p className="mb-2 text-lg text-ink-light" style={{ fontFamily: "var(--font-display)" }}>
          Page Not Found
        </p>
        <p className="mb-8 text-sm text-ink-light/70">
          您访问的页面不存在或已移除
          <br />
          The page you are looking for does not exist or has been removed.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn-primary">
            返回首页 / Back to Home →
          </Link>
          <Link href="/courses" className="btn-outline">
            浏览课程 / Browse Courses
          </Link>
        </div>

        <div className="mt-12 divider-classical">
          <span style={{ fontFamily: "var(--font-brush)", fontSize: "1.2rem", color: "var(--color-gold)" }}>岐黄之道</span>
        </div>
      </div>
    </div>
  );
}
