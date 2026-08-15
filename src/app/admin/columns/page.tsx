import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createColumn, deleteColumn } from "../actions";
import { formatUSD } from "@/lib/currency";

export default async function AdminColumnsPage() {
  const user = await getSession();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const columns = await prisma.column.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <Link href="/admin" className="text-sm text-ink-light hover:text-cinnabar">← 返回管理后台</Link>
        </div>

        <h1 className="mb-8 text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
          专栏管理
        </h1>

        {/* Create Form */}
        <div className="mb-10 border-classical rounded-sm bg-rice-paper-light p-6">
          <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
            新建专栏
          </h2>
          <form action={createColumn} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="label-tcm">专栏标题 *</label>
              <input name="title" required className="input-tcm" placeholder="如：本草纲目精读" />
            </div>
            <div>
              <label className="label-tcm">副标题</label>
              <input name="subtitle" className="input-tcm" placeholder="如：逐味解读中药奥秘" />
            </div>
            <div className="md:col-span-2">
              <label className="label-tcm">专栏简介 *</label>
              <textarea name="description" required rows={3} className="input-tcm" placeholder="详细描述专栏内容..." />
            </div>
            <div>
              <label className="label-tcm">作者 *</label>
              <input name="author" required className="input-tcm" placeholder="如：李医师" />
            </div>
            <div>
              <label className="label-tcm">作者简介</label>
              <input name="authorBio" className="input-tcm" placeholder="如：执业中医师，从业二十年" />
            </div>
            <div>
              <label className="label-tcm">分类</label>
              <select name="category" className="input-tcm">
                <option value="theory">中医理论</option>
                <option value="acupuncture">针灸推拿</option>
                <option value="herbs">中药方剂</option>
                <option value="diagnosis">辨证论治</option>
                <option value="wellness">养生保健</option>
                <option value="general">综合</option>
              </select>
            </div>
            <div>
              <label className="label-tcm">价格（元）</label>
              <input name="price" type="number" step="0.01" defaultValue="0" className="input-tcm" />
            </div>
            <div>
              <label className="label-tcm">原价（元）</label>
              <input name="originalPrice" type="number" step="0.01" className="input-tcm" placeholder="可选" />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">创建专栏</button>
            </div>
          </form>
        </div>

        {/* Column List */}
        <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          已有专栏（{columns.length}）
        </h2>
        <div className="space-y-3">
          {columns.map((column) => (
            <div
              key={column.id}
              className="flex items-center gap-4 rounded-sm border border-gold/20 bg-rice-paper-light p-4"
            >
              <div
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-sm text-lg text-rice-paper-light"
                style={{ background: "linear-gradient(135deg, #2B4A6F 0%, #1A3454 100%)", fontFamily: "var(--font-brush)" }}
              >
                {column.title.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/admin/columns/${column.id}`} className="font-bold text-ink hover:text-cinnabar">
                  {column.title}
                </Link>
                <p className="text-xs text-ink-light">
                  {column.author} · {formatUSD(column.price)} · {column._count.articles} 篇
                </p>
              </div>
              <Link
                href={`/admin/columns/${column.id}`}
                className="rounded-sm border border-indigo-blue/30 px-3 py-1.5 text-xs font-bold text-indigo-blue hover:bg-indigo-blue/5"
              >
                管理文章
              </Link>
              <form action={deleteColumn}>
                <input type="hidden" name="id" value={column.id} />
                <button
                  type="submit"
                  className="rounded-sm border border-cinnabar/30 px-3 py-1.5 text-xs font-bold text-cinnabar hover:bg-cinnabar/5"
                >
                  删除
                </button>
              </form>
            </div>
          ))}
          {columns.length === 0 && (
            <div className="py-8 text-center text-ink-light">还没有创建任何专栏</div>
          )}
        </div>
      </div>
    </div>
  );
}
