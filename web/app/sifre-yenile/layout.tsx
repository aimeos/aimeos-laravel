import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Şifre yenile",
  description: "Yeni şifre belirle ve SHOPARA hesabını güncelle.",
  alternates: { canonical: "/sifre-yenile" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
