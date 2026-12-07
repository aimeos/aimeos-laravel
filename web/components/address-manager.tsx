"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { readableError } from "@/lib/errors";
import type { Address } from "@/lib/types";
import { IconMapPin, IconPencil, IconPlus, IconTrash, IconX } from "./icons";

interface Props {
  userId: string;
  initial: Address[];
}

const emptyForm = {
  title: "",
  full_name: "",
  phone: "",
  city: "",
  district: "",
  address_line: "",
  postal_code: "",
  is_default: false,
};

type FormState = typeof emptyForm;

/** Adres defteri: ekle, düzenle, sil, varsayılan yap (RLS ile kullanıcıya bağlı). */
export default function AddressManager({ userId, initial }: Props) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>(initial);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setOpen(true);
    setMessage(null);
  }

  function openEdit(address: Address) {
    setForm({
      title: address.title,
      full_name: address.full_name,
      phone: address.phone,
      city: address.city,
      district: address.district,
      address_line: address.address_line,
      postal_code: address.postal_code ?? "",
      is_default: address.is_default,
    });
    setEditingId(address.id);
    setOpen(true);
    setMessage(null);
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): string | null {
    if (form.title.trim().length < 2) return "Adres başlığı en az 2 karakter olmalı.";
    if (form.full_name.trim().length < 3) return "Ad soyad en az 3 karakter olmalı.";
    if (!/^[0-9 ()+\-]{10,20}$/.test(form.phone.trim())) return "Geçerli bir telefon numarası girin.";
    if (form.city.trim().length < 2) return "Şehir zorunludur.";
    if (form.district.trim().length < 2) return "İlçe zorunludur.";
    if (form.address_line.trim().length < 10) return "Açık adres en az 10 karakter olmalı.";
    return null;
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setMessage({ ok: false, text: validationError });
      return;
    }

    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        const payload = {
          user_id: userId,
          title: form.title.trim(),
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
          district: form.district.trim(),
          address_line: form.address_line.trim(),
          postal_code: form.postal_code.trim() || null,
          is_default: form.is_default,
        };

        if (form.is_default) {
          await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
        }

        if (editingId) {
          const { error } = await supabase.from("addresses").update(payload).eq("id", editingId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("addresses").insert(payload);
          if (error) throw error;
        }

        const { data, error: listError } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", userId)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false });
        if (listError) throw listError;

        setAddresses((data ?? []) as Address[]);
        setOpen(false);
        setMessage({ ok: true, text: editingId ? "Adres güncellendi." : "Adres eklendi." });
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  function remove(id: string) {
    if (!window.confirm("Bu adresi silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      setMessage(null);
      try {
        const { error } = await createClient().from("addresses").delete().eq("id", id);
        if (error) throw error;
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        setMessage({ ok: true, text: "Adres silindi." });
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  function makeDefault(id: string) {
    startTransition(async () => {
      setMessage(null);
      try {
        const supabase = createClient();
        await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
        const { error } = await supabase.from("addresses").update({ is_default: true }).eq("id", id);
        if (error) throw error;
        setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
        router.refresh();
      } catch (err) {
        setMessage({ ok: false, text: readableError(err) });
      }
    });
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row-between">
        <div>
          <h2 className="card-title">Teslimat adreslerim</h2>
          <p className="card-sub">Ödeme entegrasyonu aktif olduğunda siparişlerinde kullanılacak.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <IconPlus size={16} /> Yeni adres
        </button>
      </div>

      {message && (
        <div className={`notice${message.ok ? "" : " notice-error"}`} role="status">
          {message.text}
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <IconMapPin size={26} />
          </span>
          <h3>Henüz adresin yok</h3>
          <p>Teslimat adresi ekleyerek sipariş süreçlerine hazırlıklı ol.</p>
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            İlk adresini ekle
          </button>
        </div>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          {addresses.map((address) => (
            <div key={address.id} className="card card-pad" style={{ padding: 18 }}>
              <div className="row-between">
                <div className="row" style={{ gap: 10 }}>
                  <strong style={{ fontSize: 14.5 }}>{address.title}</strong>
                  {address.is_default && <span className="badge badge-ok">Varsayılan</span>}
                </div>
                <div className="row" style={{ gap: 6 }}>
                  {!address.is_default && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => makeDefault(address.id)}
                      disabled={pending}
                    >
                      Varsayılan yap
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(address)}>
                    <IconPencil size={15} /> Düzenle
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--danger)" }}
                    onClick={() => remove(address.id)}
                    disabled={pending}
                  >
                    <IconTrash size={15} /> Sil
                  </button>
                </div>
              </div>
              <p className="small muted mt-1">
                {address.full_name} · {address.phone}
                <br />
                {address.city} / {address.district} — {address.address_line}
                {address.postal_code ? ` · ${address.postal_code}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <form className="modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title" onSubmit={save}>
            <div className="row-between">
              <h2 id="address-modal-title">{editingId ? "Adresi düzenle" : "Yeni adres"}</h2>
              <button type="button" className="btn btn-ghost btn-sm" aria-label="Kapat" onClick={() => setOpen(false)}>
                <IconX size={17} />
              </button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="addr-title">Adres başlığı *</label>
                <input id="addr-title" className="input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Ev, İş..." maxLength={40} />
              </div>
              <div className="field">
                <label htmlFor="addr-name">Ad soyad *</label>
                <input id="addr-name" className="input" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} maxLength={80} autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="addr-phone">Telefon *</label>
                <input id="addr-phone" className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0555 555 55 55" />
              </div>
              <div className="field">
                <label htmlFor="addr-postal">Posta kodu</label>
                <input id="addr-postal" className="input" value={form.postal_code} onChange={(e) => set("postal_code", e.target.value)} maxLength={10} />
              </div>
              <div className="field">
                <label htmlFor="addr-city">Şehir *</label>
                <input id="addr-city" className="input" value={form.city} onChange={(e) => set("city", e.target.value)} maxLength={60} />
              </div>
              <div className="field">
                <label htmlFor="addr-district">İlçe *</label>
                <input id="addr-district" className="input" value={form.district} onChange={(e) => set("district", e.target.value)} maxLength={60} />
              </div>
              <div className="field span-2">
                <label htmlFor="addr-line">Açık adres *</label>
                <textarea id="addr-line" className="textarea" rows={3} value={form.address_line} onChange={(e) => set("address_line", e.target.value)} maxLength={240} />
              </div>
              <div className="field span-2">
                <label className="checkbox-row">
                  <input type="checkbox" checked={form.is_default} onChange={(e) => set("is_default", e.target.checked)} />
                  Bu adresi varsayılan teslimat adresi yap
                </label>
              </div>
            </div>

            {message && !message.ok && (
              <div className="notice notice-error" role="alert">
                {message.text}
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
                Vazgeç
              </button>
              <button type="submit" className="btn btn-primary" disabled={pending}>
                {pending ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
