import Link from "next/link";
import { getCategories, getSessionUser, getSetting } from "@/lib/data";
import { IconSearch, IconStore, IconUser, IconHeart, IconGrid } from "./icons";
import MobileMenu from "./mobile-menu";

/**
 * Site üst menüsü — sunucu bileşeni.
 * Kategoriler veritabanından, oturum durumu Supabase oturumundan gelir.
 */
export default async function SiteHeader() {
  const [categoriesResult, user, announcement] = await Promise.all([
    getCategories(),
    getSessionUser(),
    getSetting("announcement"),
  ]);
  const categories = categoriesResult.items.slice(0, 9);

  return (
    <header className="site-header">
      {announcement && (
        <div className="announce" role="status">
          {announcement}
        </div>
      )}

      <div className="container header-main">
        <Link href="/" className="brand" aria-label="SHOPARA ana sayfa">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span className="brand-text">
            SHOPARA
            <small>Pazaryeri</small>
          </span>
        </Link>

        <form className="header-search" action="/arama" method="get" role="search">
          <label
            htmlFor="header-search-input"
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
          >
            Ürün ara
          </label>
          <input
            id="header-search-input"
            className="input"
            type="search"
            name="q"
            placeholder="Ürün, mağaza veya kategori ara..."
            autoComplete="off"
          />
          <button className="search-submit" type="submit" aria-label="Ara">
            <IconSearch size={17} />
          </button>
        </form>

        <div className="header-actions">
          {user ? (
            <Link href="/hesabim" className="header-action">
              <IconUser size={19} />
              <span className="action-label">Hesabım</span>
            </Link>
          ) : (
            <Link href="/giris" className="header-action">
              <IconUser size={19} />
              <span className="action-label">Giriş yap</span>
            </Link>
          )}

          <Link href={user ? "/hesabim/favoriler" : "/giris"} className="header-action">
            <IconHeart size={19} />
            <span className="action-label">Favoriler</span>
          </Link>

          <Link href="/magaza" className="header-action header-cta">
            <IconStore size={17} />
            <span>Mağaza aç</span>
          </Link>

          <MobileMenu
            loggedIn={Boolean(user)}
            categories={categories.map(({ name, slug }) => ({ name, slug }))}
          />
        </div>
      </div>

      <div className="header-cats">
        <nav className="container header-cats-inner" aria-label="Kategoriler">
          <Link href="/arama" className="cat-link" style={{ fontWeight: 650 }}>
            <IconGrid size={16} />
            Tüm ürünler
          </Link>
          {categories.map((cat) => (
            <Link key={cat.slug} href={`/kategori/${cat.slug}`} className="cat-link">
              {cat.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
