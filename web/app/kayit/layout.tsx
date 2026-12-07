import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kayıt ol",
  description: "Ücretsiz SHOPARA hesabı oluştur; favorilerini kaydet, mağaza başvurusu yap.",
  alternates: { canonical: "/kayit" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
