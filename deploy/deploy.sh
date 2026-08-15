#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# 岐黄学堂 · 服务器端发布脚本（裸机 VPS 路线）
#
# 用法（在服务器上的项目目录内执行）:
#   chmod +x deploy/deploy.sh
#   ./deploy/deploy.sh              # 首次部署 / 每次更新都可用
#
# 前置条件：Node >= 22.13、PM2 已安装（npm i -g pm2）
# ─────────────────────────────────────────────────────────────
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR"

echo "==> 项目目录: $APP_DIR"

# 1) 备份数据库（每次发布前都留一份快照，保留最近 7 份）
if [ -f dev.db ]; then
  mkdir -p backups
  cp dev.db "backups/dev-$(date +%Y%m%d-%H%M%S).db"
  ls -t backups/dev-*.db | tail -n +8 | xargs -r rm --
  echo "==> 数据库已备份到 backups/"
fi

# 2) 安装依赖
echo "==> 安装依赖..."
npm ci

# 3) 同步数据库结构（幂等，新增字段自动加上，不动数据）
echo "==> 同步数据库结构..."
DATABASE_URL="file:$APP_DIR/dev.db" npx prisma db push --skip-generate

# 4) 构建
echo "==> 构建生产包..."
npm run build

# 5) 用 PM2 启动/重启
echo "==> 启动服务..."
if pm2 describe tcm-site > /dev/null 2>&1; then
  pm2 reload deploy/ecosystem.config.js
else
  pm2 start deploy/ecosystem.config.js
fi
pm2 save

echo ""
echo "✔ 发布完成！"
echo "  服务地址:   http://127.0.0.1:3000 （外部访问需配置 Nginx，见 deploy/DEPLOY.md）"
echo "  查看日志:   pm2 logs tcm-site"
echo "  首次部署请记得: 1) 配置 .env  2) 导入种子数据（可选） 3) Nginx + HTTPS"
