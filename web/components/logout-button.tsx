"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { IconLogout } from "./icons";

/** Oturumu kapatır ve ana sayfaya yönlendirir. */
export default function LogoutButton({ variant = "outline" }: { variant?: "outline" | "ghost" | "side" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function logout() {
    startTransition(async () => {
      setError("");
      try {
        await createClient().auth.signOut();
        router.replace("/");
        router.refresh();
      } catch (err) {
        setError(readableError(err));
      }
    });
  }

  const className =
    variant === "side"
      ? "btn btn-outline btn-sm btn-block"
      : variant === "ghost"
        ? "btn btn-ghost btn-sm"
        : "btn btn-outline btn-sm";

  return (
    <>
      <button type="button" className={className} onClick={logout} disabled={pending}>
        <IconLogout size={16} />
        {pending ? "Çıkış yapılıyor..." : "Çıkış yap"}
      </button>
      {error && (
        <p className="tiny" style={{ color: "var(--danger)", marginTop: 8 }} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
