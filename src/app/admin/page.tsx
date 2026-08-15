import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatUSD } from "@/lib/currency";

export default async function AdminPage() {
  const user = await getSession();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [
    userCount,
    courseCount,
    columnCount,
    chapterCount,
    articleCount,
    purchases,
    comments,
    bookmarks,
    recentUsers,
    courses,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.column.count(),
    prisma.chapter.count(),
    prisma.article.count(),
    prisma.purchase.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.comment.count(),
    prisma.bookmark.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.course.findMany({
      select: {
        id: true,
        title: true,
        price: true,
        teacher: true,
        _count: { select: { chapters: true } },
      },
    }),
  ]);

  const totalRevenue = purchases.reduce((sum, p) => sum + p.price, 0);
  const allPurchases = await prisma.purchase.findMany({ select: { price: true, contentType: true, contentId: true } });

  // Calculate course popularity
  const coursePopularity = new Map<string, { title: string; count: number; revenue: number }>();
  for (const p of allPurchases) {
    if (p.contentType === "COURSE") {
      const course = courses.find((c) => c.id === p.contentId);
      if (course) {
        const existing = coursePopularity.get(p.contentId) || { title: course.title, count: 0, revenue: 0 };
        existing.count++;
        existing.revenue += p.price;
        coursePopularity.set(p.contentId, existing);
      }
    }
  }

  const topCourses = Array.from(coursePopularity.values()).sort((a, b) => b.count - a.count).slice(0, 5);
  const coursePurchaseCount = allPurchases.filter((p) => p.contentType === "COURSE").length;
  const columnPurchaseCount = allPurchases.filter((p) => p.contentType === "COLUMN").length;

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
            管理后台
          </h1>
          <p className="mt-2 text-ink-light">欢迎回来，{user.name}</p>
        </div>

        {/* Stats Cards */}
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="border-classical rounded-sm bg-rice-paper-light p-6 text-center">
            <div className="price-tag text-3xl">{userCount}</div>
            <div className="mt-1 text-sm text-ink-light">注册用户</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-6 text-center">
            <div className="price-tag text-3xl">{formatUSD(totalRevenue)}</div>
            <div className="mt-1 text-sm text-ink-light">总收入</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-6 text-center">
            <div className="price-tag text-3xl">{allPurchases.length}</div>
            <div className="mt-1 text-sm text-ink-light">总订单数</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-6 text-center">
            <div className="price-tag text-3xl">{comments + bookmarks}</div>
            <div className="mt-1 text-sm text-ink-light">互动数（评论+收藏）</div>
          </div>
        </div>

        {/* Content Stats */}
        <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div className="border-classical rounded-sm bg-rice-paper-light p-4 text-center">
            <div className="text-2xl font-bold text-cinnabar">{courseCount}</div>
            <div className="text-xs text-ink-light">课程</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-4 text-center">
            <div className="text-2xl font-bold text-cinnabar">{chapterCount}</div>
            <div className="text-xs text-ink-light">章节</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-4 text-center">
            <div className="text-2xl font-bold text-cinnabar">{columnCount}</div>
            <div className="text-xs text-ink-light">专栏</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-4 text-center">
            <div className="text-2xl font-bold text-cinnabar">{articleCount}</div>
            <div className="text-xs text-ink-light">文章</div>
          </div>
          <div className="border-classical rounded-sm bg-rice-paper-light p-4 text-center">
            <div className="text-2xl font-bold text-cinnabar">{coursePurchaseCount + columnPurchaseCount}</div>
            <div className="text-xs text-ink-light">购买次数</div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Purchases */}
          <div className="border-classical rounded-sm bg-rice-paper-light p-6">
            <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              最近订单
            </h2>
            {purchases.length === 0 ? (
              <p className="text-sm text-ink-light">暂无订单</p>
            ) : (
              <div className="space-y-3">
                {purchases.map((p) => (
                  <div key={p.id} className="flex items-center justify-between border-b border-gold/10 pb-3">
                    <div>
                      <p className="text-sm font-bold text-ink">{p.user.name}</p>
                      <p className="text-xs text-ink-light">
                        {p.contentType === "COURSE" ? "课程" : "专栏"} · {new Date(p.createdAt).toLocaleDateString("zh-CN")}
                      </p>
                    </div>
                    <span className="price-tag">{formatUSD(p.price)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Courses */}
          <div className="border-classical rounded-sm bg-rice-paper-light p-6">
            <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              热门课程
            </h2>
            {topCourses.length === 0 ? (
              <p className="text-sm text-ink-light">暂无销售数据</p>
            ) : (
              <div className="space-y-3">
                {topCourses.map((course, index) => (
                  <div key={index} className="flex items-center gap-3 border-b border-gold/10 pb-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cinnabar/10 text-sm font-bold text-cinnabar">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{course.title}</p>
                      <p className="text-xs text-ink-light">{course.count} 次购买</p>
                    </div>
                    <span className="price-tag text-sm">{formatUSD(course.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Users */}
          <div className="border-classical rounded-sm bg-rice-paper-light p-6">
            <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              最新用户
            </h2>
            {recentUsers.length === 0 ? (
              <p className="text-sm text-ink-light">暂无用户</p>
            ) : (
              <div className="space-y-3">
                {recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 border-b border-gold/10 pb-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm text-rice-paper-light"
                      style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
                    >
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{u.name}</p>
                      <p className="truncate text-xs text-ink-light">{u.email}</p>
                    </div>
                    <span className="text-xs text-ink-light/50">
                      {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Management Links */}
          <div className="border-classical rounded-sm bg-rice-paper-light p-6">
            <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
              内容管理
            </h2>
            <div className="space-y-3">
              <Link href="/admin/courses" className="card-hover flex items-center gap-4 rounded-sm border border-gold/20 p-4">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-sm text-xl text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)", fontFamily: "var(--font-brush)" }}
                >
                  課
                </div>
                <div>
                  <h3 className="font-bold text-ink">课程管理</h3>
                  <p className="text-xs text-ink-light">{courseCount} 门课程 · {chapterCount} 个章节</p>
                </div>
              </Link>
              <Link href="/admin/columns" className="card-hover flex items-center gap-4 rounded-sm border border-gold/20 p-4">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-sm text-xl text-rice-paper-light"
                  style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
                >
                  文
                </div>
                <div>
                  <h3 className="font-bold text-ink">专栏管理</h3>
                  <p className="text-xs text-ink-light">{columnCount} 个专栏 · {articleCount} 篇文章</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
