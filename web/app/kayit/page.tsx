"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import AuthShell from "@/components/auth-shell";
import { IconCheckCircle, IconEye, IconEyeOff } from "@/components/icons";

export default function SignupPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = window.setTimeout(() => setResendCountdown((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setIsError(true);
      setMessage("Şifre en az 8 karakter olmalı.");
      return;
    }
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: displayName.trim() },
          emailRedirectTo: window.location.origin + "/giris",
        },
      });
      if (error) throw error;

      if (data.session && data.user) {
        // Oturum açıldıysa profil kaydı hemen oluşturulur.
        try {
          await supabase.from("profiles").upsert(
            { id: data.user.id, display_name: displayName.trim() || null },
            { onConflict: "id", ignoreDuplicates: true }
          );
        } catch {
          // Profil kaydı başarısız olsa da hesap kullanılabilir durumdadır.
        }
        router.replace("/hesabim");
        router.refresh();
        return;
      }

      setDone(true);
      setResendCountdown(60);
      setMessage("Kayıt işlemin tamamlandı. E-posta adresine gönderdiğimiz doğrulama bağlantısına tıklayarak hesabını etkinleştir.");
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy || resendCountdown > 0 || !email.trim()) return;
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
      setResendCountdown(60);
      setMessage("Yeni doğrulama bağlantısı gönderildi. Gelen kutunu ve spam / gereksiz e-posta klasörünü kontrol et.");
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      kicker="Ücretsiz hesap"
      title="SHOPARA'ya katıl"
      subtitle="Hemen keşfetmeye başla; beğendiğin ürünleri kaydet, mağaza başvurusu yap."
    >
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="signup-name">Ad soyad</label>
          <input
            id="signup-name"
            className="input"
            type="text"
            autoComplete="name"
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Adınız ve soyadınız"
          />
        </div>

        <div className="field">
          <label htmlFor="signup-email">E-posta adresi</label>
          <input
            id="signup-email"
            className="input"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
          />
        </div>

        <div className="field">
          <label htmlFor="signup-password">Şifre</label>
          <div style={{ position: "relative" }}>
            <input
              id="signup-password"
              className="input"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 8 karakter"
              style={{ paddingRight: 48 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              aria-pressed={showPassword}
              style={{ position: "absolute", right: 8, top: 8, border: 0, background: "none", color: "var(--muted)", cursor: "pointer", padding: 6 }}
            >
              {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
          <span className="hint">Şifreniz en az 8 karakter olmalıdır.</span>
        </div>

        {message && (
          <div className={`notice${isError ? " notice-error" : ""}`} role="status">
            {message}
            {done && !isError && (
              <div className="row" style={{ marginTop: 10, gap: 10 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={resend} disabled={busy || resendCountdown > 0}>
                  {resendCountdown > 0 ? "Yeniden gönder (" + resendCountdown + " sn)" : "E-postayı yeniden gönder"}
                </button>
                <Link href="/giris" className="btn btn-primary btn-sm">
                  Giriş sayfasına git
                </Link>
              </div>
            )}
          </div>
        )}

        {!done && (
          <button className="btn btn-primary btn-block btn-lg" disabled={busy} style={{ marginTop: 8 }}>
            {busy ? "Hesap oluşturuluyor..." : "Hesap oluştur"}
          </button>
        )}

        {done && (
          <div className="notice mt-2" role="note">
            <div className="row" style={{ gap: 8 }}>
              <IconCheckCircle size={18} /> E-posta doğrulaması bekleniyor.
            </div>
            <p className="small mt-1">E-posta görünmüyorsa spam veya gereksiz e-posta klasörünü kontrol et. Güvenlik için yeniden gönderme işlemleri arasında 60 saniye bekleme uygulanır.</p>
          </div>
        )}

        <div className="auth-switch">
          Zaten hesabın var mı? <Link href="/giris">Giriş yap</Link>
        </div>
        <Link href="/" className="auth-home">
          Ana sayfaya dön
        </Link>
      </form>
    </AuthShell>
  );
}
