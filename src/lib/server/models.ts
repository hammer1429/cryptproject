import { Schema, model, models, type Model } from "mongoose";

/** 업로드 파일 (파일 내용 + 해시 + 전자서명 + 횟수/만료 정보) */
export interface FileDoc {
  _id: string;
  name: string;
  size: number;
  uploadedAt: Date;
  expiresAt: Date;
  maxDownloads: number;
  downloadCount: number;
  data: Buffer;
  digest: string;
  signature: string;
  publicKeyJwk?: Record<string, unknown>;
  signatureImage?: string;
}

const fileSchema = new Schema<FileDoc>({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedAt: { type: Date, required: true },
  // TTL 인덱스: 만료 시각이 지나면 MongoDB가 자동으로 문서를 삭제한다.
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  maxDownloads: { type: Number, required: true, min: 1 },
  downloadCount: { type: Number, required: true, default: 0 },
  data: { type: Buffer, required: true, select: false }, // 목록 조회 때는 파일 내용을 빼고 가져온다
  digest: { type: String, required: true },
  signature: { type: String, required: true },
  publicKeyJwk: { type: Schema.Types.Mixed },
  signatureImage: { type: String },
});

export interface LogDoc {
  _id: string;
  fileId: string;
  fileName: string;
  fileSize: number;
  downloadedAt: Date;
  downloadNumber: number;
  maxDownloads: number;
  downloadsRemaining: number;
}

const logSchema = new Schema<LogDoc>({
  _id: { type: String, required: true },
  fileId: { type: String, required: true, index: true },
  fileName: String,
  fileSize: Number,
  downloadedAt: { type: Date, required: true, index: true },
  downloadNumber: Number,
  maxDownloads: Number,
  downloadsRemaining: Number,
});

export const FileModel: Model<FileDoc> = models.File ?? model<FileDoc>("File", fileSchema);
export const LogModel: Model<LogDoc> = models.DownloadLog ?? model<LogDoc>("DownloadLog", logSchema);

/** 화면에 내려줄 형태 (시각은 숫자 ms) */
export function toMeta(d: Omit<FileDoc, "data">) {
  return {
    id: d._id,
    name: d.name,
    size: d.size,
    uploadedAt: new Date(d.uploadedAt).getTime(),
    expiresAt: new Date(d.expiresAt).getTime(),
    maxDownloads: d.maxDownloads,
    downloadCount: d.downloadCount,
    digest: d.digest,
    signature: d.signature,
    publicKeyJwk: d.publicKeyJwk,
    signatureImage: d.signatureImage,
  };
}
