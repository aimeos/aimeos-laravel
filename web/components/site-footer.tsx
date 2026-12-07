import Link from "next/link";
import { getCategories } from "@/lib/data";
import { IconShieldCheck, IconBadgeCheck, IconLock, IconCheck } from "./icons";

/** Site alt bilgisi — sunucu bileşeni, kategoriler veritabanından gelir. */
export default async function SiteFooter() {
  const { items: categories } = await getCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              S
            </span>
            <span className="brand-text">
              SHOPARA
              <small>Pazaryeri</small>
            </span>
          </Link>
          <p>
            SHOPARA, onaylı mağazaların ürünlerini tek bir çatı altında sergilediği modern pazaryeridir.
            Mağaza başvuruları incelenir, ürün bilgileri şeffaf sunulur.
          </p>
          <div className="footer-trust">
            <span>
              <IconShieldCheck size={14} /> Güvenli altyapı
            </span>
            <span>
              <IconBadgeCheck size={14} /> Onaylı mağazalar
            </span>
            <span>
              <IconLock size={14} /> Korunan hesaplar
            </span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Keşfet</h4>
          <ul>
            <li>
              <Link href="/arama">Tüm ürünler</Link>
            </li>
            {categories.slice(0, 5).map((cat) => (
              <li key={cat.slug}>
                <Link href={`/kategori/${cat.slug}`}>{cat.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Satıcılar</h4>
          <ul>
            <li>
              <Link href="/magaza">Mağaza başvurusu</Link>
            </li>
            <li>
              <Link href="/panel">Satıcı paneli</Link>
            </li>
            <li>
              <Link href="/kayit">Ücretsiz hesap oluştur</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Hesap</h4>
          <ul>
            <li>
              <Link href="/giris">Giriş yap</Link>
            </li>
            <li>
              <Link href="/kayit">Kayıt ol</Link>
            </li>
            <li>
              <Link href="/hesabim">Hesabım</Link>
            </li>
            <li>
              <Link href="/sifremi-unuttum">Şifremi unuttum</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} SHOPARA. Tüm hakları saklıdır.</span>
        <div className="footer-legal">
          <span>
            <IconCheck size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Ödeme entegrasyonu henüz aktif değildir; sipariş ve ödeme adımı sunulmaz.
          </span>
        </div>
      </div>
    </footer>
  );
}
