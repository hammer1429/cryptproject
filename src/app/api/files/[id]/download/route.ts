import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { FileModel, LogModel } from "@/lib/server/models";

export const runtime = "nodejs";

/**
 * 다운로드 1회 차감.
 * "만료되지 않았고 횟수가 남아 있을 때만 +1" 을 한 번의 원자적 연산으로 처리해서
 * 동시에 여러 번 눌러도 횟수를 넘길 수 없다.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const now = new Date();

  const updated = await FileModel.findOneAndUpdate(
    { _id: id, expiresAt: { $gt: now }, $expr: { $lt: ["$downloadCount", "$maxDownloads"] } },
    { $inc: { downloadCount: 1 } },
    { new: true },
  ).lean();

  if (!updated) {
    const doc = await FileModel.findById(id).lean();
    const reason = !doc ? "not-found" : new Date(doc.expiresAt) <= now ? "expired" : "limit-reached";
    return NextResponse.json({ allowed: false, reason });
  }

  const downloadsRemaining = updated.maxDownloads - updated.downloadCount;
  await LogModel.create({
    _id: crypto.randomUUID(),
    fileId: updated._id,
    fileName: updated.name,
    fileSize: updated.size,
    downloadedAt: now,
    downloadNumber: updated.downloadCount,
    maxDownloads: updated.maxDownloads,
    downloadsRemaining,
  });
  // 마지막 횟수를 쓰면 바로 삭제 (내용은 이 응답 전에 이미 받아 둔 상태)
  if (downloadsRemaining <= 0) await FileModel.deleteOne({ _id: id });

  return NextResponse.json({ allowed: true, downloadsRemaining });
}
