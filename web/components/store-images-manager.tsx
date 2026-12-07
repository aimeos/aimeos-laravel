"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { publicImageUrl } from "@/lib/utils";
import type { StoreImage } from "@/lib/types";
import { IconImage, IconPlus, IconTrash, IconUpload, IconX } from "./icons";

interface Props {
  storeId: string;
  userId: string;
  initial: StoreImage[];
}

/**
 * Mağaza görselleri yönetimi.
 * store_images tablosu migration ile eklenmiştir; tablo yoksa kullanıcıya
 * anlaşılır hata gösterilir, işlem yarıda kırılmaz.
 */
export default function StoreImagesManager({ storeId, userId, initial }: Props) {
  const router = useRouter();
  const [images, setImages] = useState<StoreImage[]>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, startTransition] = useTransition();

  function pickFiles(list: FileList | null) {
    if (!list) return;
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage({ ok: false, text: "Yalnızca JPG, PNG veya WebP görselleri yüklenebilir." });
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ ok: false, text: "Görseller en fazla 5 MB olabilir." });
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length) {
      setFiles((prev) => [...prev, ...accepted].slice(0, 10));
      setMessage(null);
    }
  }

  function upload(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0) {
      setMessage({ ok: false, text: "Önce görsel seçin." });
      return;
    }
    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const paths: string[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
          const path = `${userId}/store-${storeId}/gallery-${Date.now()}-${i}.${ext}`;
          const { error } = await supabase.storage
            .from("shopara-product-images")
            .upload(path, file, { upsert: false });
          if (error) throw error;
          paths.push(path);
        }

        const rows = paths.map((path, index) => ({
          store_id: storeId,
          storage_path: path,
          position: images.length + index,
        }));

        const { data, error } = await supabase.from("store_images").insert(rows).select("*");
        if (error) throw error;

        setImages((prev) => [...prev, ...(data as StoreImage[])]);
        setFiles([]);
        setMessage({ ok: true, text: "Görseller yüklendi." });
        router.refresh();
      } catch (e) {
        const text = readableError(e);
        setMessage({
          ok: false,
          text: text.includes("beklenmeyen")
            ? "Mağaza görselleri için veritabanı yapısı hazır değil. Yönetim birimine bildirin."
            : text,
        });
      }
    });
  }

  function removeImage(image: StoreImage) {
    if (!window.confirm("Bu görseli silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const { error } = await supabase.from("store_images").delete().eq("id", image.id);
        if (error) throw error;
        await supabase.storage.from("shopara-product-images").remove([image.storage_path]);
        setImages((prev) => prev.filter((img) => img.id !== image.id));
        router.refresh();
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="card card-pad">
        <div className="row-between mb-2">
          <div>
            <h2 className="card-title">Mağaza görselleri</h2>
            <p className="card-sub">Mağaza vitrininde gösterilecek görselleri yönet.</p>
          </div>
          <span className="badge badge-off">{images.length} görsel</span>
        </div>

        {images.length === 0 ? (
          <div className="empty-state" style={{ padding: 32 }}>
            <span className="empty-icon" aria-hidden="true">
              <IconImage size={24} />
            </span>
            <h3>Henüz görsel yok</h3>
            <p>Mağaza vitrinini zenginleştirmek için görsel yükleyebilirsin.</p>
          </div>
        ) : (
          <div className="managed-grid" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {images
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((image) => {
                const src = publicImageUrl(image.storage_path);
                return (
                  <span key={image.id} className="managed-item">
                    {src && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="Mağaza görseli" />
                    )}
                    <span className="managed-actions">
                      <button type="button" onClick={() => removeImage(image)} disabled={busy}>
                        <IconTrash size={12} style={{ verticalAlign: "-2px" }} /> Sil
                      </button>
                    </span>
                  </span>
                );
              })}
          </div>
        )}
      </div>

      <form className="card card-pad" onSubmit={upload}>
        <h2 className="card-title">Yeni görsel yükle</h2>
        <p className="card-sub mb-2">JPG, PNG veya WebP · en fazla 5 MB · en fazla 10 görsel.</p>

        <label className="upload-zone" htmlFor="store-images">
          <IconUpload size={26} />
          <strong>Görselleri seçin</strong>
          <span>Birden fazla seçim yapabilirsin</span>
          <input
            id="store-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => pickFiles(e.target.files)}
          />
        </label>

        {files.length > 0 && (
          <div className="upload-preview">
            {files.map((file, index) => (
              <span key={`${file.name}-${index}`} className="preview-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={URL.createObjectURL(file)} alt={`${file.name} önizleme`} />
                <button
                  type="button"
                  className="preview-remove"
                  aria-label="Görseli kaldır"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                >
                  <IconX size={13} />
                </button>
              </span>
            ))}
          </div>
        )}

        {message && (
          <div className={`notice${message.ok ? "" : " notice-error"}`} role="status" style={{ marginTop: 14 }}>
            {message.text}
          </div>
        )}

        <div className="form-actions">
          <button className="btn btn-primary" disabled={busy}>
            <IconPlus size={16} />
            {busy ? "Yükleniyor..." : "Görselleri yükle"}
          </button>
        </div>
      </form>
    </div>
  );
}
