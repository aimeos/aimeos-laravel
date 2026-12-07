import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Şifremi unuttum",
  description: "SHOPARA hesabın için şifre yenileme bağlantısı iste.",
  alternates: { canonical: "/sifremi-unuttum" },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
