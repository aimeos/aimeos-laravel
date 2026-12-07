/**
 * Supabase / ağ hatalarını Türkçe ve anlaşılır kullanıcı mesajlarına çevirir.
 * Ham teknik hata metinleri kullanıcıya gösterilmez.
 */
export function readableError(raw: unknown): string {
  const message = typeof raw === "string" ? raw : raw instanceof Error ? raw.message : "";
  const value = message.toLowerCase();

  if (!value) return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";

  if (value.includes("invalid login credentials"))
    return "E-posta veya şifre hatalı. Bilgilerini kontrol edip tekrar deneyin.";
  if (value.includes("email not confirmed"))
    return "E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama bağlantısını kullanın.";
  if (value.includes("user already registered"))
    return "Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı deneyin.";
  if (value.includes("password should be at least") || value.includes("password is too short"))
    return "Şifre en az 8 karakter olmalı.";
  if (value.includes("should be at least") && value.includes("characters"))
    return "Girilen alan çok kısa. Daha uzun bir değer yazın.";
  if (value.includes("invalid email") || value.includes("invalid format"))
    return "Geçerli bir e-posta adresi girin.";
  if (value.includes("rate limit") || value.includes("too many requests") || value.includes("security purposes"))
    return "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.";
  if (value.includes("otp") && value.includes("expired"))
    return "Doğrulama kodunun süresi doldu. Yeni bir kod isteyin.";
  if (value.includes("same password"))
    return "Yeni şifre mevcut şifrenizle aynı olamaz.";
  if (value.includes("email rate limit") || value.includes("email rate"))
    return "E-posta gönderim limiti aşıldı. Bir süre sonra tekrar deneyin.";
  if (value.includes("signup disabled") || value.includes("signups not allowed"))
    return "Yeni kayıt şu anda kapalı. Lütfen daha sonra tekrar deneyin.";
  if (value.includes("token has expired") || value.includes("otp_expired"))
    return "Bağlantının süresi doldu. Şifremi unuttum adımını yeniden başlatın.";
  if (value.includes("checkpoint") || value.includes("session from a future"))
    return "Oturum doğrulaması başarısız. Çıkış yapıp tekrar giriş yapın.";
  if (value.includes("row-level security") || value.includes("violates row-level security"))
    return "Bu işlem için yetkiniz yok. Hesap bilgilerinizi kontrol edin.";
  if (value.includes("duplicate key") || value.includes("unique constraint"))
    return "Bu kayıt zaten mevcut. Farklı bir değer deneyin.";
  if (value.includes("char_length") || value.includes("check constraint"))
    return "Girilen bilgi izin verilen uzunluk aralığında değil. Alanları kontrol edin.";
  if (value.includes("pgrst204") || value.includes("could not find the") || value.includes("column") && value.includes("schema cache"))
    return "Veritabanı yapısında beklenmeyen bir değişiklik var. Lütfen daha sonra tekrar deneyin.";
  if (value.includes("failed to fetch") || value.includes("networkerror") || value.includes("fetch failed"))
    return "Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.";
  if (value.includes("ortam değişkenleri") || value.includes("supabase ortam"))
    return "Sunucu yapılandırması eksik. Lütfen daha sonra tekrar deneyin.";
  if (value.includes("objectives") || value.includes("storage"))
    return "Dosya yüklenemedi. Dosya türünü ve boyutunu kontrol edip tekrar deneyin.";
  if (value.includes("mime") || value.includes("file size") || value.includes("payload too large"))
    return "Yalnızca JPG, PNG veya WebP görselleri en fazla 5 MB boyutunda yüklenebilir.";
  if (value.includes("permission denied"))
    return "Bu işlem için yetkiniz yok.";

  // Bilinmeyen hatalar kısa ve genel tutulur; teknik ayrıntı gösterilmez.
  return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
}

/** Alan bazlı Türkçe doğrulama mesajları. */
export const validationMessages = {
  required: (label: string) => `${label} zorunludur.`,
  email: "Geçerli bir e-posta adresi girin.",
  minLength: (label: string, min: number) => `${label} en az ${min} karakter olmalı.`,
  maxLength: (label: string, max: number) => `${label} en fazla ${max} karakter olmalı.`,
  password: "Şifre en az 8 karakter olmalı.",
  passwordMatch: "Şifreler birbiriyle eşleşmiyor.",
  slug: "Bağlantı yalnızca küçük harf, rakam ve tire içerebilir.",
  phone: "Geçerli bir telefon numarası girin. Örn: 0555 555 55 55",
  price: "Geçerli bir fiyat girin.",
} as const;
