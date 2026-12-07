"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";

/** Şifre yenileme formu (Supabase Auth updateUser). */
export default function PasswordChangeForm() {
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setMessage({ ok: false, text: "Yeni şifre en az 8 karakter olmalı." });
      return;
    }
    if (newPassword !== confirm) {
      setMessage({ ok: false, text: "Şifreler birbiriyle eşleşmiyor." });
      return;
    }
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient().auth.updateUser({ password: newPassword });
        if (error) throw error;
        setNewPassword("");
        setConfirm("");
        setMessage({ ok: true, text: "Şifren başarıyla güncellendi." });
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <form className="card card-pad" onSubmit={submit}>
      <h2 className="card-title">Şifre değiştir</h2>
      <p className="card-sub">Hesap güvenliğin için düzenli olarak şifreni yenile.</p>

      <div className="form-grid mt-3">
        <div className="field">
          <label htmlFor="pw-new">Yeni şifre</label>
          <input
            id="pw-new"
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
          <label htmlFor="pw-confirm">Yeni şifre (tekrar)</label>
          <input
            id="pw-confirm"
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Tekrar yazın"
          />
        </div>
      </div>

      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status">
          {message.text}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Güncelleniyor..." : "Şifreyi güncelle"}
        </button>
      </div>
    </form>
  );
}
