import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giriş yap",
  description: "SHOPARA hesabına giriş yap. E-posta ve şifrenle güvenli oturum aç.",
  alternates: { canonical: "/giris" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
