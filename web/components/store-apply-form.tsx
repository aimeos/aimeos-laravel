"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { slugify } from "@/lib/utils";
import { IconImage, IconStore, IconUpload, IconX } from "./icons";

/**
 * Mağaza başvuru formu.
 * Kayıt: stores tablosuna status='pending' olarak yazılır; onay olmadan
 * mağaza satışa başlayamaz. İletişim alanları migration uygulanmamışsa
 * açıklamaya eklenerek kaybedilmez.
 */
export default function StoreApplyForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  function onLogoChange(file: File | null) {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    if (!file) {
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Logo yalnızca JPG, PNG veya WebP biçiminde olabilir.");
      setIsError(true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Logo dosyası en fazla 5 MB olabilir.");
      setIsError(true);
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setIsError(false);
    setMessage("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push(`/giris?next=${encodeURIComponent("/magaza")}`);
        return;
      }

      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error("slug-format");
      }

      let logoPath: string | null = null;
      if (logoFile) {
        const ext = logoFile.type === "image/png" ? "png" : logoFile.type === "image/webp" ? "webp" : "jpg";
        const path = `${user.id}/store-logo-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("shopara-product-images")
          .upload(path, logoFile, { upsert: false, cacheControl: "3600" });
        if (uploadError) throw uploadError;
        logoPath = path;
      }

      const basePayload = {
        owner_id: user.id,
        name: name.trim(),
        slug,
        description: description.trim() || null,
        logo_url: logoPath,
      };

      const fullPayload = {
        ...basePayload,
        contact_email: contactEmail.trim() || null,
        contact_phone: contactPhone.trim() || null,
        city: city.trim() || null,
        address: address.trim() || null,
      };

      let { error } = await supabase.from("stores").insert(fullPayload);

      // Migration henüz uygulanmamışsa (ek sütunlar yoksa) temel alanlarla dener,
      // iletişim bilgileri açıklamaya eklenerek korunur.
      if (error && (error.code === "PGRST204" || error.message.includes("column"))) {
        const fallbackDescription = [
          description.trim(),
          "",
          "İletişim bilgileri:",
          contactEmail.trim() ? `E-posta: ${contactEmail.trim()}` : "",
          contactPhone.trim() ? `Telefon: ${contactPhone.trim()}` : "",
          [city.trim(), address.trim()].filter(Boolean).join(" / "),
        ]
          .filter((line, index, arr) => line !== "" || (index > 0 && arr[index - 1] !== ""))
          .join("\n")
          .trim();

        const retry = await supabase
          .from("stores")
          .insert({ ...basePayload, description: fallbackDescription || null });
        error = retry.error;
      }

      if (error) {
        if (error.code === "23505") {
          throw new Error("Bu mağaza bağlantısı (slug) zaten kullanılıyor. Farklı bir bağlantı seçin.");
        }
        throw error;
      }

      setMessage(
        "Başvurunuz alındı. Yönetim incelemesini tamamladığında durum e-posta ile bildirilir; onaylanana kadar satış yapamazsınız."
      );
      setBusy(false);
    } catch (err) {
      setIsError(true);
      if (err instanceof Error && err.message === "slug-format") {
        setMessage("Bağlantı yalnızca küçük harf, rakam ve tire içerebilir.");
      } else {
        setMessage(readableError(err));
      }
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card card-pad" noValidate>
      <div className="row-between mb-3">
        <div>
          <h2 className="card-title">Mağaza başvurusu</h2>
          <p className="card-sub">Tüm alanlar yönetim incelemesinde kullanılır.</p>
        </div>
        <span className="badge badge-pending">İnceleme bekler</span>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="store-name">Mağaza adı *</label>
          <input
            id="store-name"
            className="input"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(slugify(e.target.value));
            }}
            placeholder="Örn. Nova Concept"
          />
        </div>

        <div className="field">
          <label htmlFor="store-slug">Mağaza bağlantısı *</label>
          <input
            id="store-slug"
            className="input"
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="nova-concept"
          />
          <span className="hint">shopara.com/magaza/{slug || "magaza-adresi"}</span>
        </div>

        <div className="field span-2">
          <label htmlFor="store-description">Mağaza açıklaması *</label>
          <textarea
            id="store-description"
            className="textarea"
            required
            minLength={20}
            maxLength={1000}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mağazanızı, sattığınız ürün gruplarını ve farkınızı kısaca anlatın (en az 20 karakter)."
          />
        </div>

        <div className="field">
          <label htmlFor="store-email">İletişim e-postası *</label>
          <input
            id="store-email"
            className="input"
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="magaza@eposta.com"
          />
        </div>

        <div className="field">
          <label htmlFor="store-phone">İletişim telefonu *</label>
          <input
            id="store-phone"
            className="input"
            type="tel"
            required
            pattern="[0-9 ()+\-]{10,20}"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="0555 555 55 55"
          />
        </div>

        <div className="field">
          <label htmlFor="store-city">Şehir *</label>
          <input
            id="store-city"
            className="input"
            required
            maxLength={60}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Örn. İstanbul"
          />
        </div>

        <div className="field">
          <label htmlFor="store-address">Mağaza adresi *</label>
          <input
            id="store-address"
            className="input"
            required
            maxLength={240}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Mahalle, cadde, no"
          />
        </div>

        <div className="field span-2">
          <label htmlFor="store-logo">Mağaza logosu</label>
          <label className="upload-zone" htmlFor="store-logo">
            <IconUpload size={26} />
            <strong>{logoFile ? logoFile.name : "Logo seçin veya sürükleyin"}</strong>
            <span>JPG, PNG veya WebP · en fazla 5 MB</span>
            <input
              id="store-logo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => onLogoChange(e.target.files?.[0] ?? null)}
            />
          </label>
          {logoPreview && (
            <div className="upload-preview">
              <span className="preview-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoPreview} alt="Logo önizlemesi" />
                <button
                  type="button"
                  className="preview-remove"
                  aria-label="Logoyu kaldır"
                  onClick={() => onLogoChange(null)}
                >
                  <IconX size={13} />
                </button>
              </span>
            </div>
          )}
        </div>
      </div>

      {message && (
        <div className={`notice${isError ? " notice-error" : ""}`} role="status">
          {message}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? "Gönderiliyor..." : "Başvuruyu gönder"}
        </button>
        <span className="small muted" style={{ alignSelf: "center" }}>
          <IconStore size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
          Başvuru ücretsizdir; onay sonrası mağazanız yayına alınır.
        </span>
      </div>
    </form>
  );
}
