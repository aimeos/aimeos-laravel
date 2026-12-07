"use client";

import { useState } from "react";
import Link from "next/link";
import { IconMenu, IconX, IconSearch } from "./icons";

interface Category {
  name: string;
  slug: string;
}

interface Props {
  loggedIn: boolean;
  categories: Category[];
}

/** Mobil menü: arama, kategori ve hesap bağlantıları (tek yönlü açılır kapanır panel). */
export default function MobileMenu({ loggedIn, categories }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="header-action header-mobile-toggle"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <IconX size={22} /> : <IconMenu size={22} />}
      </button>

      <div id="mobile-menu-panel" className={`mobile-panel${open ? " open" : ""}`}>
        <form className="header-search" action="/arama" method="get" role="search">
          <label htmlFor="mobile-search" className="visually-hidden" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            Ürün ara
          </label>
          <input id="mobile-search" className="input" type="search" name="q" placeholder="Ürün, mağaza veya kategori ara" autoComplete="off" />
          <button className="search-submit" type="submit" aria-label="Ara">
            <IconSearch size={17} />
          </button>
        </form>

        <nav className="mobile-nav" aria-label="Mobil menü">
          <Link href="/arama" onClick={() => setOpen(false)}>
            Tüm ürünler
          </Link>
          {categories.slice(0, 6).map((cat) => (
            <Link key={cat.slug} href={`/kategori/${cat.slug}`} onClick={() => setOpen(false)}>
              {cat.name}
            </Link>
          ))}
          <Link href="/magaza" onClick={() => setOpen(false)}>
            Mağaza aç
          </Link>
          {loggedIn ? (
            <>
              <Link href="/hesabim" onClick={() => setOpen(false)}>
                Hesabım
              </Link>
              <Link href="/hesabim/favoriler" onClick={() => setOpen(false)}>
                Favorilerim
              </Link>
              <Link href="/panel" onClick={() => setOpen(false)}>
                Satıcı paneli
              </Link>
            </>
          ) : (
            <Link href="/giris" className="mobile-cta" onClick={() => setOpen(false)}>
              Giriş yap / Kayıt ol
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
