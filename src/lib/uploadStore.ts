/**
 * 파일 저장소 (MongoDB 연동 버전)
 * 예전에는 브라우저 IndexedDB에 저장했지만, 이제는 /api 를 거쳐 MongoDB에 저장한다.
 * 함수 이름과 반환 형태는 예전과 같아서 화면 코드는 고치지 않아도 된다.
 */

export interface UploadedFileRecord {
  id: string;
  name: string;
  size: number;
  uploadedAt: number;
  expiresAt: number;
  maxDownloads?: number;
  downloadCount?: number;
  file: Blob;
  digest: string;
  signature: string;
  publicKeyJwk?: JsonWebKey;
  signatureImage?: string;
}

export interface DownloadLogRecord {
  id: string;
  fileId: string;
  fileName: string;
  fileSize: number;
  downloadedAt: number;
  downloadNumber: number;
  maxDownloads: number;
  downloadsRemaining: number;
}

export type DownloadResult =
  | { allowed: true; downloadsRemaining: number }
  | { allowed: false; reason: "not-found" | "expired" | "limit-reached" };

type FileMeta = Omit<UploadedFileRecord, "file">;

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { cache: "no-store", ...init });
  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  return (await res.json()) as T;
}

export async function saveUploadedFile(record: UploadedFileRecord): Promise<void> {
  const { file, ...meta } = record;
  const form = new FormData();
  form.append("file", new File([file], record.name));
  form.append("meta", JSON.stringify(meta));
  await api("/api/files", { method: "POST", body: form });
}

/** 목록에는 파일 내용이 필요 없어서 빈 Blob 을 넣는다. */
export async function listUploadedFiles(): Promise<UploadedFileRecord[]> {
  const metas = await api<FileMeta[]>("/api/files");
  return metas.map((m) => ({ ...m, file: new Blob() }));
}

/** 전자서명 검증·다운로드 화면용: 정보와 파일 내용을 함께 가져온다. */
export async function getUploadedFile(id: string): Promise<UploadedFileRecord | undefined> {
  const metaRes = await fetch(`/api/files/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (metaRes.status === 404) return undefined;
  if (!metaRes.ok) throw new Error(`요청 실패: ${metaRes.status}`);
  const meta = (await metaRes.json()) as FileMeta;
  const contentRes = await fetch(`/api/files/${encodeURIComponent(id)}/content`, { cache: "no-store" });
  if (contentRes.status === 404) return undefined;
  if (!contentRes.ok) throw new Error(`요청 실패: ${contentRes.status}`);
  return { ...meta, file: await contentRes.blob() };
}

export async function consumeDownload(id: string): Promise<DownloadResult> {
  return api<DownloadResult>(`/api/files/${encodeURIComponent(id)}/download`, { method: "POST" });
}

export async function listDownloadLogs(): Promise<DownloadLogRecord[]> {
  return api<DownloadLogRecord[]>("/api/logs");
}

export async function deleteUploadedFile(id: string): Promise<void> {
  await api(`/api/files/${encodeURIComponent(id)}`, { method: "DELETE" });
}
