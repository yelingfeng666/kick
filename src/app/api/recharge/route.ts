import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const { planId } = await request.json();

  if (!planId) {
    return NextResponse.json({ error: "请选择充值方案" }, { status: 400 });
  }

  const plan = await db.rechargePlan.findUnique({ where: { id: planId } });
  if (!plan || !plan.active) {
    return NextResponse.json({ error: "充值方案不存在" }, { status: 404 });
  }

  const tradeNo = `R${Date.now()}-${userId.slice(-6)}`;

  await db.order.create({
    data: {
      userId,
      type: "recharge",
      amountCents: plan.amountCents,
      tradeNo,
      status: "pending_review",
    },
  });

  return NextResponse.json({ orderId: tradeNo });
}
