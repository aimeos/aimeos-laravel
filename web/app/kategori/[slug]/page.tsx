import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategories,
  getCategoryBySlug,
  getFavoriteIds,
  getSessionUser,
  searchProducts,
} from "@/lib/data";
import ProductCard from "@/components/product-card";
import SearchFilters from "@/components/search-filters";
import EmptyState from "@/components/empty-state";
import Pagination from "@/components/pagination";
import { IconPackage } from "@/components/icons";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sirala?: string; sayfa?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Kategori bulunamadı" };
  return {
    title: `${category.name} — kategorisinde ürünler`,
    description: `${category.name} kategorisindeki fiyatları, stok ve mağaza bilgileriyle keşfet.`,
    alternates: { canonical: `/kategori/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const sirala = (["yeni", "fiyat-artan", "fiyat-azalan"] as string[]).includes(sp.sirala ?? "")
    ? (sp.sirala as "yeni" | "fiyat-artan" | "fiyat-azalan")
    : "yeni";
  const sayfa = Math.max(1, Number.parseInt(sp.sayfa ?? "1", 10) || 1);

  const [result, categoriesResult, user] = await Promise.all([
    searchProducts({ kategori: slug, sirala, sayfa }),
    getCategories(),
    getSessionUser(),
  ]);
  const favoriteIds = user ? await getFavoriteIds(user.id) : new Set<string>();

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <nav className="breadcrumb" aria-label="Sayfa yolu">
        <Link href="/">Ana sayfa</Link>
        <span aria-hidden="true">/</span>
        <Link href="/arama">Kategoriler</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{category.name}</span>
      </nav>

      <div className="page-head" style={{ paddingTop: 0 }}>
        <span className="kicker">Kategori</span>
        <h1>{category.name}</h1>
        <p className="card-sub">
          {result.connected
            ? `${result.total} ürün listeleniyor`
            : "Bu kategorideki ürünler şu anda yüklenemiyor."}
        </p>
      </div>

      <SearchFilters
        basePath={`/kategori/${slug}`}
        sirala={sirala}
        categories={categoriesResult.items}
        showSearch={false}
      />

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
            basePath={`/kategori/${slug}`}
            page={result.page}
            pageCount={result.pageCount}
            params={sirala !== "yeni" ? { sirala } : {}}
          />
        </>
      ) : (
        <EmptyState
          icon={<IconPackage size={26} />}
          title="Bu kategoride ürün yok"
          description="Kategoriye henüz ürün eklenmedi. Yeni ürünler eklendiğinde burada listelenecek."
          actionLabel="Diğer kategorileri gör"
          actionHref="/arama"
        />
      )}
    </main>
  );
}
