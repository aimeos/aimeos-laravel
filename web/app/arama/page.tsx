import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, searchProducts } from "@/lib/data";
import type { SortOption } from "@/lib/types";
import ProductCard from "@/components/product-card";
import SearchFilters from "@/components/search-filters";
import EmptyState from "@/components/empty-state";
import Pagination from "@/components/pagination";
import { getFavoriteIds, getSessionUser } from "@/lib/data";
import { IconPackage, IconSearch } from "@/components/icons";

interface Props {
  searchParams: Promise<{ q?: string; kategori?: string; sirala?: string; sayfa?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 80);
  return {
    title: q ? `${q} — arama sonuçları` : "Ürün ara",
    description: q
      ? `"${q}" araması için SHOPARA sonuçları. Fiyat, stok ve mağaza bilgileriyle karşılaştır.`
      : "SHOPARA genelinde ürün arama. Fiyat ve tarihe göre sırala, kategoriye göre filtrele.",
    alternates: { canonical: "/arama" },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 120);
  const kategori = sp.kategori ?? "";
  const sirala = (["yeni", "fiyat-artan", "fiyat-azalan"] as string[]).includes(sp.sirala ?? "")
    ? (sp.sirala as SortOption)
    : "yeni";
  const sayfa = Math.max(1, Number.parseInt(sp.sayfa ?? "1", 10) || 1);

  const [result, categoriesResult, user] = await Promise.all([
    searchProducts({ q, kategori, sirala, sayfa }),
    getCategories(),
    getSessionUser(),
  ]);
  const favoriteIds = user ? await getFavoriteIds(user.id) : new Set<string>();
  const categories = categoriesResult.items;

  const heading = q ? `"${q}" için sonuçlar` : kategori ? "Kategori ürünleri" : "Tüm ürünler";

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <nav className="breadcrumb" aria-label="Sayfa yolu">
        <Link href="/">Ana sayfa</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{heading}</span>
      </nav>

      <div className="page-head" style={{ paddingTop: 0 }}>
        <h1>{heading}</h1>
        <p className="card-sub">
          {result.connected
            ? `${result.total} ürün listeleniyor`
            : "Sonuçlar yüklenemedi; bağlantı durumunda uydurma ürün gösterilmez."}
        </p>
      </div>

      <SearchFilters basePath="/arama" q={q} kategori={kategori} sirala={sirala} categories={categories} />

      {result.items.length > 0 ? (
        <>
          <div className="product-grid">
            {result.items.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                favoriteIds={favoriteIds}
                priority={index < 4}
              />
            ))}
          </div>
          <Pagination
            basePath="/arama"
            page={result.page}
            pageCount={result.pageCount}
            params={{ ...(q ? { q } : {}), ...(kategori ? { kategori } : {}), ...(sirala !== "yeni" ? { sirala } : {}) }}
          />
        </>
      ) : (
        <EmptyState
          icon={q ? <IconSearch size={26} /> : <IconPackage size={26} />}
          title={result.connected ? "Eşleşen ürün bulunamadı" : "Sonuçlar yüklenemedi"}
          description={
            result.connected
              ? "Farklı bir arama terimi deneyebilir veya kategori filtresini kaldırabilirsin."
              : "Bağlantı kurulamadı. Birkaç saniye sonra tekrar deneyin."
          }
          actionLabel="Tüm ürünlere dön"
          actionHref="/arama"
        />
      )}
    </main>
  );
}
