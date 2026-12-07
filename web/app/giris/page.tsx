"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import AuthShell from "@/components/auth-shell";
import { IconEye, IconEyeOff, IconLock, IconMail } from "@/components/icons";

/** Güvenli geri dönüş: yalnızca site içi yollar kabul edilir. */
function safeNext(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/hesabim";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      router.replace(next);
      router.refresh();
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
      setBusy(false);
    }
  }

  async function resendConfirmation() {
    if (!email.trim()) {
      setIsError(true);
      setMessage("Doğrulama göndermek için önce e-posta adresinizi yazın.");
      return;
    }
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const { error } = await createClient().auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin + "/giris" },
      });
      if (error) throw error;
      setMessage("Yeni doğrulama bağlantısı gönderildi. Gelen kutunuzu kontrol edin.");
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="login-email">E-posta adresi</label>
        <div style={{ position: "relative" }}>
          <input
            id="login-email"
            className="input"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
            style={{ paddingLeft: 42 }}
          />
          <IconMail
            size={17}
            style={{ position: "absolute", left: 14, top: 14, color: "var(--muted-2)", pointerEvents: "none" }}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="login-password">Şifre</label>
        <div style={{ position: "relative" }}>
          <input
            id="login-password"
            className="input"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifreniz"
            style={{ paddingLeft: 42, paddingRight: 46 }}
          />
          <IconLock
            size={17}
            style={{ position: "absolute", left: 14, top: 14, color: "var(--muted-2)", pointerEvents: "none" }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
            style={{
              position: "absolute",
              right: 8,
              top: 8,
              border: 0,
              background: "none",
              color: "var(--muted)",
              cursor: "pointer",
              padding: 6,
            }}
          >
            {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
          </button>
        </div>
      </div>

      {message && (
        <div className={`notice${isError ? " notice-error" : ""}`} role="status">
          {message}
        </div>
      )}

      <button className="btn btn-primary btn-block btn-lg" disabled={busy} style={{ marginTop: 8 }}>
        {busy ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>

      <div className="auth-links" style={{ marginTop: 16 }}>
        <Link href="/sifremi-unuttum" className="link-button">
          Şifremi unuttum
        </Link>
        <button type="button" className="link-button" onClick={resendConfirmation} disabled={busy}>
          Doğrulama e-postasını yeniden gönder
        </button>
      </div>

      <div className="auth-switch">
        Hesabın yok mu? <Link href="/kayit">Ücretsiz kayıt ol</Link>
      </div>
      <Link href="/" className="auth-home">
        Ana sayfaya dön
      </Link>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      kicker="Tekrar hoş geldin"
      title="Hesabına giriş yap"
      subtitle="Alışverişine kaldığın yerden devam et veya satıcı paneline eriş."
    >
      <Suspense fallback={<p className="small muted mt-2">Yükleniyor...</p>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
