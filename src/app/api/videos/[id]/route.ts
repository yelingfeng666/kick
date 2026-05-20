import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const video = await db.video.findUnique({
    where: { id },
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
