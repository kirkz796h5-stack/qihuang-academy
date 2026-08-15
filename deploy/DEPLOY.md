# 岐黄学堂 · 部署手册（从零到上线）

> 本手册适用于当前技术栈：**Next.js 16 + node:sqlite 单文件数据库 + PM2/Docker**。
> 面向海外用户，服务器选海外节点（无需 ICP 备案）。

---

## 0. 你需要先准备的东西

| 项目 | 说明 | 参考费用 |
|------|------|----------|
| 一台 VPS | 2核4G 即可。推荐：Vultr / DigitalOcean / 腾讯云轻量（硅谷/新加坡）/ AWS Lightsail | $10~12/月 |
| 一个域名 | 如 `qihuang.academy`（Namecheap / Cloudflare / 阿里云均可） | ~$10/年 |
| SSH 工具 | Windows 下可用 `ssh` 命令或 Termius | 免费 |
| （可选）Stripe 账号 | 启用真实收款用 | 免费 |

**系统建议**：Ubuntu 22.04 / 24.04 LTS。

**版本硬性要求**：Node.js **≥ 22.13**（数据库用了 `node:sqlite`，低版本会启动失败）。

---

## 路线 A：裸机 VPS + PM2 + Nginx（推荐，约 30 分钟）

### A1. 服务器初始化

SSH 登录服务器后执行：

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # 确认 v22.x

# 安装 PM2（进程守护）和 Nginx（反向代理）
sudo npm i -g pm2
sudo apt install -y nginx

# 防火墙：只开 SSH / HTTP / HTTPS
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443
sudo ufw enable
```

### A2. 上传代码

推荐用 Git（先在本地把项目推到 GitHub / Gitee 私有仓库）：

```bash
sudo mkdir -p /var/www && sudo chown $USER /var/www
cd /var/www
git clone https://github.com/你的用户名/tcm-site.git
cd tcm-site
```

> 也可以用 `scp`/`sftp` 直接把整个项目文件夹传上去（排除 `node_modules` 和 `.next`）。

### A3. 配置环境变量

```bash
cp .env .env   # 项目自带 .env 模板，直接编辑
nano .env
```

确认/修改以下内容：

```ini
DATABASE_URL="file:/var/www/tcm-site/dev.db"

# Stripe（暂不启用真实收款就留空，走模拟支付）
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""

# 上线后必须改成正式域名
NEXT_PUBLIC_SITE_URL="https://你的域名.com"
```

### A4. 一键部署

```bash
chmod +x deploy/deploy.sh
./deploy/deploy.sh
```

脚本会自动：备份数据库 → 装依赖 → 同步表结构 → 构建 → PM2 启动。

验证：

```bash
pm2 logs tcm-site --lines 20   # 看到 Ready 即成功
curl http://127.0.0.1:3000     # 返回 HTML
```

（可选）导入演示内容数据：

```bash
node prisma/seed.js
pm2 restart tcm-site
```

### A5. 域名解析

到域名服务商控制台添加 DNS 记录：

| 类型 | 主机记录 | 记录值 |
|------|----------|--------|
| A | `@` | 服务器公网 IP |
| A | `www` | 服务器公网 IP |

等待 5~30 分钟生效（`ping 你的域名.com` 验证）。

### A6. Nginx + HTTPS

```bash
# 1) 启用站点配置（先把配置里的 your-domain.com 改成你的域名）
sudo sed -i 's/your-domain.com/你的域名.com/g' deploy/nginx.conf
sudo cp deploy/nginx.conf /etc/nginx/sites-available/tcm-site
sudo ln -s /etc/nginx/sites-available/tcm-site /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# 2) 申请免费 HTTPS 证书（Let's Encrypt）
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d 你的域名.com -d www.你的域名.com
# 按提示选"重定向到 HTTPS"，certbot 会自动续期
```

浏览器打开 `https://你的域名.com` 🎉

### A7. 设置开机自启

```bash
pm2 startup   # 按提示复制执行输出的那条命令
pm2 save
```

---

## 路线 B：Docker（适合熟悉容器的用户）

服务器上装好 Docker 后，在项目目录执行：

```bash
# 配置好 .env 后：
docker compose up -d --build

# 查看日志 / 管理
docker compose logs -f
docker compose restart
```

- 数据库落在 `./data/dev.db`（宿主机目录），**备份 `data/` 目录即可**
- 首次启动会自动建表；演示数据手动导入：
  `docker compose exec web node prisma/seed.js && docker compose restart`
- Nginx/HTTPS 步骤与路线 A 的 A5/A6 完全相同（反代端口 3000）
- 建议把 `docker-compose.yml` 里的端口改成 `"127.0.0.1:3000:3000"`

---

## 启用真实收款（Stripe）

1. 注册 [Stripe Dashboard](https://dashboard.stripe.com)（先用 Test 模式调通再切 Live）
2. 复制 **Secret Key**（Developers → API keys），填入服务器 `.env` 的 `STRIPE_SECRET_KEY`
3. 配置 Webhook（Developers → Webhooks → Add endpoint）：
   - URL：`https://你的域名.com/api/webhooks/stripe`
   - 事件：`checkout.session.completed`
   - 复制签名密钥（`whsec_...`）填入 `STRIPE_WEBHOOK_SECRET`
4. 确认 `NEXT_PUBLIC_SITE_URL=https://你的域名.com`，然后重启：
   - 裸机：`pm2 restart tcm-site`
   - Docker：`docker compose restart`
5. 验证：网站付费内容页的购买按钮应显示"Stripe 安全支付"提示，点击跳转 Stripe 收银台

> 未配置 Key 时站点自动走模拟支付，不影响演示。

---

## 日常运维

### 更新发布

```bash
cd /var/www/tcm-site
git pull            # 或重新上传代码
./deploy/deploy.sh  # 自动备份→构建→热重启
```

### 数据库备份（强烈建议加定时任务）

```bash
crontab -e
# 每天凌晨 3 点备份，保留 14 天：
0 3 * * * cp /var/www/tcm-site/dev.db /var/www/tcm-site/backups/auto-$(date +\%Y\%m\%d).db && find /var/www/tcm-site/backups -name "auto-*.db" -mtime +14 -delete
```

恢复：停服后用备份文件覆盖 `dev.db`，再 `pm2 restart tcm-site`。

### 常用命令

| 操作 | 裸机 | Docker |
|------|------|--------|
| 看日志 | `pm2 logs tcm-site` | `docker compose logs -f` |
| 重启 | `pm2 restart tcm-site` | `docker compose restart` |
| 状态 | `pm2 status` | `docker compose ps` |
| 进服务器目录 | `/var/www/tcm-site` | `docker compose exec web sh` |

---

## 常见问题（FAQ）

**Q: 启动报错 `Cannot find module 'node:sqlite'`？**
Node 版本低于 22.13。`node -v` 检查，用上面的 NodeSource 脚本重装 Node 22。

**Q: 访问 502 Bad Gateway？**
应用没起来。`pm2 logs tcm-site` 排错；常见原因是 `.env` 里 `DATABASE_URL` 路径写错。

**Q: 想把数据库放别处 / Docker 挂载？**
设置环境变量 `SQLITE_PATH=/绝对路径/dev.db` 即可（应用层支持）。

**Q: certbot 续期失败 / 到期？**
`sudo certbot renew --dry-run` 检查；一般会自动续期，无需干预。

**Q: 以后要换 Postgres 吗？**
当前读写量下 SQLite 足够（单机几万 PV/天无压力）。等需要多副本部署时再迁移，届时联系我把数据层切到 Postgres/Turso。

---

## 上线检查清单

- [ ] 域名解析生效，HTTPS 证书正常（绿锁）
- [ ] 首页/课程/专栏/搜索 中英文都能打开
- [ ] 注册 → 登录 → 购买（模拟或 Stripe 测试卡 `4242 4242 4242 4242`）全流程通过
- [ ] `/privacy` `/terms` `/refund` 三个法务页可访问
- [ ] Stripe Webhook 测试事件收到 200
- [ ] PM2 开机自启已设置（`pm2 startup` + `pm2 save`）
- [ ] 数据库自动备份 cron 已配置
- [ ] 管理后台密码已改强密码（默认演示账号勿保留）
