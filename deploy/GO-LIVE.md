# 从零到上线赚钱 —— 岐黄学堂部署指南

> 你目前什么都没有（服务器、域名、Stripe 账号），没关系，跟着走，30 分钟内网站就能上线。

---

## 整体路线

```
第 1 步：注册 Railway 账号（免费）
第 2 步：用 Railway CLI 部署代码（自动构建+上线）
第 3 步：挂载持久存储卷（保护数据库不丢）
第 4 步：拿到公网访问地址（免费子域名）
───── 以上完成 = 网站已上线，可访问 ─────
第 5 步：注册 Stripe，填入 API Key（开启真实收款）
第 6 步（可选）：买域名，绑定自定义域名
```

---

## 第 1 步：注册 Railway 账号（2 分钟）

1. 打开 **https://railway.app**
2. 点击右上角 **Login**
3. 选择 **Sign in with Google**（最快）或 GitHub
4. 授权完成 → 你会看到 Railway 控制台

> Railway 新用户有 **$5 免费额度**，足够一个小站跑一个月。之后约 $3-5/月。

---

## 第 2 步：用 Railway CLI 部署（5 分钟）

Railway CLI 可以直接从你本地把代码推上去，不需要 GitHub。

在终端（当前就是你看到的这个终端）依次执行：

```bash
# 1. 登录 Railway（会自动打开浏览器，点 Authorize 即可）
npx @railway/cli login

# 2. 创建项目（选择 "Create new project"，取个名字如 qihuang）
npx @railway/cli init

# 3. 部署！（把本地代码推到 Railway，自动构建）
npx @railway/cli up
```

第 1 步会弹出浏览器让你授权，点一下就行。第 2、3 步在终端里选选项即可。

部署完成后，Railway 会给你一个地址，类似：
```
qihuang-production.up.railway.app
```

**这时候网站已经上线了！** 打开链接就能看到。

---

## 第 3 步：挂载持久存储卷（关键！不挂数据会丢）

Railway 默认每次重新部署都会重置文件系统。SQLite 数据库文件需要放在持久卷里才不会丢。

1. 打开 **https://railway.app** → 进入你的项目
2. 点击你的服务（qihuang）
3. 点 **Settings** 标签页
4. 找到 **Volumes** → 点 **Add Volume**
5. **Mount path** 填：`/data`
6. 点 **Add**

然后设置环境变量（同一个 Settings 页面，找 **Variables**）：

| 变量名 | 值 |
|--------|-----|
| `SQLITE_PATH` | `/data/dev.db` |
| `NEXT_PUBLIC_SITE_URL` | `https://你的地址.up.railway.app` |
| `DATABASE_URL` | `file:/data/dev.db` |

> 设置完环境变量后 Railway 会自动重新部署。部署完成后，数据库会自动初始化（建表 + 写入演示数据）。

---

## 第 4 步：验证网站

打开 Railway 给你的地址（`xxx.up.railway.app`）：

- [ ] 首页能打开，中英文切换正常
- [ ] 课程列表能看到，价格显示为 $（美元）
- [ ] 课程详情页能打开
- [ ] /privacy、/terms、/refund 法务页面能打开
- [ ] 注册账号、登录功能正常

**到这里，网站已经公网可访问了。** 此时支付是"模拟模式"（点了就免费解锁），下面接真实收款。

---

## 第 5 步：注册 Stripe，开启真实收款（10 分钟）

### 5.1 注册 Stripe

1. 打开 **https://dashboard.stripe.com**
2. 点 **Start now**，用邮箱注册
3. 填写信息：
   - Country: 选你的所在地（美国/香港/新加坡均可）
   - Business type: Individual / Company
   - 填完基础信息即可拿到 API Key（完整账户验证可以之后补）

### 5.2 拿到 API Key

1. 在 Stripe Dashboard 左侧找 **Developers** → **API Keys**
2. 复制 **Secret key**（以 `sk_` 开头）

### 5.3 配置到 Railway

回到 Railway → 你的项目 → Settings → Variables，添加：

| 变量名 | 值 |
|--------|-----|
| `STRIPE_SECRET_KEY` | `sk_live_...`（你复制的 Secret Key） |

保存后 Railway 自动重新部署。

### 5.4 配置 Webhook（支付回调）

1. Stripe Dashboard → **Developers** → **Webhooks** → **Add endpoint**
2. **Endpoint URL** 填：`https://你的地址.up.railway.app/api/webhooks/stripe`
3. **Events to send** 选：`checkout.session.completed`
4. 创建后复制 **Signing secret**（以 `whsec_` 开头）
5. 回到 Railway → Variables，添加：

| 变量名 | 值 |
|--------|-----|
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` |

保存 → 自动重新部署。

**到这里，真实支付已经打通！** 用户买课程会跳转 Stripe 收银台，支付成功后自动解锁内容。

---

## 第 6 步（可选）：买域名

1. 在 **Namecheap**（https://namecheap.com）或 **Cloudflare** 买域名（约 $10/年）
2. Railway → 你的项目 → Settings → **Networking** → **Generate Domain**
3. 填入你的域名 → Railway 会给你 CNAME 记录
4. 到域名注册商添加 CNAME 记录
5. 等 DNS 生效（几分钟到几小时）
6. 更新 Railway 变量 `NEXT_PUBLIC_SITE_URL` 为 `https://你的域名`
7. 更新 Stripe Webhook URL 为 `https://你的域名/api/webhooks/stripe`

---

## 常见问题

**Q: 部署后打开是 502 / 应用错误？**
→ 检查 Railway → 你的服务 → **Deployments** 标签 → 点最新的部署看日志。最常见原因是环境变量没设对。

**Q: 数据库丢了 / 重启后数据没了？**
→ 你没挂载 Volume（第 3 步），或者 `SQLITE_PATH` 没指向 `/data/dev.db`。

**Q: Stripe 支付跳转后报错？**
→ 检查 `NEXT_PUBLIC_SITE_URL` 是否设成了正确的 Railway 地址（带 https://）。

**Q: 想修改网站内容怎么办？**
→ 改完代码后，重新运行 `npx @railway/cli up` 即可推送更新。

**Q: Railway 免费额度用完了？**
→ 充值绑卡即可，最低消费约 $3-5/月。或者迁移到自己的 VPS（项目里有 `deploy/deploy.sh` 一键脚本）。

---

## 成本总结

| 项目 | 费用 |
|------|------|
| Railway 托管 | ~$3-5/月（有免费试用额度） |
| Stripe | 0 月费，每笔交易收 2.9% + $0.30 |
| 域名（可选） | ~$10/年 |
| **总计** | **~$5/月起，无隐性费用** |
