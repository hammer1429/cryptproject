/**
 * 서버가 켜질 때 한 번 실행된다 (Next.js instrumentation).
 * npm run dev 직후 바로 MongoDB에 접속해서, 터미널에 연결 결과를 보여 준다.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { connectDB } = await import("./lib/server/db");
  try {
    await connectDB();
  } catch {
    // 실패 메시지는 connectDB 안에서 이미 출력했다. 서버는 계속 켜 둔다.
  }
}
