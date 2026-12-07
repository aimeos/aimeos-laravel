"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { slugify } from "@/lib/utils";
import { IconPencil, IconPlus, IconTrash, IconX } from "./icons";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  product_count: number;
}

/** Kategori yönetimi: oluştur, yeniden adlandır, sil (RLS: admin). */
export default function CategoryManager({ initial }: { initial: CategoryRow[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initial);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function create(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setMessage({ ok: false, text: "Kategori adı en az 2 karakter olmalı." });
      return;
    }
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient()
          .from("categories")
          .insert({ name: trimmed, slug: slugify(trimmed) });
        if (error) {
          if (error.code === "23505") throw new Error("Bu isimde bir kategori zaten var.");
          throw error;
        }
        setName("");
        setMessage({ ok: true, text: "Kategori eklendi." });
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  function saveRename(id: string) {
    const trimmed = editingName.trim();
    if (trimmed.length < 2) {
      setMessage({ ok: false, text: "Kategori adı en az 2 karakter olmalı." });
      return;
    }
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient().from("categories").update({ name: trimmed }).eq("id", id);
        if (error) throw error;
        setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c)));
        setEditingId(null);
        setMessage({ ok: true, text: "Kategori güncellendi." });
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  function remove(category: CategoryRow) {
    if (category.product_count > 0) {
      setMessage({
        ok: false,
        text: `"${category.name}" kategorisinde ${category.product_count} ürün var; önce ürünlerin kategorisini değiştirin.`,
      });
      return;
    }
    if (!window.confirm(`"${category.name}" kategorisini silmek istediğinize emin misiniz?`)) return;
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient().from("categories").delete().eq("id", category.id);
        if (error) throw error;
        setCategories((prev) => prev.filter((c) => c.id !== category.id));
        setMessage({ ok: true, text: "Kategori silindi." });
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <form className="card card-pad" onSubmit={create}>
        <h2 className="card-title">Yeni kategori</h2>
        <p className="card-sub mb-2">Bağlantı (slug) ad otomatik oluşturulur.</p>
        <div className="row" style={{ gap: 10, alignItems: "flex-end" }}>
          <div className="field grow" style={{ marginBottom: 0 }}>
            <label htmlFor="cat-name">Kategori adı</label>
            <input
              id="cat-name"
              className="input"
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn. Ofis Malzemeleri"
            />
          </div>
          <button className="btn btn-primary" disabled={pending}>
            <IconPlus size={16} /> Ekle
          </button>
        </div>
        {message && (
          <div className={`notice${message.ok ? "" : " notice-error"}`} role="status" style={{ marginTop: 12 }}>
            {message.text}
          </div>
        )}
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Bağlantı</th>
              <th>Ürün sayısı</th>
              <th style={{ textAlign: "right" }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  {editingId === category.id ? (
                    <span className="row" style={{ gap: 8 }}>
                      <input
                        className="input"
                        style={{ maxWidth: 220 }}
                        value={editingName}
                        maxLength={60}
                        aria-label="Kategori adı"
                        onChange={(e) => setEditingName(e.target.value)}
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => saveRename(category.id)} disabled={pending}>
                        Kaydet
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)} aria-label="Vazgeç">
                        <IconX size={15} />
                      </button>
                    </span>
                  ) : (
                    <span className="cell-title">{category.name}</span>
                  )}
                </td>
                <td className="tiny muted">/{category.slug}</td>
                <td>{category.product_count}</td>
                <td>
                  <span className="cell-actions">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setEditingId(category.id);
                        setEditingName(category.name);
                        setMessage(null);
                      }}
                    >
                      <IconPencil size={15} /> Yeniden adlandır
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ color: "var(--danger)" }}
                      onClick={() => remove(category)}
                      disabled={pending}
                    >
                      <IconTrash size={15} /> Sil
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
