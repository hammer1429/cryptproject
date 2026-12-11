import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { FileModel, toMeta } from "@/lib/server/models";

export const runtime = "nodejs";
const MAX_BYTES = 4 * 1024 * 1024; // Vercel 요청 크기 제한(약 4.5MB) 때문에 4MB로 제한

/** 파일 목록 (만료되지 않은 것만, 파일 내용 제외) */
export async function GET() {
  await connectDB();
  const docs = await FileModel.find({ expiresAt: { $gt: new Date() } }).sort({ uploadedAt: -1 }).lean();
  return NextResponse.json(docs.map(toMeta));
}

/** 업로드: multipart/form-data 로 file(파일) + meta(JSON 문자열) 를 받는다. */
export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  const metaRaw = form.get("meta");
  if (!(file instanceof File) || typeof metaRaw !== "string") {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "파일은 4MB 이하만 올릴 수 있습니다." }, { status: 413 });
  }
  const meta = JSON.parse(metaRaw);
  if (
    typeof meta.id !== "string" || typeof meta.digest !== "string" || typeof meta.signature !== "string" ||
    !Number.isSafeInteger(meta.maxDownloads) || meta.maxDownloads < 1 || typeof meta.expiresAt !== "number"
  ) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  await connectDB();
  await FileModel.create({
    _id: meta.id,
    name: file.name,
    size: file.size,
    uploadedAt: new Date(),
    expiresAt: new Date(meta.expiresAt),
    maxDownloads: meta.maxDownloads,
    downloadCount: 0,
    data: Buffer.from(await file.arrayBuffer()),
    digest: meta.digest,
    signature: meta.signature,
    publicKeyJwk: meta.publicKeyJwk,
    signatureImage: typeof meta.signatureImage === "string" ? meta.signatureImage : undefined,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
