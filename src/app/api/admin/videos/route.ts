import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const body = await request.json();
  if (!body.title || !body.actressId || body.points == null) {
    return NextResponse.json({ error: "标题、女优、积分必填" }, { status: 400 });
  }

  const video = await db.video.create({
    data: {
      title: body.title,
      cover: body.cover || "",
      points: body.points,
      duration: body.duration || "",
      tags: body.tags || "[]",
      panUrl: body.panUrl || "",
      panCode: body.panCode || "",
      actressId: body.actressId,
      sortOrder: body.sortOrder || 0,
    },
  });

  return NextResponse.json(video);
}
