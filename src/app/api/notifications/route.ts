import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ count: 0 });

  const userId = (session.user as any).id;

  // 统计最近7天内审核完成的充值订单（用户还没看过的）
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const count = await db.order.count({
    where: {
      userId,
      type: "recharge",
      status: { in: ["paid", "denied"] },
      createdAt: { gte: since },
    },
  });

  return NextResponse.json({ count });
}
