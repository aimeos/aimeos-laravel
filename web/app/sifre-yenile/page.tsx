"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, tryCreateClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import AuthShell from "@/components/auth-shell";
import { IconCheckCircle } from "@/components/icons";

type Phase = "checking" | "ready" | "done" | "failed";

/**
 * Şifre yenileme sayfası.
 * Supabase e-posta bağlantıları iki biçimde gelir: ?code= (PKCE) veya
 * #access_token=...&type=recovery. İkisi de desteklenir.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const supabase = tryCreateClient();
      if (!supabase) {
        if (!cancelled) {
          setPhase("failed");
          setMessage("Sunucu yapılandırması eksik. Lütfen daha sonra tekrar deneyin.");
        }
        return;
      }

      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          // Adres çubuğundaki kod temizlenir.
          window.history.replaceState({}, "", window.location.pathname);
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) {
          if (!cancelled) setPhase("ready");
          return;
        }

        if (!cancelled) {
          setPhase("failed");
          setMessage(
            "Bağlantı geçersiz veya süresi dolmuş. Şifremi unuttum adımını yeniden başlatın."
          );
        }
      } catch (err) {
        if (!cancelled) {
          setPhase("failed");
          setMessage(readableError(err));
        }
      }
    })();

    const supabase = tryCreateClient();
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setPhase((current) => (current === "done" ? current : "ready"));
      }
    });

    return () => {
      cancelled = true;
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setMessage("Şifre en az 8 karakter olmalı.");
      return;
    }
    if (password !== confirm) {
      setMessage("Şifreler birbiriyle eşleşmiyor.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPhase("done");
      setMessage("Şifren güncellendi. Yeni şifrenle giriş yapabilirsin.");
    } catch (err) {
      setMessage(readableError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      kicker="Güvenli yenileme"
      title="Yeni şifre belirle"
      subtitle="Hesabını korumak için güçlü ve sana özel bir şifre oluştur."
    >
      {phase === "checking" && (
        <p className="small muted mt-2" role="status">
          Bağlantı doğrulanıyor...
        </p>
      )}

      {phase === "failed" && (
        <>
          <div className="notice notice-error" role="alert">
            {message}
          </div>
          <div className="auth-switch">
            <Link href="/sifremi-unuttum">Yeni bağlantı iste</Link>
          </div>
          <Link href="/" className="auth-home">
            Ana sayfaya dön
          </Link>
        </>
      )}

      {phase === "ready" && (
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="reset-password">Yeni şifre</label>
            <input
              id="reset-password"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 8 karakter"
            />
          </div>
          <div className="field">
            <label htmlFor="reset-confirm">Yeni şifre (tekrar)</label>
            <input
              id="reset-confirm"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Şifrenizi tekrar yazın"
            />
          </div>

          {message && (
            <div className="notice notice-error" role="alert">
              {message}
            </div>
          )}

          <button className="btn btn-primary btn-block btn-lg" disabled={busy} style={{ marginTop: 8 }}>
            {busy ? "Kaydediliyor..." : "Şifreyi güncelle"}
          </button>

          <Link href="/" className="auth-home">
            Ana sayfaya dön
          </Link>
        </form>
      )}

      {phase === "done" && (
        <>
          <div className="notice" role="status">
            <span className="row" style={{ gap: 8 }}>
              <IconCheckCircle size={18} /> {message}
            </span>
          </div>
          <button
            className="btn btn-primary btn-block btn-lg"
            style={{ marginTop: 12 }}
            onClick={() => router.replace("/hesabim")}
          >
            Hesabıma git
          </button>
          <Link href="/" className="auth-home">
            Ana sayfaya dön
          </Link>
        </>
      )}
    </AuthShell>
  );
}
