import { auth } from "@/lib/auth.config";
import { NextResponse } from "next/server";
import { copyFile } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { path: filePath } = await request.json();
  if (!filePath) {
    return NextResponse.json({ error: "未指定文件" }, { status: 400 });
  }

  try {
    const rel = filePath.replace(/^\//, "");
    const src = path.join(process.cwd(), "public", rel);
    const dest = path.join(process.cwd(), "public", "uploads", "alipay-qr.png");
    await copyFile(src, dest);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "复制文件失败" }, { status: 500 });
  }
}
