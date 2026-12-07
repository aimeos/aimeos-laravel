import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Sunucu tarafı Supabase istemcisi (cookie tabanlı oturum). */
export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase ortam değişkenleri tanımlanmamış.");
  }
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Sunucu bileşeninden çağırmada set yapılamaz; istemci tarafı günceller.
        }
      },
    },
  });
}

/**
 * Veri okuma amaçlı güvenli istemci.
 * Ortam eksikse null döner; sayfalar boş durum gösterir, çökmez.
 */
export async function tryCreateClient() {
  try {
    return await createClient();
  } catch {
    return null;
  }
}
