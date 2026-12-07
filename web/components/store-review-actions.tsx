"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { IconCheck, IconX } from "./icons";

interface Props {
  storeId: string;
  currentStatus: string;
}

/** Mağaza başvurusu onaylama / reddetme işlemleri (RLS: yalnızca admin). */
export default function StoreReviewActions({ storeId, currentStatus }: Props) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function review(status: "active" | "suspended") {
    const label = status === "active" ? "onaylanacak" : "reddedilecek";
    if (!window.confirm(`Bu mağaza başvurusu ${label}. Onaylıyor musunuz?`)) return;
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient()
          .from("stores")
          .update({
            status,
            review_note: note.trim() || null,
            reviewed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", storeId);
        if (error) throw error;
        setMessage({
          ok: true,
          text: status === "active"
            ? "Başvuru onaylandı; mağaza yayına alınabilir."
            : "Başvuru reddedildi; mağaza satış yapamaz.",
        });
        router.refresh();
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <div style={{ minWidth: 320 }}>
      <input
        className="input"
        style={{ marginBottom: 8 }}
        value={note}
        maxLength={300}
        placeholder="Yönetim notu (isteğe bağlı)"
        aria-label="Yönetim notu"
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="row" style={{ gap: 8 }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => review("active")}
          disabled={pending || currentStatus === "active"}
        >
          <IconCheck size={15} /> Onayla
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => review("suspended")}
          disabled={pending || currentStatus === "suspended"}
        >
          <IconX size={15} /> Reddet
        </button>
        {currentStatus === "active" && (
          <span className="badge badge-ok">Onaylı</span>
        )}
        {currentStatus === "pending" && <span className="badge badge-pending">Bekliyor</span>}
        {currentStatus === "suspended" && <span className="badge badge-off">Reddedildi</span>}
      </div>
      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status" style={{ marginTop: 8 }}>
          {message.text}
        </div>
      )}
    </div>
  );
}
