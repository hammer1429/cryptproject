"use client";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header variant="dark" />

      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <h1>
                OTP 인증 시스템이 결합된
                <br />
                일회용 파일 공유 서비스
              </h1>
              <p className="lead">
                OTP 앱의 6자리 코드로 로그인해야 파일에 접근할 수 있습니다. 올리는 파일에는 전자서명이 붙어,
                받기 전에 파일이 바뀌지 않았는지 검증하고, 지정한 횟수만큼 다운로드하면 파일이 지워집니다.
              </p>
              <div className="hero-actions">
                <Link href="/send/new" className="btn btn-bright">
                  파일 올리기
                </Link>
                <Link href="/#flow" className="btn btn-ghost">
                  동작 방식 보기
                </Link>
              </div>
            </div>

            <div>
              <div className="ticket" aria-hidden="true">
                <div className="ticket-file">
                  <span className="ticket-name">
                    계약서_최종.pdf
                    <i className="ticket-strike" />
                  </span>
                  <span className="ticket-size">2.4MB</span>
                </div>
                <div className="ticket-track">
                  <span className="ticket-fill" />
                  <span className="ticket-dot" />
                </div>
                <ol className="ticket-stages">
                  <li className="s1">OTP 인증</li>
                  <li className="s2">서명 검증</li>
                  <li className="s3">삭제</li>
                </ol>
              </div>
              <p className="sr-only">
                OTP로 인증하고, 전자서명을 검증해 지정한 횟수만큼 내려받은 뒤 파일이 삭제되는 과정을 보여 주는 장면입니다.
              </p>
            </div>
          </div>
        </section>

        <section className="section" id="flow">
          <div className="wrap">
            <h2>이렇게 동작합니다</h2>
            <p className="section-sub">
              모든 과정은 브라우저 안에서 처리되고, 파일은 브라우저 저장소(IndexedDB)에 보관됩니다.
            </p>
            <ol className="flow">
              <li>
                <span className="flow-n">1단계</span>
                <h3>OTP로 로그인합니다</h3>
                <p>
                  처음 한 번 QR 코드를 OTP 앱에 등록하고, 앱에 뜨는 6자리 코드(TOTP, 30초마다 바뀜)로 로그인합니다.
                  5회 틀리면 5분 잠기고, 한 번 쓴 코드는 다시 쓸 수 없으며, 로그인은 10분 동안 유지됩니다.
                </p>
              </li>
              <li>
                <span className="flow-n">2단계</span>
                <h3>서명해서 올립니다</h3>
                <p>
                  파일을 고르고 서명란에 서명하면, 파일의 SHA-256 해시와 서명 이미지를 ECDSA(P-256)로 전자서명해
                  함께 저장합니다. 보관 시간과 최대 다운로드 횟수도 이때 정합니다.
                </p>
              </li>
              <li className="burn">
                <span className="flow-n">3단계</span>
                <h3>검증해야 받고, 횟수를 채우면 사라집니다</h3>
                <p>
                  해시를 다시 계산하고 전자서명을 검증해 둘 다 맞아야 다운로드할 수 있습니다. 설정한 횟수를 다
                  쓰거나 보관 시간이 지나면 파일이 삭제되고, 다운로드 기록은 관리자 페이지에 남습니다.
                </p>
              </li>
            </ol>
          </div>
        </section>

        <section className="section section-white" id="features">
          <div className="wrap">
            <h2>세 가지 기능</h2>
            <p className="section-sub">각 기능은 하나의 위협을 막기 위해 들어갑니다.</p>
            <div className="features">
              <div className="feature">
                <h3>클라이언트 측 암호화</h3>
                <div>
                  <p>
                    AES-256-GCM으로 브라우저 안에서 암호화합니다. 서버에는 암호문만 있으므로 서버 관리자도 파일 내용을
                    볼 수 없습니다.
                  </p>
                  <p>복호화 키는 링크의 # 뒤(Fragment)에 들어가서 서버 로그에도 남지 않습니다.</p>
                </div>
              </div>
              <div className="feature">
                <h3>OTP 기반 동적 인증</h3>
                <div>
                  <p>
                    링크만 알아서는 열 수 없습니다. 받을 때마다 새 6자리 코드가 발급되고, 3분 안에 입력한 경우에만
                    암호문을 내려줍니다.
                  </p>
                  <p>코드를 5번 틀리면 파일을 삭제해서 무차별 대입을 막습니다.</p>
                </div>
              </div>
              <div className="feature">
                <h3>다운로드 횟수 제한과 자동 파기</h3>
                <div>
                  <p>
                    업로드된 암호문은 내려받기 전까지 대기합니다. 인증된 다운로드가 설정한 횟수에 도달하면
                    메모리와 디스크에서 지웁니다.
                  </p>
                  <p>받는 사람이 열지 않아도 정한 만료 시간(10분, 1시간, 24시간)이 지나면 삭제됩니다.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="effects">
          <div className="wrap">
            <h2>기대 효과</h2>
            <p className="section-sub">서버를 믿지 않아도 되는 구조를 목표로 합니다.</p>
            <ul className="effects">
              <li>
                <h3>서버를 신뢰하지 않는 파일 전달</h3>
                <p>서버 관리자나 해커가 저장소를 열어도 파일 내용을 볼 수 없습니다.</p>
              </li>
              <li>
                <h3>링크가 유출돼도 열리지 않음</h3>
                <p>별도 경로로 전달된 OTP가 없으면 열 수 없고, 설정한 다운로드 횟수를 채우면 파일이 삭제됩니다.</p>
              </li>
              <li>
                <h3>설치 없이 브라우저에서</h3>
                <p>회원가입이나 프로그램 설치 없이 링크를 열어 바로 받을 수 있습니다.</p>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
