"use client";

import { useEffect } from "react";
import Link from "next/link";
import { IconAlert, IconArrowLeft } from "@/components/icons";

/** Beklenmeyen hata yakalayıcı — teknik ayrıntı göstermez, Türkçe yol gösterir. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Hata izleme servisi bağlanana kadar yalnızca konsola yazılır.
    console.error("SHOPARA sayfa hatası:", error);
  }, [error]);

  return (
    <main className="status-page">
      <div>
        <span className="status-code" aria-hidden="true">
          <IconAlert size={72} />
        </span>
        <h1>Bir şeyler ters gitti</h1>
        <p>
          Sayfa yüklenirken beklenmeyen bir hata oluştu. Birkaç saniye sonra tekrar deneyebilir ya
          da ana sayfaya dönebilirsin.
        </p>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Tekrar dene
          </button>
          <Link href="/" className="btn btn-outline">
            <IconArrowLeft size={16} /> Ana sayfaya dön
          </Link>
        </div>
      </div>
    </main>
  );
}
