import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { LogModel } from "@/lib/server/models";

export const runtime = "nodejs";

/** 다운로드 로그 (최신순) */
export async function GET() {
  await connectDB();
  const logs = await LogModel.find().sort({ downloadedAt: -1 }).limit(500).lean();
  return NextResponse.json(
    logs.map((l) => ({ ...l, id: l._id, downloadedAt: new Date(l.downloadedAt).getTime() })),
  );
}
