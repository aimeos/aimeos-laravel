const tryNumberFormatter = (options: Intl.NumberFormatOptions) => {
  try {
    return new Intl.NumberFormat("tr-TR", options);
  } catch {
    return null;
  }
};

const tryDateFormatter = (options: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat("tr-TR", options);
  } catch {
    return null;
  }
};

const priceFormatter =
  tryNumberFormatter({ style: "currency", currency: "TRY", minimumFractionDigits: 2, maximumFractionDigits: 2 }) ??
  null;

const numberFormatter = tryNumberFormatter({ maximumFractionDigits: 0 }) ?? null;

/** Türk lirası fiyat biçimi: 1.299,90 ₺ */
export function formatPrice(value: number | string | null | undefined): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  if (priceFormatter) return priceFormatter.format(numeric);
  return `${numeric.toFixed(2).replace(".", ",")} ₺`;
}

/** Tam sayı biçimi: 1.299 */
export function formatNumber(value: number | string | null | undefined): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "0";
  return numberFormatter ? numberFormatter.format(numeric) : String(numeric);
}

const dateFormatter =
  tryDateFormatter({ year: "numeric", month: "long", day: "numeric" }) ?? null;

const shortDateFormatter =
  tryDateFormatter({ year: "numeric", month: "2-digit", day: "2-digit" }) ?? null;

/** Tarih biçimi: 7 Aralık 2026 */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter ? dateFormatter.format(date) : date.toLocaleDateString("tr-TR");
}

/** Kısa tarih biçimi: 07.12.2026 */
export function formatShortDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return shortDateFormatter ? shortDateFormatter.format(date) : date.toLocaleDateString("tr-TR");
}

/** Türkçe karakterleri ASCII'ye çevirip URL uyumlu slug üretir. */
export function slugify(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** İki sınıf adını birleştirir (falsy değerleri atlar). */
export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

const SUPABASE_BUCKET = "shopara-product-images";

/**
 * Supabase Storage nesnesi için herkese açık görsel adresi üretir.
 * Mutlak http(s) adresleri olduğu gibi döner.
 */
export function publicImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const clean = path.replace(/^\/+/, "");
  return `${base.replace(/\/+$/, "")}/storage/v1/object/public/${SUPABASE_BUCKET}/${clean}`;
}

/** Depolama yolunun ilk bölümü (yükleyen kullanıcının kimliği). */
export function storageFolder(userId: string): string {
  return userId;
}

/** Arama sorgusunu PostgREST filtre parbozlarından arındırır. */
export function sanitizeSearchTerm(value: string): string {
  return value.replace(/[%,()"'\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}

/** Stok durumu etiketi. */
export function stockLabel(stock: number): { text: string; tone: "ok" | "low" | "out" } {
  if (stock <= 0) return { text: "Stokta yok", tone: "out" };
  if (stock <= 5) return { text: `Son ${stock} adet`, tone: "low" };
  return { text: "Stokta", tone: "ok" };
}

/** Mağaza durumu etiketi. */
export function storeStatusLabel(status: string): { text: string; tone: "ok" | "pending" | "off" } {
  if (status === "active") return { text: "Onaylı mağaza", tone: "ok" };
  if (status === "suspended") return { text: "Askıya alındı", tone: "off" };
  return { text: "İnceleme bekliyor", tone: "pending" };
}

/** Ürün durumu etiketi. */
export function productStatusLabel(status: string): { text: string; tone: "ok" | "pending" | "off" } {
  if (status === "active") return { text: "Yayında", tone: "ok" };
  if (status === "archived") return { text: "Arşivde", tone: "off" };
  return { text: "Taslak", tone: "pending" };
}
