import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shopara-self.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SHOPARA — Onaylı Mağazalardan Güvenli Alışveriş",
    template: "%s | SHOPARA",
  },
  description:
    "SHOPARA pazaryerinde onaylı mağazaları keşfet, ürünleri karşılaştır ve güvenle alışveriş yap. Mağazanı aç, ürünlerini sergile.",
  keywords: ["pazaryeri", "e-ticaret", "online alışveriş", "mağaza aç", "SHOPARA"],
  applicationName: "SHOPARA",
  openGraph: {
    type: "website",
    siteName: "SHOPARA",
    locale: "tr_TR",
    url: SITE_URL,
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0b6541",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <a href="#icerik" className="skip-link">
          İçeriğe geç
        </a>
        <SiteHeader />
        <div id="icerik" tabIndex={-1}>{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
