import Link from "next/link";
import { IconBadgeCheck, IconLock, IconStore } from "./icons";

interface Props {
  kicker: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Kimlik doğrulama sayfalarının ortak düzeni: tanıtım yanı + form kartı. */
export default function AuthShell({ kicker, title, subtitle, children }: Props) {
  return (
    <main className="auth-wrap">
      <div className="auth-layout">
        <aside className="auth-aside">
          <Link href="/" className="brand" style={{ color: "#fff" }}>
            <span className="brand-mark" style={{ background: "#fff", color: "var(--green-800)" }} aria-hidden="true">
              S
            </span>
            <span className="brand-text">
              SHOPARA
              <small style={{ color: "#7fd6ac" }}>Pazaryeri</small>
            </span>
          </Link>

          <div>
            <span className="kicker" style={{ color: "#7fd6ac" }}>
              {kicker}
            </span>
            <h2>{title}</h2>
            <p>{subtitle}</p>
            <div className="auth-aside-list">
              <div>
                <IconBadgeCheck size={17} /> Onaylı mağazalarla alışveriş
              </div>
              <div>
                <IconLock size={17} /> E-posta doğrulamalı güvenli giriş
              </div>
              <div>
                <IconStore size={17} /> Ücretsiz mağaza başvurusu
              </div>
            </div>
          </div>

          <span className="auth-aside-foot">SHOPARA · Türkiye</span>
        </aside>

        <div className="auth-card">
          <span className="kicker">SHOPARA hesabı</span>
          <h1 style={{ marginTop: 10 }}>{title}</h1>
          <p className="card-sub">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
