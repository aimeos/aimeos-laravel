"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";

interface Props {
  initial: Record<string, string>;
}

const FIELDS: { key: string; label: string; hint: string; multiline?: boolean }[] = [
  {
    key: "announcement",
    label: "Duyuru şeridi",
    hint: "Üst menünün üzerinde gösterilir. Boş bırakılırsa gizlenir.",
  },
  {
    key: "campaign_title",
    label: "Kampanya başlığı",
    hint: "Ana sayfa kampanya bölümünün başlığı.",
  },
  {
    key: "campaign_text",
    label: "Kampanya açıklaması",
    hint: "Ana sayfa kampanya bölümünün metni.",
    multiline: true,
  },
];

/** Platform ayarları düzenleme formu (platform_settings tablosu, RLS: admin). */
export default function PlatformSettingsForm({ initial }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const field of FIELDS) map[field.key] = initial[field.key] ?? "";
    return map;
  });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const rows = FIELDS.map((field) => ({
          key: field.key,
          value: values[field.key]?.trim() || null,
          updated_at: new Date().toISOString(),
        }));

        const { error } = await supabase.from("platform_settings").upsert(rows, { onConflict: "key" });
        if (error) throw error;

        setMessage({ ok: true, text: "Ayarlar kaydedildi; ana sayfaya yansıdı." });
        router.refresh();
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <form className="card card-pad" onSubmit={submit}>
      <h2 className="card-title">Platform ayarları</h2>
      <p className="card-sub mb-3">Site genelinde görünen içerik metinleri.</p>

      {FIELDS.map((field) => (
        <div className="field" key={field.key}>
          <label htmlFor={`setting-${field.key}`}>{field.label}</label>
          {field.multiline ? (
            <textarea
              id={`setting-${field.key}`}
              className="textarea"
              rows={4}
              maxLength={2000}
              value={values[field.key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
            />
          ) : (
            <input
              id={`setting-${field.key}`}
              className="input"
              maxLength={300}
              value={values[field.key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
            />
          )}
          <span className="hint">{field.hint}</span>
        </div>
      ))}

      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status">
          {message.text}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Kaydediliyor..." : "Ayarları kaydet"}
        </button>
      </div>
    </form>
  );
}
