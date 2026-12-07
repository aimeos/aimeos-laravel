"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import AuthShell from "@/components/auth-shell";
import { IconCheckCircle } from "@/components/icons";

export default function SignupPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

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
      setMessage(
        "Kayıt alındı. E-posta adresinize gönderilen doğrulama bağlantısına tıklayarak hesabınızı etkinleştirin."
      );
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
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
      setMessage("Doğrulama bağlantısı yeniden gönderildi. Gelen kutunuzu kontrol edin.");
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
          <input
            id="signup-password"
            className="input"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="En az 8 karakter"
          />
          <span className="hint">Şifreniz en az 8 karakter olmalıdır.</span>
        </div>

        {message && (
          <div className={`notice${isError ? " notice-error" : ""}`} role="status">
            {message}
            {done && !isError && (
              <div className="row" style={{ marginTop: 10, gap: 10 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={resend} disabled={busy}>
                  Yeniden gönder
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
          <div className="row mt-2" style={{ color: "var(--green-700)", fontSize: 13.5 }}>
            <IconCheckCircle size={18} /> Hesabınız doğrulama bekliyor.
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
