"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { IconFlag, IconX } from "./icons";

interface Props {
  targetType: "product" | "store";
  targetId: string;
}

const REASONS = [
  "Yanıltıcı ürün bilgisi",
  "Uygunsuz içerik",
  "Sahte veya lisanssız ürün",
  "Diğer",
];

/** Ürün/mağaza bildirimi — reports tablosuna gerçek kayıt ekler. */
export default function ReportButton({ targetType, targetId }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit() {
    startTransition(async () => {
      setStatus(null);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push("/giris");
          return;
        }
        const { error } = await supabase.from("reports").insert({
          reporter_id: user.id,
          target_type: targetType,
          target_id: targetId,
          reason,
          message: message.trim() || null,
        });
        if (error) throw error;
        setStatus({ ok: true, text: "Bildiriminiz alındı. İnceleme sonucu e-posta ile paylaşılır." });
        setMessage("");
      } catch (err) {
        setStatus({ ok: false, text: readableError(err) });
      }
    });
  }

  return (
    <>
      <button type="button" className="link-button" onClick={() => setOpen(true)} style={{ fontSize: 13 }}>
        <IconFlag size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
        Bu ürünü bildir
      </button>

      {open && (
        <div className="modal-backdrop" role="presentation" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="report-title">
            <div className="row-between">
              <h2 id="report-title">Bildirim gönder</h2>
              <button type="button" className="btn btn-ghost btn-sm" aria-label="Kapat" onClick={() => setOpen(false)}>
                <IconX size={17} />
              </button>
            </div>
            <p className="small muted">
              Bildiriminiz yönetim tarafından incelenir. Bilgi amaçlıdır, hukuki bir şikayet oluşturmaz.
            </p>

            <div className="field">
              <label htmlFor="report-reason">Konu</label>
              <select id="report-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="report-message">Açıklama (isteğe bağlı)</label>
              <textarea
                id="report-message"
                className="textarea"
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Eklemek istediğin detaylar..."
              />
            </div>

            {status && (
              <div className={`notice${status.ok ? "" : " notice-error"}`} role="status">
                {status.text}
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
                Vazgeç
              </button>
              <button type="button" className="btn btn-primary" onClick={submit} disabled={pending}>
                {pending ? "Gönderiliyor..." : "Gönder"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
