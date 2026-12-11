import { connectDB } from "@/lib/server/db";
import { FileModel } from "@/lib/server/models";

export const runtime = "nodejs";

/** 파일 내용(바이트) — 서명 검증과 다운로드에 사용 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const doc = await FileModel.findById(id).select("+data expiresAt").lean();
  if (!doc || new Date(doc.expiresAt) <= new Date()) return new Response("not-found", { status: 404 });
  return new Response(new Uint8Array(doc.data), {
    headers: { "Content-Type": "application/octet-stream", "Cache-Control": "no-store" },
  });
}
