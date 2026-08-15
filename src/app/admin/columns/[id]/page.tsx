import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createArticle, deleteArticle } from "../../actions";

export default async function AdminColumnDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { id } = await params;
  const column = await prisma.column.findUnique({
    where: { id },
    include: { articles: { orderBy: { sortOrder: "asc" } } },
  });

  if (!column) notFound();

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <Link href="/admin/columns" className="text-sm text-ink-light hover:text-cinnabar">← 返回专栏列表</Link>
        </div>

        <h1 className="mb-2 text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
          {column.title}
        </h1>
        <p className="mb-8 text-ink-light">管理专栏文章</p>

        {/* Add Article Form */}
        <div className="mb-8 border-classical rounded-sm bg-rice-paper-light p-6">
          <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
            添加文章
          </h2>
          <form action={createArticle} className="space-y-4">
            <input type="hidden" name="columnId" value={column.id} />
            <div>
              <label className="label-tcm">文章标题 *</label>
              <input name="title" required className="input-tcm" placeholder="如：阴阳学说的基础概念" />
            </div>
            <div>
              <label className="label-tcm">文章摘要 *</label>
              <input name="summary" required className="input-tcm" placeholder="一句话概括文章内容" />
            </div>
            <div>
              <label className="label-tcm">文章内容（支持HTML）*</label>
              <textarea
                name="content"
                required
                rows={10}
                className="input-tcm font-mono text-sm"
                placeholder="<p>文章正文内容...</p>&#10;<h2>章节标题</h2>&#10;<p>更多内容...</p>"
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="isFree" className="h-4 w-4" />
                <span className="text-sm text-ink-light">设为免费试读文章</span>
              </label>
            </div>
            <button type="submit" className="btn-primary">添加文章</button>
          </form>
        </div>

        {/* Article List */}
        <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          文章列表（{column.articles.length}）
        </h2>
        <div className="space-y-3">
          {column.articles.map((article, index) => (
            <div
              key={article.id}
              className="flex items-center gap-4 rounded-sm border border-gold/20 bg-rice-paper-light p-4"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm bg-indigo-blue text-sm font-bold text-rice-paper-light">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-ink">{article.title}</h3>
                  {article.isFree && (
                    <span className="rounded-sm bg-bamboo/15 px-2 py-0.5 text-xs font-bold text-bamboo">免费</span>
                  )}
                </div>
                <p className="truncate text-xs text-ink-light">{article.summary}</p>
              </div>
              <form action={deleteArticle}>
                <input type="hidden" name="id" value={article.id} />
                <input type="hidden" name="columnId" value={column.id} />
                <button
                  type="submit"
                  className="rounded-sm border border-cinnabar/30 px-3 py-1.5 text-xs font-bold text-cinnabar hover:bg-cinnabar/5"
                >
                  删除
                </button>
              </form>
            </div>
          ))}
          {column.articles.length === 0 && (
            <div className="py-8 text-center text-ink-light">还没有添加任何文章</div>
          )}
        </div>
      </div>
    </div>
  );
}
