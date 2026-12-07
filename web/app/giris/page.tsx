"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "reset";

function readableError(message: string) {
  const value = message.toLowerCase();
  if (value.includes("invalid login credentials")) return "E-posta veya şifre hatalı. Bilgilerini kontrol edip tekrar dene.";
  if (value.includes("email not confirmed")) return "E-posta adresin henüz doğrulanmamış. Aşağıdaki doğrulama bağlantısını yeniden gönder seçeneğini kullan.";
  if (value.includes("user already registered")) return "Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı dene.";
  if (value.includes("password should be at least")) return "Şifren en az 8 karakter olmalı.";
  if (value.includes("invalid email")) return "Geçerli bir e-posta adresi gir.";
  if (value.includes("rate limit") || value.includes("too many requests")) return "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.";
  if (value.includes("fetch") || value.includes("network")) return "Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.";
  return message;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<Mode>("login");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const supabase = createClient();
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/giris" });
        if (error) throw error;
        setMessage("Şifre yenileme bağlantısı e-posta adresine gönderildi. Gelen kutunu ve gereksiz klasörünü kontrol et.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/giris" } });
        if (error) throw error;
        setMessage(data.session ? "Hesabın oluşturuldu. Hesabına yönlendiriliyorsun." : "Kayıt alındı. E-posta adresine gelen doğrulama bağlantısına tıklayarak hesabını etkinleştir.");
        if (data.session) window.location.assign("/hesabim");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.assign("/hesabim");
      }
    } catch (err) {
      setIsError(true);
      setMessage(readableError(err instanceof Error ? err.message : "İşlem tamamlanamadı."));
    } finally { setBusy(false); }
  }

  async function resendConfirmation() {
    if (!email) { setIsError(true); setMessage("Önce e-posta adresini yaz."); return; }
    setBusy(true); setMessage(""); setIsError(false);
    try {
      const { error } = await createClient().auth.resend({ type: "signup", email, options: { emailRedirectTo: window.location.origin + "/giris" } });
      if (error) throw error;
      setMessage("Yeni doğrulama bağlantısı gönderildi. E-posta kutunu kontrol et.");
    } catch (err) { setIsError(true); setMessage(readableError(err instanceof Error ? err.message : "Bağlantı gönderilemedi.")); }
    finally { setBusy(false); }
  }

  const title = mode === "login" ? "Tekrar hoş geldin." : mode === "signup" ? "SHOPARA'ya katıl." : "Şifreni yenile.";
  return <main className="auth-wrap"><div className="auth-layout"><aside className="auth-aside"><Link href="/" className="auth-brand"><span className="brand-mark">S</span> SHOPARA</Link><div><span className="section-kicker">ALIŞVERİŞİN YENİ ADRESİ</span><h2>İyi seçimler,<br /><em>burada başlar.</em></h2><p>SHOPARA hesabınla mağazaları keşfet, favorilerini takip et ve kendi mağazanı oluştur.</p></div><span className="auth-aside-foot">SHOPARA · TÜRKİYE</span></aside><form className="auth-card" onSubmit={submit}><span className="section-kicker">SHOPARA HESABI</span><h1>{title}</h1><p>{mode === "login" ? "Hesabına giriş yaparak devam et." : mode === "signup" ? "Ücretsiz hesabını oluştur ve keşfetmeye başla." : "Hesabına bağlı e-posta adresini gir."}</p><div className="field"><label htmlFor="email">E-posta adresi</label><input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@mail.com" /></div>{mode !== "reset" && <div className="field"><label htmlFor="password">Şifre</label><input id="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="En az 8 karakter" /></div>}{message && <div className={"notice " + (isError ? "error" : "")} role="status">{message}</div>}<button className="btn btn-primary auth-submit" disabled={busy}>{busy ? "İşleniyor..." : mode === "login" ? "Giriş yap" : mode === "signup" ? "Hesap oluştur" : "Şifre yenileme bağlantısı gönder"}</button>{mode === "login" && <div className="auth-links"><button type="button" onClick={() => { setMode("reset"); setMessage(""); }}>Şifremi unuttum</button><button type="button" onClick={resendConfirmation} disabled={busy}>Doğrulama e-postasını yeniden gönder</button></div>}<div className="auth-switch">{mode === "login" ? "Henüz hesabın yok mu?" : "Zaten hesabın var mı?"} <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); setIsError(false); }}>{mode === "login" ? "Ücretsiz kayıt ol" : "Giriş yap"}</button></div><Link href="/" className="auth-home">Ana sayfaya dön</Link></form></div></main>;
}