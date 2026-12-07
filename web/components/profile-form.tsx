"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { formatDate } from "@/lib/utils";

interface Props {
  userId: string;
  initialName: string;
  email: string;
  memberSince: string | null;
}

/** Profil düzenleme: görünen ad + şifre yenileme (Supabase Auth). */
export default function ProfileForm({ userId, initialName, email, memberSince }: Props) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialName);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [profileBusy, startProfile] = useTransition();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [passwordBusy, startPassword] = useTransition();

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const name = displayName.trim();
    if (name.length < 2) {
      setProfileMsg({ ok: false, text: "Ad soyad en az 2 karakter olmalı." });
      return;
    }
    startProfile(async () => {
      setProfileMsg(null);
      try {
        const supabase = createClient();
        const { error } = await supabase
          .from("profiles")
          .upsert({ id: userId, display_name: name, updated_at: new Date().toISOString() }, { onConflict: "id" });
        if (error) throw error;
        setProfileMsg({ ok: true, text: "Profil bilgilerin güncellendi." });
        router.refresh();
      } catch (err) {
        setProfileMsg({ ok: false, text: readableError(err) });
      }
    });
  }

  function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordMsg({ ok: false, text: "Yeni şifre en az 8 karakter olmalı." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ ok: false, text: "Şifreler birbiriyle eşleşmiyor." });
      return;
    }
    startPassword(async () => {
      setPasswordMsg(null);
      try {
        const { error } = await createClient().auth.updateUser({ password: newPassword });
        if (error) throw error;
        setPasswordMsg({ ok: true, text: "Şifren güncellendi." });
        setNewPassword("");
        setConfirmPassword("");
      } catch (err) {
        setPasswordMsg({ ok: false, text: readableError(err) });
      }
    });
  }

  return (
    <div className="stack" style={{ gap: 20 }}>
      <form className="card card-pad" onSubmit={saveProfile}>
        <h2 className="card-title">Profil bilgileri</h2>
        <p className="card-sub">Hesabında görünen bilgiler.</p>

        <div className="form-grid mt-3">
          <div className="field">
            <label htmlFor="profile-name">Ad soyad</label>
            <input
              id="profile-name"
              className="input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              autoComplete="name"
              placeholder="Adınız ve soyadınız"
            />
          </div>
          <div className="field">
            <label htmlFor="profile-email">E-posta adresi</label>
            <input id="profile-email" className="input" value={email} disabled readOnly />
            <span className="hint">E-posta adresi değiştirilemez.</span>
          </div>
          <div className="field span-2">
            <label>Üyelik tarihi</label>
            <input className="input" value={memberSince ? formatDate(memberSince) : "—"} disabled readOnly />
          </div>
        </div>

        {profileMsg && (
          <div className={`notice${profileMsg.ok ? "" : " notice-error"}`} role="status">
            {profileMsg.text}
          </div>
        )}

        <div className="form-actions">
          <button className="btn btn-primary" disabled={profileBusy}>
            {profileBusy ? "Kaydediliyor..." : "Değişiklikleri kaydet"}
          </button>
        </div>
      </form>

      <form className="card card-pad" onSubmit={savePassword}>
        <h2 className="card-title">Şifre değiştir</h2>
        <p className="card-sub">Güvenliğin için düzenli olarak şifreni yenilemeni öneririz.</p>

        <div className="form-grid mt-3">
          <div className="field">
            <label htmlFor="new-password">Yeni şifre</label>
            <input
              id="new-password"
              className="input"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="En az 8 karakter"
            />
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Yeni şifre (tekrar)</label>
            <input
              id="confirm-password"
              className="input"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Tekrar yazın"
            />
          </div>
        </div>

        {passwordMsg && (
          <div className={`notice${passwordMsg.ok ? "" : " notice-error"}`} role="status">
            {passwordMsg.text}
          </div>
        )}

        <div className="form-actions">
          <button className="btn btn-outline" disabled={passwordBusy}>
            {passwordBusy ? "Güncelleniyor..." : "Şifreyi güncelle"}
          </button>
        </div>
      </form>
    </div>
  );
}
