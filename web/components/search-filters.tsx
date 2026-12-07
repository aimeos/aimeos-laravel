"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconFilter, IconSearch } from "./icons";

interface Category {
  name: string;
  slug: string;
}

interface Props {
  basePath: string;
  q?: string;
  kategori?: string;
  sirala?: string;
  categories: Category[];
  showSearch?: boolean;
}

/**
 * Arama ve sıralama filtreleri — tamamen GET tabanlıdır,
 * değişiklikler adres çubuğuna yansır ve sunucu tarafında uygulanır.
 */
export default function SearchFilters({
  basePath,
  q = "",
  kategori = "",
  sirala = "yeni",
  categories,
  showSearch = true,
}: Props) {
  const router = useRouter();
  const [term, setTerm] = useState(q);

  function href(next: { q?: string; kategori?: string; sirala?: string; sayfa?: number }): string {
    const params = new URLSearchParams();
    const finalQ = next.q ?? q;
    const finalCat = next.kategori ?? kategori;
    const finalSort = next.sirala ?? sirala;
    // Kategori değiştirilirken kategori sayfasındaysak arama sayfasına geçilir.
    const base =
      next.kategori !== undefined && basePath.startsWith("/kategori/") ? "/arama" : basePath;
    if (finalQ) params.set("q", finalQ);
    if (finalCat) params.set("kategori", finalCat);
    if (finalSort && finalSort !== "yeni") params.set("sirala", finalSort);
    if (next.sayfa && next.sayfa > 1) params.set("sayfa", String(next.sayfa));
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  return (
    <div className="card card-pad" style={{ marginBottom: 24 }}>
      <div className="row" style={{ gap: 14, alignItems: "flex-end" }}>
        {showSearch && (
          <form
            className="grow"
            style={{ minWidth: 240, flex: "1 1 320px" }}
            onSubmit={(e) => {
              e.preventDefault();
              router.push(href({ q: term.trim(), sayfa: 1 }));
            }}
          >
            <label htmlFor="filter-search" className="small strong" style={{ display: "block", marginBottom: 6 }}>
              Ürün ara
            </label>
            <div style={{ position: "relative", display: "flex" }}>
              <input
                id="filter-search"
                className="input"
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Ürün adı veya açıklama..."
                style={{ paddingRight: 46 }}
              />
              <button
                type="submit"
                className="search-submit"
                aria-label="Ara"
                style={{ top: 5, right: 5 }}
              >
                <IconSearch size={16} />
              </button>
            </div>
          </form>
        )}

        <div style={{ minWidth: 190 }}>
          <label htmlFor="filter-category" className="small strong" style={{ display: "block", marginBottom: 6 }}>
            Kategori
          </label>
          <select
            id="filter-category"
            className="select"
            value={kategori}
            onChange={(e) => router.push(href({ kategori: e.target.value, sayfa: 1 }))}
          >
            <option value="">Tüm kategoriler</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: 190 }}>
          <label htmlFor="filter-sort" className="small strong" style={{ display: "block", marginBottom: 6 }}>
            Sıralama
          </label>
          <select
            id="filter-sort"
            className="select"
            value={sirala}
            onChange={(e) => router.push(href({ sirala: e.target.value, sayfa: 1 }))}
          >
            <option value="yeni">En yeni</option>
            <option value="fiyat-artan">Fiyat: düşükten yükseğe</option>
            <option value="fiyat-azalan">Fiyat: yüksekten düşüğe</option>
          </select>
        </div>

        <span className="badge badge-off" style={{ marginBottom: 3 }}>
          <IconFilter size={13} /> Filtreler
        </span>
      </div>
    </div>
  );
}
