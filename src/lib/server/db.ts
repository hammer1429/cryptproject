import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = (g._mongoose ??= { conn: null, promise: null });

/** MongoDB 연결 (개발 중 새로고침해도 연결이 늘어나지 않게 재사용) */
export async function connectDB() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI 환경 변수가 없습니다.");
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  try {
    cache.conn = await cache.promise;
    console.log(`[DB] MongoDB 연결 성공 (DB 이름: ${cache.conn.connection.name})`);
  } catch (err) {
    cache.promise = null;
    console.error("[DB] MongoDB 연결 실패:", (err as Error).message);
    throw err;
  }
  return cache.conn;
}
