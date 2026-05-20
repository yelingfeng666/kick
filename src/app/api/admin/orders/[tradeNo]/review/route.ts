import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tradeNo: string }> }
) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { tradeNo } = await params;
  const { action, points } = await request.json();

  const order = await db.order.findUnique({ where: { tradeNo } });
  if (!order || order.status !== "pending_review") {
    return NextResponse.json({ error: "订单不存在或已处理" }, { status: 400 });
  }

  if (action === "approve") {
    await db.$transaction([
      db.order.update({ where: { tradeNo }, data: { status: "paid" } }),
      db.user.update({
        where: { id: order.userId },
        data: { points: { increment: points || Math.round(order.amountCents / 100) } },
      }),
    ]);
    return NextResponse.json({ success: true, message: "审核通过，积分已到账" });
  }

  if (action === "deny") {
    await db.order.update({ where: { tradeNo }, data: { status: "denied" } });
    return NextResponse.json({ success: true, message: "已拒绝" });
  }

  return NextResponse.json({ error: "无效操作" }, { status: 400 });
}
