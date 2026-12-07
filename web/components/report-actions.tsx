"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import type { Report } from "@/lib/types";

/** Şikâyet/rapor durum güncelleme (RLS: admin). */
export default function ReportActions({ report }: { report: Report }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function setStatus(status: Report["status"]) {
    startTransition(async () => {
      setMessage("");
      try {
        const { error } = await createClient().from("reports").update({ status }).eq("id", report.id);
        if (error) throw error;
        router.refresh();
      } catch (e) {
        setMessage(readableError(e));
      }
    });
  }

  const nextOptions: { status: Report["status"]; label: string }[] = [];
  if (report.status === "open") {
    nextOptions.push({ status: "reviewing", label: "İncelemeye al" });
    nextOptions.push({ status: "resolved", label: "Çözüldü" });
    nextOptions.push({ status: "rejected", label: "Reddedildi" });
  } else if (report.status === "reviewing") {
    nextOptions.push({ status: "resolved", label: "Çözüldü" });
    nextOptions.push({ status: "rejected", label: "Reddedildi" });
  } else {
    nextOptions.push({ status: "open", label: "Yeniden aç" });
  }

  return (
    <div>
      <div className="row" style={{ gap: 6 }}>
        {nextOptions.map((option) => (
          <button
            key={option.status}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setStatus(option.status)}
            disabled={pending}
          >
            {option.label}
          </button>
        ))}
      </div>
      {message && (
        <div className="tiny" style={{ color: "var(--danger)", marginTop: 6 }} role="alert">
          {message}
        </div>
      )}
    </div>
  );
}
