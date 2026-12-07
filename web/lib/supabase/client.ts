import { createBrowserClient } from "@supabase/ssr";

/**
 * Tarayıcı tarafı Supabase istemcisi.
 * Ortam değişkenleri tanımlı değilse hata fırlatır; çağıran taraf
 * (form işleyicileri) bu hatayı Türkçe mesaja çevirerek gösterir.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase ortam değişkenleri tanımlanmamış.");
  }
  return createBrowserClient(url, key);
}

/** Ortam değişkenleri varsa istemci, yoksa null döner (sessiz hata yakalama). */
export function tryCreateClient() {
  try {
    return createClient();
  } catch {
    return null;
  }
}
