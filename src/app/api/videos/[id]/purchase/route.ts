import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { id: videoId } = await params;
  const userId = (session.user as any).id;

  const video = await db.video.findUnique({
    where: { id: videoId },
    select: { id: true, points: true, panUrl: true, panCode: true, active: true },
  });

  if (!video || !video.active) {
    return NextResponse.json({ error: "视频不存在" }, { status: 404 });
  }

  const { points } = video;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { points: true },
  });

  if (!user || user.points < points) {
    return NextResponse.json({ error: "积分不足" }, { status: 402 });
  }

  const result = await db.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: userId, points: { gte: points } },
      data: { points: { decrement: points } },
    });

    if (!updated) throw new Error("积分不足");

    const order = await tx.order.create({
      data: {
        userId,
        type: "purchase",
        amountCents: 0,
        tradeNo: `P${Date.now()}-${userId.slice(-6)}`,
        status: "paid",
      },
    });

    await tx.purchase.create({
      data: {
        userId,
        videoId,
        orderId: order.id,
        pointsSpent: points,
      },
    });

    return { panUrl: video.panUrl, panCode: video.panCode };
  });

  return NextResponse.json(result);
}
