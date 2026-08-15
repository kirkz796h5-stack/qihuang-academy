# ── 岐黄学堂 生产镜像 ──────────────────────────────────────────────
# 要求 Node >= 22.13（node:sqlite 需要）
FROM node:22-bookworm-slim

WORKDIR /app

# 安装依赖（利用 Docker 层缓存）
COPY package.json package-lock.json ./
RUN npm ci

# 拷贝源码并构建
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 运行环境
ENV NODE_ENV=production
ENV PORT=3000
# 数据库放在挂载卷 /app/data 中，容器重建数据不丢
ENV SQLITE_PATH=/app/data/dev.db
# Prisma CLI 迁移时也指向同一个文件
ENV DATABASE_URL=file:/app/data/dev.db

RUN mkdir -p /app/data

EXPOSE 3000

# 启动：先同步数据库结构（幂等），再起服务
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm start"]
