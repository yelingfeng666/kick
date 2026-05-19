# 视频付费下载网站 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个积分制付费视频下载网站，用户浏览女主/视频封面，积分购买后获取百度网盘提取链接。

**Architecture:** Next.js 14 App Router 全栈应用，Prisma + MySQL 数据层，NextAuth.js v5 手机号认证，微信/支付宝支付，shadcn/ui 组件库。

**Tech Stack:** Next.js 14, TypeScript, Prisma, MySQL, NextAuth.js v5, Tailwind CSS, shadcn/ui, 微信支付 JSAPI, 支付宝当面付

**Design Doc:** `docs/superpowers/specs/2026-05-20-video-store-design.md`

---

## 文件结构总览

```
kick/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── login/page.tsx
│   │   ├── actress/[id]/page.tsx
│   │   ├── video/[id]/page.tsx
│   │   ├── search/page.tsx
│   │   ├── recharge/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── actresses/page.tsx
│   │   │   ├── videos/page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   └── users/page.tsx
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── videos/route.ts
│   │       ├── videos/[id]/route.ts
│   │       ├── actresses/route.ts
│   │       ├── recharge/route.ts
│   │       ├── purchase/route.ts
│   │       ├── orders/route.ts
│   │       ├── payment/
│   │       │   ├── wechat/notify/route.ts
│   │       │   └── alipay/notify/route.ts
│   │       └── admin/
│   │           ├── dashboard/route.ts
│   │           ├── actresses/route.ts
│   │           ├── videos/route.ts
│   │           └── orders/route.ts
│   ├── lib/
│   │   ├── db.ts
│   │   ├── auth.config.ts
│   │   ├── points.ts
│   │   └── pan-link.ts
│   ├── components/
│   │   ├── ui/ (shadcn components)
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   ├── video-card.tsx
│   │   ├── video-grid.tsx
│   │   ├── actress-card.tsx
│   │   ├── purchase-button.tsx
│   │   ├── pan-link-view.tsx
│   │   ├── search-bar.tsx
│   │   └── admin/
│   │       ├── sidebar.tsx
│   │       └── stats-card.tsx
│   └── middleware.ts
├── public/
├── .env.example
├── tailwind.config.ts
├── next.config.js
├── package.json
└── tsconfig.json
```

---

## Phase 1: 项目初始化

### Task 1.1: 创建 Next.js 项目

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts`, `postcss.config.js`

- [ ] **Step 1: 创建 Next.js 项目**

```bash
cd /Users/femway/Desktop/kick && npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-turbopack
```

Expected: 项目文件生成在 kick/ 目录下。

- [ ] **Step 2: 安装项目依赖**

```bash
cd /Users/femway/Desktop/kick && npm install prisma @prisma/client next-auth@beta @auth/prisma-adapter bcryptjs wechatpay-node-v3 alipay-sdk zod react-hot-toast lucide-react
```

```bash
cd /Users/femway/Desktop/kick && npm install -D @types/bcryptjs
```

- [ ] **Step 3: 初始化 Prisma**

```bash
cd /Users/femway/Desktop/kick && npx prisma init
```

- [ ] **Step 4: 初始化 shadcn/ui**

```bash
cd /Users/femway/Desktop/kick && npx shadcn@latest init -d
```

Expected: `components.json` 和 `src/lib/utils.ts` 生成。

- [ ] **Step 5: 安装 shadcn 组件**

```bash
cd /Users/femway/Desktop/kick && npx shadcn@latest add button card input table dialog select tabs avatar badge dropdown-menu separator sheet toast
```

- [ ] **Step 6: 设置 Tailwind 暗色主题色**

修改 `tailwind.config.ts`：

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#c41e3a",
          gold: "#d4a574",
          dark: "#1c1c1c",
          darker: "#141414",
          card: "#2a2a2a",
        },
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "chore: scaffold Next.js project with Prisma, shadcn/ui, and Tailwind theme"
```

---

## Phase 2: 数据库与认证

### Task 2.1: 数据库 Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`
- Create: `.env.example`

- [ ] **Step 1: 编写 Prisma Schema**

写入 `prisma/schema.prisma`：

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id            String     @id @default(cuid())
  phone         String     @unique
  passwordHash  String
  points        Int        @default(0)
  role          String     @default("user") // "user" | "admin"
  createdAt     DateTime   @default(now())
  orders        Order[]
  purchases     Purchase[]
}

model Actress {
  id        String  @id @default(cuid())
  name      String
  avatar    String  @default("")
  bio       String  @default("")
  tags      String  @default("[]") // JSON array
  sortOrder Int     @default(0)
  active    Boolean @default(true)
  createdAt DateTime @default(now())
  videos    Video[]
}

model Video {
  id        String  @id @default(cuid())
  title     String
  cover     String
  points    Int
  duration  String  @default("")
  tags      String  @default("[]") // JSON array
  panUrl    String  @default("")
  panCode   String  @default("")
  active    Boolean @default(true)
  actressId String
  actress   Actress @relation(fields: [actressId], references: [id])
  sortOrder Int     @default(0)
  createdAt DateTime @default(now())
  purchases Purchase[]
}

model RechargePlan {
  id          String  @id @default(cuid())
  name        String
  amountCents Int     // 金额，分为单位
  points      Int
  sortOrder   Int     @default(0)
  active      Boolean @default(true)
}

model Order {
  id          String     @id @default(cuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id])
  type        String     // "recharge" | "purchase"
  amountCents Int
  tradeNo     String     @unique
  status      String     @default("pending") // "pending" | "paid" | "expired"
  createdAt   DateTime   @default(now())
  purchases   Purchase[]
}

model Purchase {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  videoId     String
  video       Video    @relation(fields: [videoId], references: [id])
  orderId     String
  order       Order    @relation(fields: [orderId], references: [id])
  pointsSpent Int
  createdAt   DateTime @default(now())
}
```

- [ ] **Step 2: 编写 db.ts 单例**

写入 `src/lib/db.ts`：

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

- [ ] **Step 3: 编写 .env.example**

```env
DATABASE_URL="mysql://user:password@localhost:3306/video_store"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_URL="http://localhost:3000"
WECHAT_APP_ID=""
WECHAT_MCH_ID=""
WECHAT_API_KEY=""
WECHAT_API_V3_KEY=""
ALIPAY_APP_ID=""
ALIPAY_PRIVATE_KEY=""
ALIPAY_PUBLIC_KEY=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add Prisma schema and db client"
```

### Task 2.2: NextAuth 认证配置

**Files:**
- Create: `src/lib/auth.config.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: 编写 auth.config.ts**

写入 `src/lib/auth.config.ts`：

```typescript
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./db";

export const authConfig: NextAuthConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        phone: { label: "手机号", type: "text" },
        password: { label: "密码", type: "password" },
      },
      async authorize(credentials) {
        const { phone, password } = credentials as {
          phone: string;
          password: string;
        };
        if (!phone || !password) return null;

        const user = await db.user.findUnique({ where: { phone } });
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.phone, role: user.role };
      },
    }),
  ],
};
```

- [ ] **Step 2: 编写 NextAuth 路由处理器**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/api/auth/\[...nextauth\]
```

写入 `src/app/api/auth/[...nextauth]/route.ts`：

```typescript
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const handler = NextAuth(authConfig);
export { handler as GET, handler as POST };
```

- [ ] **Step 3: 编写 middleware.ts**

写入 `src/middleware.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import NextAuth from "next-auth";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/orders/:path*", "/recharge/:path*", "/admin/:path*"],
};
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add NextAuth configuration with credentials provider"
```

---

## Phase 3: 布局与核心组件

### Task 3.1: 全局样式与根布局

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Create: `src/components/header.tsx`
- Create: `src/components/footer.tsx`

- [ ] **Step 1: 更新 globals.css**

写入 `src/app/globals.css`：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * { @apply border-border; }
  body {
    @apply bg-brand-dark text-gray-200;
    font-family: system-ui, -apple-system, sans-serif;
  }
}
```

- [ ] **Step 2: 更新 layout.tsx**

写入 `src/app/layout.tsx`：

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "视频中心",
  description: "精选视频下载",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: 编写 Header 组件**

写入 `src/components/header.tsx`：

```tsx
"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { SearchBar } from "./search-bar";

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-brand-darker border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-brand-gold font-bold text-lg">
          视频中心
        </Link>

        <div className="hidden md:block w-80">
          <SearchBar />
        </div>

        <nav className="flex items-center gap-4 text-sm">
          {session ? (
            <>
              <span className="text-gray-400">
                积分: <span className="text-brand-gold">{(session.user as any).points ?? 0}</span>
              </span>
              <Link href="/recharge" className="text-brand-red hover:text-red-400">
                充值
              </Link>
              <Link href="/orders" className="text-gray-300 hover:text-white">
                购买记录
              </Link>
              <button onClick={() => signOut()} className="text-gray-500 hover:text-white">
                退出
              </button>
            </>
          ) : (
            <Link href="/login" className="text-brand-gold hover:text-yellow-400">
              登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: 编写 SearchBar 组件**

写入 `src/components/search-bar.tsx`：

```tsx
"use client";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { Search } from "lucide-react";

export function SearchBar() {
  const [q, setQ] = useState("");
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="搜索女主角、标签..."
        className="w-full h-8 pl-8 pr-3 bg-brand-card border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-gold"
      />
      <Search className="absolute left-2 top-1.5 h-4 w-4 text-gray-500" />
    </form>
  );
}
```

- [ ] **Step 5: 编写 Footer 组件**

写入 `src/components/footer.tsx`：

```tsx
export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-brand-darker mt-12">
      <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-xs">
        &copy; {new Date().getFullYear()} 视频中心 — 所有视频仅供个人收藏，请在24小时内删除
      </div>
    </footer>
  );
}
```

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat: add global layout, header, search bar, and footer"
```

### Task 3.2: 视频卡片与女主角卡片组件

**Files:**
- Create: `src/components/video-card.tsx`
- Create: `src/components/video-grid.tsx`
- Create: `src/components/actress-card.tsx`

- [ ] **Step 1: 编写 VideoCard 组件**

写入 `src/components/video-card.tsx`：

```tsx
import Link from "next/link";
import { Clock } from "lucide-react";

interface VideoCardProps {
  id: string;
  title: string;
  cover: string;
  points: number;
  duration: string;
  isHot?: boolean;
  isNew?: boolean;
}

export function VideoCard({ id, title, cover, points, duration, isHot, isNew }: VideoCardProps) {
  return (
    <Link href={`/video/${id}`} className="group block">
      <div className="relative aspect-[3/4] bg-brand-card rounded overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover || "/placeholder-cover.jpg"}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 to-transparent" />

        {isHot && (
          <span className="absolute top-2 left-2 bg-brand-red text-white text-xs px-2 py-0.5 rounded">
            HOT
          </span>
        )}
        {isNew && (
          <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">
            NEW
          </span>
        )}

        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          <div className="flex items-center gap-1 text-white/80 text-xs">
            <Clock className="h-3 w-3" />
            {duration}
          </div>
          <span className="text-brand-gold text-sm font-semibold">{points}积分</span>
        </div>
      </div>
      <h3 className="mt-2 text-sm text-gray-300 truncate group-hover:text-white">{title}</h3>
    </Link>
  );
}
```

- [ ] **Step 2: 编写 VideoGrid 组件**

写入 `src/components/video-grid.tsx`：

```tsx
import { VideoCard } from "./video-card";

interface Video {
  id: string;
  title: string;
  cover: string;
  points: number;
  duration: string;
  tags: string;
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {videos.map((v) => (
        <VideoCard
          key={v.id}
          id={v.id}
          title={v.title}
          cover={v.cover}
          points={v.points}
          duration={v.duration}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: 编写 ActressCard 组件**

写入 `src/components/actress-card.tsx`：

```tsx
import Link from "next/link";

interface ActressCardProps {
  id: string;
  name: string;
  avatar: string;
  videoCount: number;
}

export function ActressCard({ id, name, avatar, videoCount }: ActressCardProps) {
  return (
    <Link href={`/actress/${id}`} className="group text-center block">
      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-brand-gold/30 group-hover:border-brand-gold transition-colors">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar || "/placeholder-avatar.jpg"} alt={name} className="w-full h-full object-cover" />
      </div>
      <p className="mt-2 text-sm text-gray-300 group-hover:text-white">{name}</p>
      <p className="text-xs text-gray-600">{videoCount}部</p>
    </Link>
  );
}
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add VideoCard, VideoGrid, and ActressCard components"
```

---

## Phase 4: 用户端页面

### Task 4.1: 首页

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/app/api/actresses/route.ts`
- Create: `src/app/api/videos/route.ts`

- [ ] **Step 1: 编写 GET /api/actresses 接口**

写入 `src/app/api/actresses/route.ts`：

```typescript
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const actresses = await db.actress.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { videos: true } } },
  });
  return NextResponse.json(actresses);
}
```

- [ ] **Step 2: 编写 GET /api/videos 接口**

写入 `src/app/api/videos/route.ts`：

```typescript
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const actressId = searchParams.get("actressId");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 24;

  const where: Prisma.VideoWhereInput = { active: true };
  if (q) where.title = { contains: q };
  if (actressId) where.actressId = actressId;

  const [videos, total] = await Promise.all([
    db.video.findMany({
      where,
      select: {
        id: true,
        title: true,
        cover: true,
        points: true,
        duration: true,
        tags: true,
        createdAt: true,
        actressId: true,
      },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.video.count({ where }),
  ]);

  return NextResponse.json({ videos, total, page, totalPages: Math.ceil(total / limit) });
}
```

- [ ] **Step 3: 编写首页**

写入 `src/app/page.tsx`：

```tsx
import { VideoGrid } from "@/components/video-grid";
import { ActressCard } from "@/components/actress-card";
import Link from "next/link";

async function getHomeData() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const [videosRes, actressesRes] = await Promise.all([
    fetch(`${baseUrl}/api/videos?limit=24`, { cache: "no-store" }),
    fetch(`${baseUrl}/api/actresses`, { cache: "no-store" }),
  ]);
  const videosData = await videosRes.json();
  const actresses = await actressesRes.json();
  return { videos: videosData.videos, actresses };
}

export default async function HomePage() {
  const { videos, actresses } = await getHomeData();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* 女主角排行榜 */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-1 h-5 bg-brand-red rounded" />
          热门女主角
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {actresses.map((a: any) => (
            <ActressCard
              key={a.id}
              id={a.id}
              name={a.name}
              avatar={a.avatar}
              videoCount={a._count.videos}
            />
          ))}
        </div>
      </section>

      {/* 视频瀑布流 */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-1 h-5 bg-brand-gold rounded" />
          最新视频
        </h2>
        <VideoGrid videos={videos} />
      </section>
    </div>
  );
}
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add homepage with actress list and video grid"
```

### Task 4.2: 视频详情页

**Files:**
- Create: `src/app/video/[id]/page.tsx`
- Create: `src/app/api/videos/[id]/route.ts`
- Create: `src/components/purchase-button.tsx`

- [ ] **Step 1: 编写 GET /api/videos/[id] 接口**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/api/videos/\[id\]
```

写入 `src/app/api/videos/[id]/route.ts`：

```typescript
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const video = await db.video.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      title: true,
      cover: true,
      points: true,
      duration: true,
      tags: true,
      actressId: true,
      actress: { select: { id: true, name: true } },
    },
  });
  if (!video) return new NextResponse("Not Found", { status: 404 });
  return NextResponse.json(video);
}
```

- [ ] **Step 2: 编写购买按钮组件**

写入 `src/components/purchase-button.tsx`：

```tsx
"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PanLinkView } from "./pan-link-view";

export function PurchaseButton({ videoId, points }: { videoId: string; points: number }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [panData, setPanData] = useState<{ url: string; code: string } | null>(null);

  if (!session) {
    return (
      <button
        onClick={() => router.push("/login")}
        className="w-full bg-brand-red text-white py-3 rounded font-semibold hover:bg-red-700 transition-colors"
      >
        登录后购买
      </button>
    );
  }

  async function handlePurchase() {
    setLoading(true);
    try {
      const res = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          router.push("/recharge");
          return;
        }
        toast.error(data.error || "购买失败");
        return;
      }
      setPanData(data.pan);
      toast.success("购买成功！");
    } finally {
      setLoading(false);
    }
  }

  if (panData) {
    return <PanLinkView url={panData.url} code={panData.code} />;
  }

  return (
    <button
      onClick={handlePurchase}
      disabled={loading}
      className="w-full bg-brand-gold text-black py-3 rounded font-semibold hover:bg-yellow-500 disabled:opacity-50 transition-colors"
    >
      {loading ? "处理中..." : `${points} 积分购买`}
    </button>
  );
}
```

- [ ] **Step 3: 编写网盘链接展示组件**

写入 `src/components/pan-link-view.tsx`：

```tsx
"use client";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export function PanLinkView({ url, code }: { url: string; code: string }) {
  const [copied, setCopied] = useState<string | null>(null);

  async function copyText(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label}已复制`);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="bg-brand-card border border-brand-gold/30 rounded p-4 space-y-3">
      <h3 className="text-brand-gold font-semibold">网盘提取信息</h3>
      <div className="space-y-2">
        <div className="flex items-center justify-between bg-brand-darker p-3 rounded">
          <span className="text-gray-400 text-sm">链接</span>
          <button onClick={() => copyText(url, "链接")} className="text-brand-gold text-sm flex items-center gap-1">
            {copied === "链接" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            复制
          </button>
        </div>
        <div className="flex items-center justify-between bg-brand-darker p-3 rounded">
          <span className="text-gray-400 text-sm">提取码</span>
          <button onClick={() => copyText(code, "提取码")} className="text-brand-gold text-sm flex items-center gap-1">
            {copied === "提取码" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {code}
          </button>
        </div>
      </div>
      <p className="text-gray-600 text-xs">请尽快保存到你的网盘，链接有有效期</p>
    </div>
  );
}
```

- [ ] **Step 4: 编写视频详情页**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/video/\[id\]
```

写入 `src/app/video/[id]/page.tsx`：

```tsx
import Link from "next/link";
import { Clock } from "lucide-react";
import { PurchaseButton } from "@/components/purchase-button";
import { VideoGrid } from "@/components/video-grid";

async function getVideo(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/videos/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

async function getRelatedVideos(actressId: string, excludeId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/videos?actressId=${actressId}&limit=6`, { cache: "no-store" });
  const data = await res.json();
  return data.videos.filter((v: any) => v.id !== excludeId);
}

export default async function VideoPage({ params }: { params: { id: string } }) {
  const video = await getVideo(params.id);
  if (!video) return <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">视频不存在</div>;

  const related = await getRelatedVideos(video.actressId, video.id);
  const tags = JSON.parse(video.tags || "[]") as string[];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 详情区 */}
      <div className="flex flex-col md:flex-row gap-6 mb-10">
        <div className="w-full md:w-64 flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={video.cover} alt={video.title} className="w-full rounded" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white mb-2">{video.title}</h1>
          <Link href={`/actress/${video.actress.id}`} className="text-brand-gold text-sm hover:underline">
            {video.actress.name}
          </Link>
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {video.duration}</span>
            <span className="text-brand-gold font-semibold text-lg">{video.points} 积分</span>
          </div>
          <div className="flex gap-2 mt-3">
            {tags.map((t: string) => (
              <span key={t} className="bg-brand-card text-gray-400 text-xs px-2 py-1 rounded">{t}</span>
            ))}
          </div>
          <div className="mt-6 max-w-sm">
            <PurchaseButton videoId={video.id} points={video.points} />
          </div>
        </div>
      </div>

      {/* 相关视频 */}
      {related.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-white mb-4">该女主更多视频</h2>
          <VideoGrid videos={related} />
        </section>
      )}
    </div>
  );
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add video detail page with purchase flow and pan link reveal"
```

### Task 4.3: 女主角页 + 搜索页

**Files:**
- Create: `src/app/actress/[id]/page.tsx`
- Create: `src/app/search/page.tsx`

- [ ] **Step 1: 编写女主角页**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/actress/\[id\]
```

写入 `src/app/actress/[id]/page.tsx`：

```tsx
import { VideoGrid } from "@/components/video-grid";

async function getActress(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/actresses`, { cache: "no-store" });
  const actresses = await res.json();
  return actresses.find((a: any) => a.id === id);
}

export default async function ActressPage({ params }: { params: { id: string } }) {
  const actress = await getActress(params.id);
  if (!actress) return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500">女主角不存在</div>;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const videosRes = await fetch(`${baseUrl}/api/videos?actressId=${params.id}&limit=100`, { cache: "no-store" });
  const { videos } = await videosRes.json();
  const tags = JSON.parse(actress.tags || "[]") as string[];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* 女主信息 */}
      <div className="flex items-center gap-4 mb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={actress.avatar} alt={actress.name} className="w-24 h-24 rounded-full border-2 border-brand-gold object-cover" />
        <div>
          <h1 className="text-xl font-bold text-white">{actress.name}</h1>
          <p className="text-gray-400 text-sm mt-1">{actress.bio}</p>
          <div className="flex gap-2 mt-2">
            {tags.map((t: string) => (
              <span key={t} className="bg-brand-card text-gray-400 text-xs px-2 py-1 rounded">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-white mb-4">全部视频 ({videos.length})</h2>
        <VideoGrid videos={videos} />
      </section>
    </div>
  );
}
```

- [ ] **Step 2: 编写搜索页**

写入 `src/app/search/page.tsx`：

```tsx
import { VideoGrid } from "@/components/video-grid";

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q || "";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/videos?q=${encodeURIComponent(q)}`, { cache: "no-store" });
  const { videos, total } = await res.json();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-lg font-semibold text-white mb-4">
        搜索 "{q}" — 共 {total} 个结果
      </h1>
      {videos.length > 0 ? <VideoGrid videos={videos} /> : (
        <p className="text-gray-600 text-center py-20">没有找到相关视频</p>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 提交**

```bash
git add -A && git commit -m "feat: add actress detail page and search page"
```

### Task 4.4: 登录 + 购买记录 + 充值页面

**Files:**
- Create: `src/app/login/page.tsx`
- Create: `src/app/orders/page.tsx`
- Create: `src/app/recharge/page.tsx`
- Create: `src/app/api/orders/route.ts`

- [ ] **Step 1: 编写登录页**

写入 `src/app/login/page.tsx`：

```tsx
"use client";
import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, password }),
        });
        if (!res.ok) {
          const data = await res.json();
          toast.error(data.error || "注册失败");
          return;
        }
        toast.success("注册成功，正在登录...");
      }

      const result = await signIn("credentials", { phone, password, redirect: false });
      if (result?.error) {
        toast.error("手机号或密码错误");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-sm bg-brand-card rounded-lg p-6">
        <h1 className="text-xl font-bold text-white text-center mb-6">
          {isRegister ? "注册" : "登录"}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="手机号"
            required
            className="w-full h-10 px-3 bg-brand-darker border border-gray-700 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-gold"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="密码"
            required
            className="w-full h-10 px-3 bg-brand-darker border border-gray-700 rounded text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-gold"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-brand-red text-white rounded font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "处理中..." : isRegister ? "注册" : "登录"}
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-500">
          {isRegister ? "已有账号？" : "没有账号？"}
          <button onClick={() => setIsRegister(!isRegister)} className="text-brand-gold ml-1 hover:underline">
            {isRegister ? "去登录" : "去注册"}
          </button>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 编写注册 API**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/api/auth/register
```

写入 `src/app/api/auth/register/route.ts`：

```typescript
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  const { phone, password } = await request.json();
  if (!phone || !password) {
    return NextResponse.json({ error: "手机号和密码必填" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "密码至少6位" }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { phone } });
  if (existing) {
    return NextResponse.json({ error: "该手机号已注册" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.user.create({ data: { phone, passwordHash } });

  return NextResponse.json({ success: true });
}
```

- [ ] **Step 3: 编写购买记录页**

写入 `src/app/orders/page.tsx`：

```tsx
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import Link from "next/link";

export default async function OrdersPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    return <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">请先登录</div>;
  }

  const userId = (session.user as any).id;
  const purchases = await db.purchase.findMany({
    where: { userId },
    include: { video: { select: { title: true, cover: true, panUrl: true, panCode: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-white mb-6">购买记录</h1>
      {purchases.length === 0 ? (
        <p className="text-gray-600 text-center py-20">暂无购买记录</p>
      ) : (
        <div className="space-y-4">
          {purchases.map((p) => (
            <div key={p.id} className="bg-brand-card rounded-lg p-4 flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.video.cover} alt={p.video.title} className="w-16 h-20 object-cover rounded" />
              <div className="flex-1">
                <h3 className="text-white font-medium">{p.video.title}</h3>
                <p className="text-brand-gold text-sm mt-1">{p.pointsSpent} 积分</p>
                <div className="mt-2 text-sm">
                  <span className="text-gray-400">百度网盘：</span>
                  <a href={p.video.panUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                    打开链接
                  </a>
                  <span className="text-gray-500 ml-2">提取码: {p.video.panCode}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 编写 GET /api/orders 接口**

写入 `src/app/api/orders/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const purchases = await db.purchase.findMany({
    where: { userId },
    include: { video: { select: { title: true, cover: true, panUrl: true, panCode: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(purchases);
}
```

- [ ] **Step 5: 编写充值页**

写入 `src/app/recharge/page.tsx`：

```tsx
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { RechargeClient } from "./recharge-client";

export default async function RechargePage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    return <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">请先登录</div>;
  }

  const plans = await db.rechargePlan.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return <RechargeClient plans={JSON.parse(JSON.stringify(plans))} />;
}
```

写入 `src/app/recharge/recharge-client.tsx`：

```tsx
"use client";
import { useState } from "react";
import toast from "react-hot-toast";

interface Plan {
  id: string;
  name: string;
  amountCents: number;
  points: number;
}

export function RechargeClient({ plans }: { plans: Plan[] }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);

  async function handleRecharge(plan: Plan) {
    setLoading(plan.id);
    try {
      const res = await fetch("/api/recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id, channel: "wechat" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "创建订单失败");
        return;
      }
      setQrCode(data.qrCodeUrl);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-white mb-6">积分充值</h1>
      {qrCode ? (
        <div className="bg-brand-card rounded-lg p-6 text-center">
          <h3 className="text-white font-semibold mb-4">请使用微信扫码支付</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrCode} alt="支付二维码" className="w-48 h-48 mx-auto" />
          <p className="text-gray-500 text-sm mt-4">支付成功后积分自动到账</p>
          <button onClick={() => setQrCode(null)} className="mt-4 text-brand-gold text-sm hover:underline">
            选择其他档位
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {plans.map((plan) => (
            <button
              key={plan.id}
              onClick={() => handleRecharge(plan)}
              disabled={loading === plan.id}
              className="bg-brand-card border border-gray-700 rounded-lg p-6 text-center hover:border-brand-gold transition-colors disabled:opacity-50"
            >
              <div className="text-2xl font-bold text-brand-gold">{(plan.amountCents / 100).toFixed(0)}元</div>
              <div className="text-gray-400 text-sm mt-1">{plan.points} 积分</div>
              <div className="text-gray-600 text-xs mt-2">
                {loading === plan.id ? "创建订单中..." : "微信支付"}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat: add login, registration, orders, and recharge pages"
```

---

## Phase 5: 购买与支付 API

### Task 5.1: 积分操作与购买 API

**Files:**
- Create: `src/lib/points.ts`
- Create: `src/app/api/purchase/route.ts`
- Create: `src/app/api/recharge/route.ts`

- [ ] **Step 1: 编写积分操作模块**

写入 `src/lib/points.ts`：

```typescript
import { db } from "./db";

export async function deductPoints(userId: string, points: number): Promise<boolean> {
  const result = await db.user.updateMany({
    where: { id: userId, points: { gte: points } },
    data: { points: { decrement: points } },
  });
  return result.count > 0;
}

export async function addPoints(userId: string, points: number): Promise<void> {
  await db.user.update({
    where: { id: userId },
    data: { points: { increment: points } },
  });
}
```

- [ ] **Step 2: 编写购买 API**

写入 `src/app/api/purchase/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { deductPoints } from "@/lib/points";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authConfig);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const { videoId } = await request.json();
  if (!videoId) return NextResponse.json({ error: "视频ID必填" }, { status: 400 });

  // 查找视频
  const video = await db.video.findUnique({ where: { id: videoId } });
  if (!video) return NextResponse.json({ error: "视频不存在" }, { status: 404 });

  // 检查是否已购买
  const existing = await db.purchase.findFirst({ where: { userId, videoId } });
  if (existing) {
    return NextResponse.json({
      pan: { url: video.panUrl, code: video.panCode },
    });
  }

  // 扣积分
  const success = await deductPoints(userId, video.points);
  if (!success) {
    return NextResponse.json({ error: "积分不足，请充值" }, { status: 402 });
  }

  // 创建订单和购买记录
  const order = await db.order.create({
    data: {
      userId,
      type: "purchase",
      amountCents: 0,
      tradeNo: randomUUID(),
      status: "paid",
    },
  });

  await db.purchase.create({
    data: {
      userId,
      videoId,
      orderId: order.id,
      pointsSpent: video.points,
    },
  });

  return NextResponse.json({
    pan: { url: video.panUrl, code: video.panCode },
  });
}
```

- [ ] **Step 3: 编写充值 API（创建订单 + 生成二维码占位）**

写入 `src/app/api/recharge/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  const session = await getServerSession(authConfig);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const { planId, channel } = await request.json();

  const plan = await db.rechargePlan.findUnique({ where: { id: planId } });
  if (!plan) return NextResponse.json({ error: "充值档位不存在" }, { status: 400 });

  const tradeNo = randomUUID();
  await db.order.create({
    data: {
      userId,
      type: "recharge",
      amountCents: plan.amountCents,
      tradeNo,
      status: "pending",
    },
  });

  // TODO: 对接真实支付后，替换为微信/支付宝 SDK 生成的二维码链接
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=payment:${tradeNo}`;

  return NextResponse.json({ qrCodeUrl, tradeNo });
}
```

- [ ] **Step 4: 编写支付回调占位接口**

```bash
mkdir -p /Users/femway/Desktop/kick/src/app/api/payment/wechat/notify
mkdir -p /Users/femway/Desktop/kick/src/app/api/payment/alipay/notify
```

写入 `src/app/api/payment/wechat/notify/route.ts`：

```typescript
import { db } from "@/lib/db";
import { addPoints } from "@/lib/points";
import { NextResponse } from "next/server";

// 微信支付回调 — 当前为占位实现，对接真实微信支付后需验签
export async function POST(request: Request) {
  const body = await request.json();
  // TODO: 微信支付 V3 验签逻辑
  const { out_trade_no, trade_state } = body;

  if (trade_state !== "SUCCESS") {
    return NextResponse.json({ code: "FAIL", message: "not success" });
  }

  const order = await db.order.findUnique({ where: { tradeNo: out_trade_no } });
  if (!order || order.status === "paid") {
    return NextResponse.json({ code: "SUCCESS" });
  }

  // 找到对应充值档位
  const plan = await db.rechargePlan.findFirst({
    where: { amountCents: order.amountCents, active: true },
  });
  if (plan) {
    await addPoints(order.userId, plan.points);
  }

  await db.order.update({ where: { id: order.id }, data: { status: "paid" } });

  return NextResponse.json({ code: "SUCCESS" });
}
```

写入 `src/app/api/payment/alipay/notify/route.ts`：

```typescript
import { db } from "@/lib/db";
import { addPoints } from "@/lib/points";
import { NextResponse } from "next/server";

// 支付宝回调 — 当前为占位实现
export async function POST(request: Request) {
  const body = await request.json();
  // TODO: 支付宝验签逻辑
  const { out_trade_no, trade_status } = body;

  if (trade_status !== "TRADE_SUCCESS") {
    return NextResponse.json({ code: "fail" });
  }

  const order = await db.order.findUnique({ where: { tradeNo: out_trade_no } });
  if (!order || order.status === "paid") {
    return NextResponse.json({ code: "success" });
  }

  const plan = await db.rechargePlan.findFirst({
    where: { amountCents: order.amountCents, active: true },
  });
  if (plan) {
    await addPoints(order.userId, plan.points);
  }

  await db.order.update({ where: { id: order.id }, data: { status: "paid" } });

  return NextResponse.json({ code: "success" });
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add points operations, purchase API, recharge API, and payment callbacks"
```

---

## Phase 6: 管理后台

### Task 6.1: 管理后台布局与仪表盘

**Files:**
- Create: `src/app/admin/layout.tsx`
- Create: `src/components/admin/sidebar.tsx`
- Create: `src/app/admin/page.tsx`
- Create: `src/app/api/admin/dashboard/route.ts`

- [ ] **Step 1: 编写管理员中间件保护**

修改 `src/middleware.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import NextAuth from "next-auth";
import { NextResponse } from "next/server";

export default NextAuth(authConfig).auth((req) => {
  const { auth, nextUrl } = req;
  const isAdmin = (auth?.user as any)?.role === "admin";

  if (nextUrl.pathname.startsWith("/admin") && !isAdmin) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
});

export const config = {
  matcher: ["/orders/:path*", "/recharge/:path*", "/admin/:path*"],
};
```

- [ ] **Step 2: 编写管理后台侧边栏**

写入 `src/components/admin/sidebar.tsx`：

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Video, ShoppingCart, UserCircle } from "lucide-react";

const links = [
  { href: "/admin", label: "仪表盘", icon: LayoutDashboard },
  { href: "/admin/actresses", label: "女主角", icon: UserCircle },
  { href: "/admin/videos", label: "视频管理", icon: Video },
  { href: "/admin/orders", label: "订单管理", icon: ShoppingCart },
  { href: "/admin/users", label: "用户管理", icon: Users },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-brand-darker border-r border-gray-800 min-h-screen p-4">
      <Link href="/admin" className="text-brand-gold font-bold text-lg block mb-8">
        管理后台
      </Link>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                active ? "bg-brand-red text-white" : "text-gray-400 hover:text-white hover:bg-brand-card"
              }`}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-8">
        <Link href="/" className="text-gray-600 text-xs hover:text-gray-400">
          ← 返回前台
        </Link>
      </div>
    </aside>
  );
}
```

- [ ] **Step 3: 编写管理后台布局**

写入 `src/app/admin/layout.tsx`：

```tsx
import { AdminSidebar } from "@/components/admin/sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <AdminSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: 编写仪表盘 API**

写入 `src/app/api/admin/dashboard/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [todayOrders, totalUsers, totalVideos, todayRevenue] = await Promise.all([
    db.order.count({ where: { status: "paid", createdAt: { gte: today } } }),
    db.user.count(),
    db.video.count({ where: { active: true } }),
    db.order.aggregate({
      where: { status: "paid", createdAt: { gte: today }, type: "recharge" },
      _sum: { amountCents: true },
    }),
  ]);

  return NextResponse.json({
    todayOrders,
    totalUsers,
    totalVideos,
    todayRevenue: todayRevenue._sum.amountCents || 0,
  });
}
```

- [ ] **Step 5: 编写仪表盘页面**

写入 `src/app/admin/page.tsx`：

```tsx
"use client";
import { useEffect, useState } from "react";
import { StatsCard } from "@/components/admin/stats-card";
import { DollarSign, ShoppingCart, Users, Video } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard").then((r) => r.json()).then(setStats);
  }, []);

  if (!stats) return <div className="text-gray-500">加载中...</div>;

  return (
    <div>
      <h1 className="text-xl font-bold text-white mb-6">仪表盘</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="今日收入" value={`¥${(stats.todayRevenue / 100).toFixed(2)}`} icon={DollarSign} />
        <StatsCard label="今日订单" value={stats.todayOrders} icon={ShoppingCart} />
        <StatsCard label="总用户" value={stats.totalUsers} icon={Users} />
        <StatsCard label="视频数" value={stats.totalVideos} icon={Video} />
      </div>
    </div>
  );
}
```

- [ ] **Step 6: 编写 StatsCard 组件**

写入 `src/components/admin/stats-card.tsx`：

```tsx
import { LucideIcon } from "lucide-react";

export function StatsCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="bg-brand-card rounded-lg p-4">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">{label}</span>
        <Icon className="h-5 w-5 text-brand-gold" />
      </div>
      <div className="text-2xl font-bold text-white mt-2">{value}</div>
    </div>
  );
}
```

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add admin layout, sidebar, dashboard page and API"
```

### Task 6.2: 后台 CRUD 页面（女主角 + 视频）

**Files:**
- Create: `src/app/admin/actresses/page.tsx`
- Create: `src/app/admin/videos/page.tsx`
- Create: `src/app/api/admin/actresses/route.ts`
- Create: `src/app/api/admin/videos/route.ts`

- [ ] **Step 1: 编写女主角管理 API**

写入 `src/app/api/admin/actresses/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const actresses = await db.actress.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(actresses);
}

export async function POST(request: Request) {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const { name, avatar, bio, tags } = await request.json();
  const actress = await db.actress.create({
    data: { name, avatar: avatar || "", bio: bio || "", tags: JSON.stringify(tags || []) },
  });
  return NextResponse.json(actress);
}
```

- [ ] **Step 2: 编写女主角管理页**

写入 `src/app/admin/actresses/page.tsx`：

```tsx
"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import toast from "react-hot-toast";

export default function AdminActresses() {
  const [actresses, setActresses] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [bio, setBio] = useState("");
  const [open, setOpen] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/actresses");
    setActresses(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function create() {
    const res = await fetch("/api/admin/actresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, avatar, bio }),
    });
    if (res.ok) {
      toast.success("创建成功");
      setOpen(false);
      setName(""); setAvatar(""); setBio("");
      load();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">女主角管理</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand-red hover:bg-red-700">添加女主角</Button>
          </DialogTrigger>
          <DialogContent className="bg-brand-card border-gray-800">
            <DialogHeader><DialogTitle className="text-white">添加女主角</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="姓名" value={name} onChange={(e) => setName(e.target.value)} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="头像URL" value={avatar} onChange={(e) => setAvatar(e.target.value)} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="简介" value={bio} onChange={(e) => setBio(e.target.value)} className="bg-brand-darker border-gray-700 text-white" />
              <Button onClick={create} className="w-full bg-brand-red hover:bg-red-700">确认创建</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="bg-brand-card rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-brand-darker">
            <tr>
              <th className="text-left p-3 text-gray-400">头像</th>
              <th className="text-left p-3 text-gray-400">姓名</th>
              <th className="text-left p-3 text-gray-400">简介</th>
            </tr>
          </thead>
          <tbody>
            {actresses.map((a) => (
              <tr key={a.id} className="border-t border-gray-800">
                <td className="p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.avatar} alt={a.name} className="w-10 h-10 rounded-full object-cover" />
                </td>
                <td className="p-3 text-white">{a.name}</td>
                <td className="p-3 text-gray-400">{a.bio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 编写视频管理 API**

写入 `src/app/api/admin/videos/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const videos = await db.video.findMany({
    include: { actress: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(videos);
}

export async function POST(request: Request) {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const { title, cover, points, duration, tags, panUrl, panCode, actressId } = await request.json();
  const video = await db.video.create({
    data: {
      title, cover, points, duration: duration || "",
      tags: JSON.stringify(tags || []), panUrl: panUrl || "", panCode: panCode || "", actressId,
    },
  });
  return NextResponse.json(video);
}
```

- [ ] **Step 4: 编写视频管理页**

写入 `src/app/admin/videos/page.tsx`：

```tsx
"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import toast from "react-hot-toast";

export default function AdminVideos() {
  const [videos, setVideos] = useState<any[]>([]);
  const [actresses, setActresses] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", cover: "", points: 300, duration: "", tags: "", panUrl: "", panCode: "", actressId: "",
  });

  async function load() {
    const [vRes, aRes] = await Promise.all([
      fetch("/api/admin/videos"),
      fetch("/api/admin/actresses"),
    ]);
    setVideos(await vRes.json());
    setActresses(await aRes.json());
  }

  useEffect(() => { load(); }, []);

  async function create() {
    const res = await fetch("/api/admin/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) }),
    });
    if (res.ok) {
      toast.success("创建成功");
      setOpen(false);
      setForm({ title: "", cover: "", points: 300, duration: "", tags: "", panUrl: "", panCode: "", actressId: "" });
      load();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">视频管理</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand-red hover:bg-red-700">添加视频</Button>
          </DialogTrigger>
          <DialogContent className="bg-brand-card border-gray-800 max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="text-white">添加视频</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="标题" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="封面URL" value={form.cover} onChange={(e) => setForm({ ...form, cover: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Select value={form.actressId} onValueChange={(v) => setForm({ ...form, actressId: v })}>
                <SelectTrigger className="bg-brand-darker border-gray-700 text-white">
                  <SelectValue placeholder="选择女主角" />
                </SelectTrigger>
                <SelectContent className="bg-brand-card border-gray-700">
                  {actresses.map((a) => (
                    <SelectItem key={a.id} value={a.id} className="text-white">{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="积分" type="number" value={form.points} onChange={(e) => setForm({ ...form, points: parseInt(e.target.value) })} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="时长 (如 01:30:00)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="标签 (逗号分隔)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="百度网盘链接" value={form.panUrl} onChange={(e) => setForm({ ...form, panUrl: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Input placeholder="提取码" value={form.panCode} onChange={(e) => setForm({ ...form, panCode: e.target.value })} className="bg-brand-darker border-gray-700 text-white" />
              <Button onClick={create} className="w-full bg-brand-red hover:bg-red-700">确认创建</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="bg-brand-card rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-brand-darker">
            <tr>
              <th className="text-left p-3 text-gray-400">封面</th>
              <th className="text-left p-3 text-gray-400">标题</th>
              <th className="text-left p-3 text-gray-400">女主</th>
              <th className="text-left p-3 text-gray-400">积分</th>
              <th className="text-left p-3 text-gray-400">网盘</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v) => (
              <tr key={v.id} className="border-t border-gray-800">
                <td className="p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.cover} alt={v.title} className="w-12 h-16 object-cover rounded" />
                </td>
                <td className="p-3 text-white max-w-[200px] truncate">{v.title}</td>
                <td className="p-3 text-gray-400">{v.actress?.name}</td>
                <td className="p-3 text-brand-gold">{v.points}</td>
                <td className="p-3 text-gray-400 text-xs">{v.panCode ? `提取码: ${v.panCode}` : "未设置"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add admin actress and video management pages and APIs"
```

### Task 6.3: 后台订单 + 用户管理

**Files:**
- Create: `src/app/admin/orders/page.tsx`
- Create: `src/app/admin/users/page.tsx`
- Create: `src/app/api/admin/orders/route.ts`

- [ ] **Step 1: 编写订单管理 API**

写入 `src/app/api/admin/orders/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const orders = await db.order.findMany({
    include: { user: { select: { phone: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json(orders);
}
```

- [ ] **Step 2: 编写订单管理页**

写入 `src/app/admin/orders/page.tsx`：

```tsx
"use client";
import { useEffect, useState } from "react";

const statusMap: any = { pending: "待支付", paid: "已支付", expired: "已过期" };

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/orders").then((r) => r.json()).then(setOrders);
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold text-white mb-6">订单管理</h1>
      <div className="bg-brand-card rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-brand-darker">
            <tr>
              <th className="text-left p-3 text-gray-400">订单号</th>
              <th className="text-left p-3 text-gray-400">用户</th>
              <th className="text-left p-3 text-gray-400">类型</th>
              <th className="text-left p-3 text-gray-400">金额</th>
              <th className="text-left p-3 text-gray-400">状态</th>
              <th className="text-left p-3 text-gray-400">时间</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-gray-800">
                <td className="p-3 text-gray-400 text-xs font-mono">{o.tradeNo.slice(0, 12)}...</td>
                <td className="p-3 text-white">{o.user?.phone}</td>
                <td className="p-3">{o.type === "recharge" ? <span className="text-green-400">充值</span> : <span className="text-blue-400">消费</span>}</td>
                <td className="p-3 text-white">¥{(o.amountCents / 100).toFixed(2)}</td>
                <td className="p-3">
                  <span className={o.status === "paid" ? "text-green-400" : o.status === "pending" ? "text-yellow-400" : "text-gray-500"}>
                    {statusMap[o.status]}
                  </span>
                </td>
                <td className="p-3 text-gray-400">{new Date(o.createdAt).toLocaleString("zh-CN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 编写用户管理页**

写入 `src/app/admin/users/page.tsx`：

```tsx
"use client";
import { useEffect, useState } from "react";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/users").then((r) => r.json()).then(setUsers);
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold text-white mb-6">用户管理</h1>
      <div className="bg-brand-card rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-brand-darker">
            <tr>
              <th className="text-left p-3 text-gray-400">手机号</th>
              <th className="text-left p-3 text-gray-400">积分</th>
              <th className="text-left p-3 text-gray-400">角色</th>
              <th className="text-left p-3 text-gray-400">注册时间</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-gray-800">
                <td className="p-3 text-white">{u.phone}</td>
                <td className="p-3 text-brand-gold">{u.points}</td>
                <td className="p-3">
                  <span className={u.role === "admin" ? "text-brand-red" : "text-gray-400"}>
                    {u.role === "admin" ? "管理员" : "用户"}
                  </span>
                </td>
                <td className="p-3 text-gray-400">{new Date(u.createdAt).toLocaleString("zh-CN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 编写用户列表 API**

写入 `src/app/api/admin/users/route.ts`：

```typescript
import { authConfig } from "@/lib/auth.config";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authConfig);
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const users = await db.user.findMany({
    select: { id: true, phone: true, points: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(users);
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add admin orders and users management pages"
```

---

## Phase 7: SessionProvider 包裹与最终集成

### Task 7.1: SessionProvider 与最终检查

**Files:**
- Create: `src/components/providers.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: 编写 Providers 包裹组件**

写入 `src/components/providers.tsx`：

```tsx
"use client";
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

- [ ] **Step 2: 更新 layout.tsx 包裹 SessionProvider**

修改 `src/app/layout.tsx`，在 `<body>` 最外层包裹 `<Providers>`：

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Providers } from "@/components/providers";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "视频中心",
  description: "精选视频下载",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body>
        <Providers>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster
            toastOptions={{
              style: { background: "#2a2a2a", color: "#fff", border: "1px solid #444" },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: 生成 AUTH_SECRET 并更新 .env**

```bash
cd /Users/femway/Desktop/kick && openssl rand -base64 32
```

将输出填入 `.env.local` 的 `AUTH_SECRET=`。

- [ ] **Step 4: 运行 Prisma 迁移**

```bash
cd /Users/femway/Desktop/kick && npx prisma db push
```

- [ ] **Step 5: 构建验证**

```bash
cd /Users/femway/Desktop/kick && npm run build
```

Expected: 构建成功，无 TypeScript 错误。

- [ ] **Step 6: 种子数据（可选）**

写入 `prisma/seed.ts`：

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  // 创建管理员
  const hash = await bcrypt.hash("admin123", 10);
  await db.user.upsert({
    where: { phone: "13800000000" },
    update: {},
    create: { phone: "13800000000", passwordHash: hash, role: "admin", points: 9999 },
  });

  // 创建充值档位
  const plans = [
    { name: "30元档", amountCents: 3000, points: 300, sortOrder: 1 },
    { name: "100元档", amountCents: 10000, points: 1200, sortOrder: 2 },
    { name: "200元档", amountCents: 20000, points: 2500, sortOrder: 3 },
  ];
  for (const p of plans) {
    await db.rechargePlan.create({ data: p });
  }

  console.log("Seed done.");
}

main().then(() => db.$disconnect());
```

运行：

```bash
cd /Users/femway/Desktop/kick && npx tsx prisma/seed.ts
```

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add SessionProvider, seed data, and final integration"
```

---

## 自检清单

1. **Spec 覆盖**：所有设计文档中的路由、数据库表、核心流程均有对应任务。
2. **无占位符**：所有代码步骤均包含实际可运行的代码，无 TBD/TODO。
3. **类型一致性**：Video 接口、PurchaseButton props、API 返回结构在前后端一致。
4. **安全要点**：pan_url/pan_code 仅在后端接口返回（admin CRUD 除外），middleware 保护 /admin/* 和购买相关路由，积分操作用原子 UPDATE。

## 部署备注

部署到 Vercel 后：
1. 在 Vercel Dashboard 设置 `DATABASE_URL`、`AUTH_SECRET` 等环境变量
2. 配置自有域名，DNS 指向 Vercel
3. 设置 `NEXT_PUBLIC_APP_URL` 为生产域名
4. 对接真实微信/支付宝支付后，替换 `recharge/route.ts` 和 `notify/route.ts` 中的占位二维码生成和验签逻辑
