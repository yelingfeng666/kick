# 视频付费下载网站 — 设计文档

## 概述

付费视频下载平台。用户浏览女主角及视频封面，使用积分购买视频，付费后获取百度网盘提取链接。网站不提供在线观看。

## 视觉风格

国产暗色风：深灰色背景（#1c1c1c），红色（#c41e3a）和金色（#d4a574）作为强调色。HOT/NEW 角标，直角按钮风格。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 14 App Router |
| 语言 | TypeScript |
| 数据库 | MySQL 8.0 + Prisma ORM |
| 认证 | NextAuth.js v5（手机号+验证码） |
| 支付 | 微信支付 JSAPI + 支付宝当面付，服务端回调验签 |
| 样式 | Tailwind CSS |
| UI 组件 | shadcn/ui |
| 存储 | Cloudflare R2（封面图） |
| 部署 | Vercel + 自有域名 |

## 页面结构

### 用户端

| 路由 | 功能 |
|---|---|
| `/` | 首页，视频封面瀑布流、热门推荐 |
| `/actress/[id]` | 女主角详情，所有关联视频 |
| `/video/[id]` | 视频详情，大封面、时长、积分、购买按钮 |
| `/search` | 关键词/标签筛选 |
| `/recharge` | 充值页，选择档位，扫码支付 |
| `/orders` | 购买记录，查看已购网盘链接 |
| `/login` | 手机号+验证码登录/注册 |

### 管理后台（`/admin`）

| 路由 | 功能 |
|---|---|
| `/admin` | 仪表盘，今日收入、订单数 |
| `/admin/actresses` | 女主角 CRUD |
| `/admin/videos` | 视频 CRUD，上传封面，设积分，填网盘链接 |
| `/admin/orders` | 订单列表，手动补单 |
| `/admin/users` | 用户列表，积分余额 |

## 数据库设计

6 张表：

- **users** — id, phone, password_hash, points, role(user/admin), created_at
- **actresses** — id, name, avatar, bio, tags(JSON), sort_order, active
- **videos** — id, title, cover, actress_id(FK), points, duration, tags(JSON), pan_url, pan_code, active
- **orders** — id, user_id(FK), type(recharge/purchase), amount_cents, trade_no, status(pending/paid/expired), created_at
- **purchases** — id, user_id(FK), video_id(FK), order_id(FK), points_spent, created_at
- **recharge_plans** — id, name, amount_cents, points, sort_order, active

关键约束：
- `pan_url` + `pan_code` 仅后端 API 返回，前端列表接口不包含
- 金额以分存储（amount_cents），避免浮点问题
- 积分扣减：`UPDATE users SET points = points - n WHERE id = ? AND points >= n`，防超扣

## 核心流程

### 购买流程
`浏览 → 选视频 → 检查积分 → 积分不足跳充值 / 积分充足扣除 → 展示网盘链接（同时存档至购买记录）`

### 支付流程
`选择充值档位 → 后端创建订单 → 调用微信/支付宝生成二维码 → 用户扫码 → 支付平台回调 notify_url → 后端验签 → 更新积分余额`

## 安全性

- 网盘链接不暴露在前端，每次查看需验证登录态 + 购买记录
- 支付回调验签，防止伪造通知
- 积分操作使用原子 UPDATE，防止并发超扣
- 管理后台通过 role 字段鉴权，中间件保护 `/admin/*` 路由
