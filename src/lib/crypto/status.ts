/**
 * 암호 모듈별 구현 현황.
 * 모듈을 구현했다면 해당 항목의 implemented 를 true 로 바꾸세요.
 * 화면의 안내 배너와 소개 페이지의 "개발 현황" 표가 이 값을 그대로 보여 줍니다.
 */
export interface CryptoModule {
  id: "file" | "otp" | "integrity";
  title: string;
  detail: string;
  owner: string;
  file: string;
  implemented: boolean;
}

export const CRYPTO_MODULES: CryptoModule[] = [
  {
    id: "file",
    title: "파일 시스템 구현",
    detail: "업로드한 파일을 브라우저 저장소(IndexedDB)에 보관하고, 설정한 다운로드 횟수를 다 쓰거나 보관 시간이 지나면 삭제합니다. 다운로드마다 기록을 남깁니다.",
    owner: "김명준",
    file: "src/lib/uploadStore.ts",
    implemented: true,
  },
  {
    id: "otp",
    title: "OTP 인증",
    detail: "OTP 앱의 6자리 코드(TOTP, HMAC-SHA1, 30초마다 바뀜)로 로그인합니다. 5회 틀리면 5분 잠금, 같은 코드 재사용 금지, 로그인은 10분 유지됩니다.",
    owner: "박민지",
    file: "src/lib/crypto/otp.ts",
    implemented: true,
  },
  {
    id: "integrity",
    title: "전자서명과 무결성",
    detail: "업로드할 때 파일의 SHA-256 해시와 서명 이미지를 ECDSA(P-256)로 서명하고, 다운로드 전에 해시와 서명을 다시 검증해 파일이 바뀌지 않았는지 확인합니다.",
    owner: "김용현",
    file: "src/lib/crypto/integrity.ts",
    implemented: true,
  },
];

export const ALL_CRYPTO_IMPLEMENTED = CRYPTO_MODULES.every((m) => m.implemented);
