import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = body.title;
  if (body.cover !== undefined) data.cover = body.cover;
  if (body.points !== undefined) data.points = body.points;
  if (body.duration !== undefined) data.duration = body.duration;
  if (body.tags !== undefined) data.tags = body.tags;
  if (body.panUrl !== undefined) data.panUrl = body.panUrl;
  if (body.panCode !== undefined) data.panCode = body.panCode;
  if (body.actressId !== undefined) data.actressId = body.actressId;
  if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;
  if (body.active !== undefined) data.active = body.active;

  const video = await db.video.update({ where: { id }, data });
  return NextResponse.json(video);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;

  try {
    await db.$transaction([
      db.purchase.deleteMany({ where: { videoId: id } }),
      db.video.delete({ where: { id } }),
    ]);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: "删除失败：" + (e.message || "未知错误") }, { status: 500 });
  }
}
