"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { formatPrice, publicImageUrl, slugify } from "@/lib/utils";
import type { Category, Product } from "@/lib/types";
import { IconImage, IconPlus, IconTrash, IconUpload, IconX } from "./icons";

interface ExistingImage {
  id: string;
  storage_path: string;
  position: number;
}

interface Props {
  storeId: string;
  categories: Category[];
  initial?: {
    product: Product;
    images: ExistingImage[];
  };
}

interface AttrRow {
  key: string;
  value: string;
}

const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/**
 * Ürün ekleme/düzenleme formu.
 * Kayıt Supabase products tablosuna yapılır; görseller shopara-product-images
 * bucket'ına yüklenir. Onaysız mağazaların ürünleri yayına alınmaz.
 */
export default function ProductForm({ storeId, categories, initial }: Props) {
  const router = useRouter();
  const editing = Boolean(initial);
  const product = initial?.product;

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compare_at_price != null ? String(product.compare_at_price) : ""
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [status, setStatus] = useState<Product["status"]>(product?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(Boolean(product?.is_featured));
  const [attrRows, setAttrRows] = useState<AttrRow[]>(() => {
    const attrs = product?.attributes as Record<string, string> | null | undefined;
    if (!attrs) return [];
    return Object.entries(attrs).map(([key, value]) => ({ key, value }));
  });

  const [files, setFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<ExistingImage[]>(initial?.images ?? []);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, startTransition] = useTransition();

  function onFilesChange(list: FileList | null) {
    if (!list) return;
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      if (!VALID_IMAGE_TYPES.includes(file.type)) {
        setMessage({ ok: false, text: "Yalnızca JPG, PNG veya WebP görselleri yüklenebilir." });
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        setMessage({ ok: false, text: "Görseller en fazla 5 MB olabilir." });
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length) {
      setFiles((prev) => [...prev, ...accepted].slice(0, 8));
      setMessage(null);
    }
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function removeExistingImage(image: ExistingImage) {
    if (!window.confirm("Bu görseli silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const { error } = await supabase.from("product_images").delete().eq("id", image.id);
        if (error) throw error;
        await supabase.storage.from("shopara-product-images").remove([image.storage_path]);
        setExistingImages((prev) => prev.filter((img) => img.id !== image.id));
        router.refresh();
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const numericPrice = Number(price.replace(",", "."));
    const numericStock = Number(stock);
    if (name.trim().length < 2) {
      setMessage({ ok: false, text: "Ürün adı en az 2 karakter olmalı." });
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setMessage({ ok: false, text: "Geçerli bir fiyat girin." });
      return;
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setMessage({ ok: false, text: "Stok adedi 0 veya daha büyük bir tam sayı olmalı." });
      return;
    }
    const finalSlug = slugify(slug || name);
    if (!finalSlug) {
      setMessage({ ok: false, text: "Ürün bağlantısı geçersiz. Adımdan otomatik oluşturulacak." });
      return;
    }

    const attributes: Record<string, string> = {};
    for (const row of attrRows) {
      const key = row.key.trim();
      const value = row.value.trim();
      if (key && value) attributes[key] = value;
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push("/giris");
          return;
        }

        const basePayload = {
          store_id: storeId,
          category_id: categoryId || null,
          name: name.trim(),
          slug: finalSlug,
          description: description.trim() || null,
          price: numericPrice,
          compare_at_price:
            compareAtPrice.trim() && Number(compareAtPrice.replace(",", ".")) > numericPrice
              ? Number(compareAtPrice.replace(",", "."))
              : null,
          stock: numericStock,
          status,
          updated_at: new Date().toISOString(),
        };

        const fullPayload = {
          ...basePayload,
          is_featured: isFeatured,
          attributes: Object.keys(attributes).length ? attributes : null,
        };

        let productId: string | null = product?.id ?? null;
        let error: { code?: string; message: string } | null = null;
        let data: unknown = null;

        const runWrite = async (payload: Record<string, unknown>) => {
          if (editing && product) {
            return supabase.from("products").update(payload).eq("id", product.id).select("id").single();
          }
          return supabase
            .from("products")
            .insert({ ...payload, created_at: new Date().toISOString() })
            .select("id")
            .single();
        };

        let result = await runWrite(fullPayload);

        // Migration uygulanmamışsa (ek sütunlar yoksa) temel alanlarla dener.
        if (result.error && (result.error.code === "PGRST204" || result.error.message.toLowerCase().includes("column"))) {
          result = await runWrite(basePayload);
        }

        error = result.error;
        data = result.data;

        if (error) {
          if (error.code === "23505") {
            throw new Error("Bu mağazada aynı bağlantıyı (slug) taşıyan bir ürün var. Farklı bir ad girin.");
          }
          throw error;
        }

        productId = (data as { id: string } | null)?.id ?? productId;

        // Görsel yükleme
        if (productId && files.length > 0) {
          const uploadedPaths: string[] = [];
          for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
            const path = `${user.id}/${productId}/product-${Date.now()}-${i}.${ext}`;
            const { error: uploadError } = await supabase.storage
              .from("shopara-product-images")
              .upload(path, file, { upsert: false, cacheControl: "3600" });
            if (uploadError) throw uploadError;
            uploadedPaths.push(path);
          }

          const rows = uploadedPaths.map((path, index) => ({
            product_id: productId,
            storage_path: path,
            alt_text: name.trim(),
            position: existingImages.length + index,
          }));
          const { error: imageError } = await supabase.from("product_images").insert(rows);
          if (imageError) throw imageError;
        }

        setMessage({ ok: true, text: editing ? "Ürün güncellendi." : "Ürün oluşturuldu." });
        setFiles([]);
        router.refresh();
        if (!editing) router.push("/panel/urunler");
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <form className="stack" style={{ gap: 20 }} onSubmit={submit} noValidate>
      <div className="card card-pad">
        <div className="row-between mb-2">
          <div>
            <h2 className="card-title">{editing ? "Ürünü düzenle" : "Yeni ürün"}</h2>
            <p className="card-sub">Fiyat, stok ve durum bilgileri ürün sayfasında açıkça görünür.</p>
          </div>
          <span className="badge badge-off">{formatPrice(numericOrZero(price))}</span>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="p-name">Ürün adı *</label>
            <input
              id="p-name"
              className="input"
              required
              minLength={2}
              maxLength={160}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing && !slug) setSlug(slugify(e.target.value));
              }}
              placeholder="Örn. Kablosuz Kulaklık"
            />
          </div>

          <div className="field">
            <label htmlFor="p-slug">Ürün bağlantısı *</label>
            <input
              id="p-slug"
              className="input"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="kablosuz-kulaklik"
            />
            <span className="hint">Benzersiz olmalıdır (mağaza içinde).</span>
          </div>

          <div className="field span-2">
            <label htmlFor="p-category">Kategori</label>
            <select
              id="p-category"
              className="select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Kategori seçin</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field span-2">
            <label htmlFor="p-description">Ürün açıklaması</label>
            <textarea
              id="p-description"
              className="textarea"
              rows={6}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ürünü, malzemelerini, kullanımını ve farklarını anlatın."
            />
          </div>

          <div className="field">
            <label htmlFor="p-price">Fiyat (TL) *</label>
            <input
              id="p-price"
              className="input"
              required
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0,00"
            />
          </div>

          <div className="field">
            <label htmlFor="p-compare">İndirim öncesi fiyat</label>
            <input
              id="p-compare"
              className="input"
              inputMode="decimal"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="İsteğe bağlı"
            />
            <span className="hint">Fiyattan yüksekse indirim rozeti gösterilir.</span>
          </div>

          <div className="field">
            <label htmlFor="p-stock">Stok adedi *</label>
            <input
              id="p-stock"
              className="input"
              required
              inputMode="numeric"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="field">
            <label htmlFor="p-status">Yayın durumu</label>
            <select
              id="p-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as Product["status"])}
            >
              <option value="draft">Taslak</option>
              <option value="active">Yayında</option>
              <option value="archived">Arşivde</option>
            </select>
          </div>

          <div className="field span-2">
            <label className="checkbox-row">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Ürünü ana sayfadaki "Öne çıkan ürünler" alanında göster
            </label>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <h2 className="card-title">Ürün özellikleri</h2>
        <p className="card-sub mb-2">Ürün sayfasında özellik tablosu olarak gösterilir.</p>

        {attrRows.map((row, index) => (
          <div key={index} className="row" style={{ gap: 10, marginBottom: 10 }}>
            <input
              className="input"
              style={{ flex: "1 1 160px" }}
              value={row.key}
              maxLength={60}
              aria-label={`${index + 1}. özellik adı`}
              placeholder="Özellik adı (örn. Malzeme)"
              onChange={(e) =>
                setAttrRows((prev) => prev.map((r, i) => (i === index ? { ...r, key: e.target.value } : r)))
              }
            />
            <input
              className="input"
              style={{ flex: "1 1 200px" }}
              value={row.value}
              maxLength={120}
              aria-label={`${index + 1}. özellik değeri`}
              placeholder="Değer (örn. Paslanmaz çelik)"
              onChange={(e) =>
                setAttrRows((prev) => prev.map((r, i) => (i === index ? { ...r, value: e.target.value } : r)))
              }
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-label="Özelliği kaldır"
              onClick={() => setAttrRows((prev) => prev.filter((_, i) => i !== index))}
            >
              <IconX size={16} />
            </button>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setAttrRows((prev) => [...prev, { key: "", value: "" }])}
        >
          <IconPlus size={15} /> Özellik ekle
        </button>
      </div>

      <div className="card card-pad">
        <h2 className="card-title">Ürün görselleri</h2>
        <p className="card-sub mb-2">
          JPG, PNG veya WebP · en fazla 5 MB · ilk görsel vitrinde kullanılır.
        </p>

        {existingImages.length > 0 && (
          <div className="managed-grid" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
            {existingImages
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((image) => {
                const src = publicImageUrl(image.storage_path);
                return (
                  <span key={image.id} className="managed-item">
                    {src && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="Mevcut ürün görseli" />
                    )}
                    <span className="managed-actions">
                      <button type="button" onClick={() => removeExistingImage(image)} disabled={busy}>
                        Sil
                      </button>
                    </span>
                  </span>
                );
              })}
          </div>
        )}

        <label className="upload-zone" htmlFor="p-images">
          <IconUpload size={26} />
          <strong>Görselleri seçin veya sürükleyin</strong>
          <span>En fazla 8 görsel</span>
          <input
            id="p-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => onFilesChange(e.target.files)}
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
                  onClick={() => removeFile(index)}
                >
                  <IconX size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status">
          {message.text}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? "Kaydediliyor..." : editing ? "Ürünü güncelle" : "Ürünü oluştur"}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-lg"
          onClick={() => router.push("/panel/urunler")}
          disabled={busy}
        >
          Vazgeç
        </button>
        <span className="small muted" style={{ alignSelf: "center" }}>
          <IconImage size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
          Görseller mağaza hesabına bağlı olarak yüklenir.
        </span>
      </div>
    </form>
  );
}

function numericOrZero(value: string): number {
  const n = Number(value.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}
