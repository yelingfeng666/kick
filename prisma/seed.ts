import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";
import "dotenv/config";

async function main() {
  const url = process.env.DATABASE_URL!;
  const adapter = new PrismaMariaDb(url);
  const db = new PrismaClient({ adapter });

  console.log("Seeding database...\n");

  // 1. Recharge plans
  console.log("Creating recharge plans...");
  const plans = await Promise.all([
    db.rechargePlan.upsert({
      where: { id: "plan-30" },
      update: { name: "30元套餐", amountCents: 3000, points: 30, sortOrder: 1, active: true },
      create: { id: "plan-30", name: "30元套餐", amountCents: 3000, points: 30, sortOrder: 1 },
    }),
    db.rechargePlan.upsert({
      where: { id: "plan-98" },
      update: { name: "98元套餐", amountCents: 9800, points: 120, sortOrder: 2, active: true },
      create: { id: "plan-98", name: "98元套餐", amountCents: 9800, points: 120, sortOrder: 2 },
    }),
    db.rechargePlan.upsert({
      where: { id: "plan-198" },
      update: { name: "198元套餐", amountCents: 19800, points: 280, sortOrder: 3, active: true },
      create: { id: "plan-198", name: "198元套餐", amountCents: 19800, points: 280, sortOrder: 3 },
    }),
  ]);
  console.log(`  ${plans.length} recharge plans created`);

  // 2. Sample actresses
  console.log("Creating sample actresses...");
  const actressData = [
    { id: "actress-1", name: "明日花绮罗", avatar: "", bio: "人气女优", tags: '["推荐","热门"]', sortOrder: 1 },
    { id: "actress-2", name: "三上悠亚", avatar: "", bio: "知名女优", tags: '["推荐"]', sortOrder: 2 },
    { id: "actress-3", name: "深田咏美", avatar: "", bio: "新锐女优", tags: '["热门"]', sortOrder: 3 },
    { id: "actress-4", name: "相泽南", avatar: "", bio: "实力派女优", tags: '[]', sortOrder: 4 },
  ];

  for (const a of actressData) {
    await db.actress.upsert({
      where: { id: a.id },
      update: { name: a.name, active: true },
      create: a,
    });
  }
  console.log(`  ${actressData.length} actresses created`);

  // 3. Sample videos
  console.log("Creating sample videos...");
  const videoData = [
    { id: "video-1", title: "明日花绮罗 · 密室诱惑", cover: "", points: 30, duration: "58分", tags: '["推荐","HOT"]', actressId: "actress-1", sortOrder: 1, panUrl: "https://pan.baidu.com/s/1example1", panCode: "abcd" },
    { id: "video-2", title: "明日花绮罗 · 泳装特辑", cover: "", points: 30, duration: "45分", tags: '["NEW"]', actressId: "actress-1", sortOrder: 2, panUrl: "https://pan.baidu.com/s/1example2", panCode: "efgh" },
    { id: "video-3", title: "三上悠亚 · 制服少女", cover: "", points: 30, duration: "62分", tags: '["推荐"]', actressId: "actress-2", sortOrder: 1, panUrl: "https://pan.baidu.com/s/1example3", panCode: "ijkl" },
    { id: "video-4", title: "三上悠亚 · 温泉之旅", cover: "", points: 30, duration: "51分", tags: '["HOT","NEW"]', actressId: "actress-2", sortOrder: 2, panUrl: "https://pan.baidu.com/s/1example4", panCode: "mnop" },
    { id: "video-5", title: "深田咏美 · 办公室秘密", cover: "", points: 30, duration: "48分", tags: '["NEW"]', actressId: "actress-3", sortOrder: 1, panUrl: "https://pan.baidu.com/s/1example5", panCode: "qrst" },
    { id: "video-6", title: "相泽南 · 海边假日", cover: "", points: 30, duration: "55分", tags: '["推荐"]', actressId: "actress-4", sortOrder: 1, panUrl: "https://pan.baidu.com/s/1example6", panCode: "uvwx" },
  ];

  for (const v of videoData) {
    await db.video.upsert({
      where: { id: v.id },
      update: { title: v.title, active: true },
      create: v,
    });
  }
  console.log(`  ${videoData.length} videos created`);

  // 4. Admin user
  console.log("Creating admin user...");
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await db.user.upsert({
    where: { phone: "13800000000" },
    update: { role: "admin" },
    create: {
      phone: "13800000000",
      passwordHash,
      role: "admin",
      points: 9999,
    },
  });
  console.log("  Admin user: 13800000000 / admin123");

  await db.$disconnect();
  console.log("\nSeeding complete!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
