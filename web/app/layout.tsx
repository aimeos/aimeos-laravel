import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "SHOPARA — Alışverişin yeni yolu",
  description: "SHOPARA ile keşfet, karşılaştır ve güvenle alışveriş yap.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">S</span> SHOPARA</Link><nav><Link href="/#kategoriler">Kategoriler</Link><Link href="/#magazalar">Mağazalar</Link><Link href="/giris" className="nav-login">Giriş yap</Link><Link href="/magaza" className="nav-cta">Mağazanı aç <span>↗</span></Link></nav></header>{children}<footer><div className="footer-inner"><Link href="/" className="brand"><span className="brand-mark">S</span> SHOPARA</Link><span>Alışverişin yeni yolu.</span><span>© {new Date().getFullYear()} SHOPARA</span></div></footer></body></html>;
}
