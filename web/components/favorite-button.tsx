"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { IconHeart } from "./icons";

interface Props {
  productId: string;
  initialFavorite: boolean;
}

/** Favorilere ekle / çıkar — Supabase favorites tablosu, RLS ile kullanıcıya bağlı. */
export default function FavoriteButton({ productId, initialFavorite }: Props) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggle() {
    startTransition(async () => {
      setError("");
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push(`/giris?next=${encodeURIComponent("/hesabim/favoriler")}`);
          return;
        }
        if (favorite) {
          const { error: delError } = await supabase
            .from("favorites")
            .delete()
            .eq("user_id", user.id)
            .eq("product_id", productId);
          if (delError) throw delError;
          setFavorite(false);
        } else {
          const { error: insError } = await supabase
            .from("favorites")
            .insert({ user_id: user.id, product_id: productId });
          if (insError && insError.code !== "23505") throw insError;
          setFavorite(true);
        }
      } catch (err) {
        setError(readableError(err));
        // Hata durumunda görsel durumu geri al.
        setFavorite(initialFavorite);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        className={`product-fav${favorite ? " on" : ""}`}
        onClick={toggle}
        disabled={pending}
        aria-pressed={favorite}
        aria-label={favorite ? "Favorilerden çıkar" : "Favorilere ekle"}
        title={favorite ? "Favorilerden çıkar" : "Favorilere ekle"}
      >
        <IconHeart size={18} filled={favorite} />
      </button>
      {error && (
        <span role="alert" style={{ position: "absolute", bottom: 8, left: 8, right: 8, fontSize: 11, background: "rgba(192,57,43,.95)", color: "#fff", padding: "5px 8px", borderRadius: 6, zIndex: 4 }}>
          {error}
        </span>
      )}
    </>
  );
}
