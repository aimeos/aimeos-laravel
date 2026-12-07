"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { IconPencil, IconTrash, IconEye, IconEyeOff } from "./icons";

interface Props {
  productId: string;
  status: string;
}

/** Ürün satırı işlemleri: yayınla/arşivle, düzenle, sil. */
export default function ProductRowActions({ productId, status }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggleStatus() {
    const next = status === "active" ? "draft" : "active";
    startTransition(async () => {
      setError("");
      try {
        const { error: err } = await createClient()
          .from("products")
          .update({ status: next, updated_at: new Date().toISOString() })
          .eq("id", productId);
        if (err) throw err;
        router.refresh();
      } catch (e) {
        setError(readableError(e));
      }
    });
  }

  function remove() {
    if (!window.confirm("Bu ürünü silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) return;
    startTransition(async () => {
      setError("");
      try {
        const { error: err } = await createClient().from("products").delete().eq("id", productId);
        if (err) throw err;
        router.refresh();
      } catch (e) {
        setError(readableError(e));
      }
    });
  }

  return (
    <>
      <div className="cell-actions">
        <Link href={`/panel/urun/${productId}`} className="btn btn-ghost btn-sm" aria-label="Düzenle">
          <IconPencil size={15} /> Düzenle
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={toggleStatus}
          disabled={pending}
          aria-label={status === "active" ? "Yayından kaldır" : "Yayına al"}
        >
          {status === "active" ? <IconEyeOff size={15} /> : <IconEye size={15} />}
          {status === "active" ? "Arşivle" : "Yayınla"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ color: "var(--danger)" }}
          onClick={remove}
          disabled={pending}
          aria-label="Sil"
        >
          <IconTrash size={15} />
        </button>
      </div>
      {error && (
        <div className="tiny" style={{ color: "var(--danger)", marginTop: 6 }} role="alert">
          {error}
        </div>
      )}
    </>
  );
}
