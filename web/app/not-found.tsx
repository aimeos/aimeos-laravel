import Link from "next/link";
import { IconArrowLeft, IconSearch } from "@/components/icons";

export const metadata = {
  title: "Sayfa bulunamadı",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="status-page">
      <div>
        <span className="status-code">404</span>
        <h1>Aradığın sayfa bulunamadı</h1>
        <p>
          Bağlantı değişmiş, kaldırılmış veya hiç var olmamış olabilir. Aramaya devam edebilir veya
          ana sayfaya dönebilirsin.
        </p>
        <div className="row">
          <Link href="/" className="btn btn-primary">
            <IconArrowLeft size={16} /> Ana sayfaya dön
          </Link>
          <Link href="/arama" className="btn btn-outline">
            <IconSearch size={16} /> Ürün ara
          </Link>
        </div>
      </div>
    </main>
  );
}
