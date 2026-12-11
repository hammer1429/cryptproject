import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { FileModel, toMeta } from "@/lib/server/models";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

/** 파일 정보 하나 (내용 제외) */
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  await connectDB();
  const doc = await FileModel.findById(id).lean();
  if (!doc) return NextResponse.json({ error: "not-found" }, { status: 404 });
  return NextResponse.json(toMeta(doc));
}

/** 파일 삭제 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  await connectDB();
  await FileModel.deleteOne({ _id: id });
  return NextResponse.json({ ok: true });
}
