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
  if (body.name !== undefined) data.name = body.name;
  if (body.avatar !== undefined) data.avatar = body.avatar;
  if (body.bio !== undefined) data.bio = body.bio;
  if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;
  if (body.active !== undefined) data.active = body.active;

  const actress = await db.actress.update({ where: { id }, data });
  return NextResponse.json(actress);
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
    const videoIds = (await db.video.findMany({ where: { actressId: id }, select: { id: true } })).map((v) => v.id);

    await db.$transaction([
      db.purchase.deleteMany({ where: { videoId: { in: videoIds } } }),
      db.video.deleteMany({ where: { actressId: id } }),
      db.actress.delete({ where: { id } }),
    ]);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: "删除失败：" + (e.message || "未知错误") }, { status: 500 });
  }
}
