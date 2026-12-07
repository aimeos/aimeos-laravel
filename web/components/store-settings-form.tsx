"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import { publicImageUrl, slugify } from "@/lib/utils";
import type { Store } from "@/lib/types";
import { IconUpload, IconX } from "./icons";

/** Mağaza bilgileri düzenleme formu (ad, bağlantı, açıklama, iletişim, logo). */
export default function StoreSettingsForm({ store }: { store: Store }) {
  const router = useRouter();
  const [name, setName] = useState(store.name);
  const [slug, setSlug] = useState(store.slug);
  const [description, setDescription] = useState(store.description ?? "");
  const [contactEmail, setContactEmail] = useState(store.contact_email ?? "");
  const [contactPhone, setContactPhone] = useState(store.contact_phone ?? "");
  const [city, setCity] = useState(store.city ?? "");
  const [address, setAddress] = useState(store.address ?? "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, startTransition] = useTransition();

  const currentLogo = publicImageUrl(store.logo_url);

  function pickLogo(file: File | null) {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    if (!file) {
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({ ok: false, text: "Logo yalnızca JPG, PNG veya WebP olabilir." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ ok: false, text: "Logo en fazla 5 MB olabilir." });
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setMessage(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setMessage({ ok: false, text: "Mağaza adı en az 2 karakter olmalı." });
      return;
    }
    const finalSlug = slugify(slug || name);
    if (!finalSlug) {
      setMessage({ ok: false, text: "Mağaza bağlantısı geçersiz." });
      return;
    }
    if (description.trim().length < 20) {
      setMessage({ ok: false, text: "Mağaza açıklaması en az 20 karakter olmalı." });
      return;
    }

    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push("/giris");
          return;
        }

        let logoPath = store.logo_url;
        if (logoFile) {
          const ext = logoFile.type === "image/png" ? "png" : logoFile.type === "image/webp" ? "webp" : "jpg";
          const path = `${user.id}/store-logo-${Date.now()}.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from("shopara-product-images")
            .upload(path, logoFile, { upsert: false });
          if (uploadError) throw uploadError;
          logoPath = path;
        }

        const basePayload = {
          name: name.trim(),
          slug: finalSlug,
          description: description.trim() || null,
          logo_url: logoPath,
          updated_at: new Date().toISOString(),
        };

        const fullPayload = {
          ...basePayload,
          contact_email: contactEmail.trim() || null,
          contact_phone: contactPhone.trim() || null,
          city: city.trim() || null,
          address: address.trim() || null,
        };

        let { error } = await supabase.from("stores").update(fullPayload).eq("id", store.id);
        if (error && (error.code === "PGRST204" || error.message.toLowerCase().includes("column"))) {
          const retry = await supabase.from("stores").update(basePayload).eq("id", store.id);
          error = retry.error;
        }
        if (error) {
          if (error.code === "23505") {
            throw new Error("Bu bağlantı (slug) başka bir mağaza tarafından kullanılıyor.");
          }
          throw error;
        }

        setMessage({ ok: true, text: "Mağaza bilgilerin güncellendi." });
        router.refresh();
      } catch (e) {
        setMessage({ ok: false, text: readableError(e) });
      }
    });
  }

  return (
    <form className="card card-pad" onSubmit={submit} noValidate>
      <div className="row-between mb-2">
        <div>
          <h2 className="card-title">Mağaza bilgileri</h2>
          <p className="card-sub">Vitrininde ve başvuru incelemesinde görünen bilgiler.</p>
        </div>
        <span className="badge badge-off">/{store.slug}</span>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="ms-name">Mağaza adı *</label>
          <input id="ms-name" className="input" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ms-slug">Mağaza bağlantısı *</label>
          <input id="ms-slug" className="input" required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
        </div>
        <div className="field span-2">
          <label htmlFor="ms-desc">Mağaza açıklaması *</label>
          <textarea id="ms-desc" className="textarea" rows={4} required minLength={20} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ms-email">İletişim e-postası</label>
          <input id="ms-email" className="input" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ms-phone">İletişim telefonu</label>
          <input id="ms-phone" className="input" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ms-city">Şehir</label>
          <input id="ms-city" className="input" maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ms-address">Adres</label>
          <input id="ms-address" className="input" maxLength={240} value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>

        <div className="field span-2">
          <label>Mağaza logosu</label>
          <div className="row" style={{ gap: 16 }}>
            <span className="store-logo" style={{ width: 72, height: 72, fontSize: 26 }}>
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoPreview} alt="Yeni logo önizlemesi" />
              ) : currentLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={currentLogo} alt="Mevcut mağaza logosu" />
              ) : (
                name.charAt(0).toLocaleUpperCase("tr-TR")
              )}
            </span>
            <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
              <IconUpload size={15} /> Logo seç
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: "none" }}
                onChange={(e) => pickLogo(e.target.files?.[0] ?? null)}
              />
            </label>
            {logoFile && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => pickLogo(null)}>
                <IconX size={15} /> Kaldır
              </button>
            )}
          </div>
        </div>
      </div>

      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status">
          {message.text}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>
    </form>
  );
}
