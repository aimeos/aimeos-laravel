"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import AuthShell from "@/components/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + "/sifre-yenile",
      });
      if (error) throw error;
      setSent(true);
      setMessage(
        "Şifre yenileme bağlantısı e-posta adresine gönderildi. Gelen kutunuzu ve gereksiz klasörünü kontrol edin."
      );
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      kicker="Hesap kurtarma"
      title="Şifreni yenile"
      subtitle="Hesabına bağlı e-posta adresini gir; sana yenileme bağlantısı gönderelim."
    >
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="forgot-email">E-posta adresi</label>
          <input
            id="forgot-email"
            className="input"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@eposta.com"
          />
        </div>

        {message && (
          <div className={`notice${isError ? " notice-error" : ""}`} role="status">
            {message}
          </div>
        )}

        {!sent && (
          <button className="btn btn-primary btn-block btn-lg" disabled={busy} style={{ marginTop: 8 }}>
            {busy ? "Gönderiliyor..." : "Yenileme bağlantısı gönder"}
          </button>
        )}

        <div className="auth-switch">
          Hatırladın mı? <Link href="/giris">Giriş yap</Link>
        </div>
        <Link href="/" className="auth-home">
          Ana sayfaya dön
        </Link>
      </form>
    </AuthShell>
  );
}
