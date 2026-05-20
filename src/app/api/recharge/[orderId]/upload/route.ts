import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { orderId } = await params;
  const { screenshot } = await request.json();

  if (!screenshot) {
    return NextResponse.json({ error: "请上传支付截图" }, { status: 400 });
  }

  await db.order.update({
    where: { tradeNo: orderId },
    data: { screenshot, status: "pending_review" },
  });

  return NextResponse.json({ success: true });
}
