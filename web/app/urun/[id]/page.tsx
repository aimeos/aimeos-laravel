import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFavoriteIds, getSimilarProducts, getSessionUser, getProductById } from "@/lib/data";
import { formatDate, formatPrice, publicImageUrl, stockLabel } from "@/lib/utils";
import ProductCard from "@/components/product-card";
import ProductGallery from "@/components/product-gallery";
import FavoriteButton from "@/components/favorite-button";
import ReportButton from "@/components/report-button";
import {
  IconBadgeCheck,
  IconChevronRight,
  IconPackage,
  IconStore,
} from "@/components/icons";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Ürün bulunamadı" };

  const description =
    product.description?.slice(0, 158).trim() ||
    `${product.name} — ${formatPrice(product.price)}. ${product.stores?.name ?? ""} mağazasında.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/urun/${product.id}` },
    openGraph: { title: product.name, description, type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const [user, similar] = await Promise.all([
    getSessionUser(),
    getSimilarProducts(product),
  ]);
  const favoriteIds = user ? await getFavoriteIds(user.id) : new Set<string>();

  const images = [...(product.product_images ?? [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((img) => ({
      src: publicImageUrl(img.storage_path) ?? "",
      alt: img.alt_text || product.name,
    }))
    .filter((img) => img.src);

  const stock = stockLabel(product.stock);
  const hasDiscount =
    product.compare_at_price != null && Number(product.compare_at_price) > Number(product.price);
  const attributes = (product.attributes ?? null) as Record<string, string> | null;
  const specEntries = attributes ? Object.entries(attributes).filter(([k, v]) => k && v) : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    sku: product.id,
    brand: product.stores ? { "@type": "Brand", name: product.stores.name } : undefined,
    offers: {
      "@type": "Offer",
      price: Number(product.price),
      priceCurrency: "TRY",
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `/urun/${product.id}`,
    },
  };

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav className="breadcrumb" aria-label="Sayfa yolu">
        <Link href="/">Ana sayfa</Link>
        <IconChevronRight size={13} />
        <Link href={`/kategori/${product.categories?.slug ?? "diger"}`}>
          {product.categories?.name ?? "Ürünler"}
        </Link>
        <IconChevronRight size={13} />
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="pdp">
        <ProductGallery images={images} productName={product.name} />

        <div className="pdp-info">
          <div className="pdp-store-line">
            {product.stores?.slug && (
              <Link href={`/magaza/${product.stores.slug}`} className="badge badge-ok">
                <IconStore size={13} /> {product.stores.name}
              </Link>
            )}
            {product.status === "active" && product.stock > 0 && (
              <span className="badge badge-off">Yayında</span>
            )}
          </div>

          <h1 className="pdp-title">{product.name}</h1>

          <div className="row" style={{ gap: 14 }}>
            <FavoriteButton
              productId={product.id}
              initialFavorite={favoriteIds.has(product.id)}
            />
            <span className="small muted">
              {product.created_at ? `Eklenme: ${formatDate(product.created_at)}` : ""}
            </span>
          </div>

          <div className="pdp-price-box">
            <div className="row" style={{ alignItems: "baseline", gap: 12 }}>
              <span className="pdp-price">{formatPrice(product.price)}</span>
              {hasDiscount && (
                <>
                  <span className="pdp-compare">{formatPrice(product.compare_at_price)}</span>
                  <span className="badge badge-danger">
                    %{Math.round(
                      (1 - Number(product.price) / Number(product.compare_at_price)) * 100
                    )} indirim
                  </span>
                </>
              )}
            </div>

            <div
              className={`pdp-stock ${
                stock.tone === "ok" ? "stock-ok" : stock.tone === "low" ? "stock-low" : "stock-out"
              }`}
            >
              <IconPackage size={17} />
              {stock.text}
              {product.stock > 0 && <span className="muted" style={{ fontWeight: 500 }}>· {product.stock} adet stokta</span>}
            </div>

            <p className="small muted">
              Vergiler dahildir. Ödeme entegrasyonu bağlanana kadar sipariş adımı işletilmez; stok ve
              fiyat bilgisi mağaza tarafından güncellenir.
            </p>
          </div>

          {product.stores && (
            <Link href={`/magaza/${product.stores.slug}`} className="pdp-store-card">
              <span className="store-logo">
                {product.stores.name.charAt(0).toLocaleUpperCase("tr-TR")}
              </span>
              <span className="grow">
                <strong style={{ display: "block", fontSize: 15.5 }}>{product.stores.name}</strong>
                <span className="small muted">Mağazayı incele ve diğer ürünleri gör</span>
              </span>
              <IconBadgeCheck size={20} style={{ color: "var(--green-600)" }} />
            </Link>
          )}

          <div className="card card-pad">
            <h2 className="card-title">Ürün açıklaması</h2>
            <p className="prose mt-2">
              {product.description?.trim() ||
                "Bu ürün için satıcı tarafından açıklama girilmemiştir."}
            </p>
          </div>

          <div className="card card-pad">
            <div className="row-between mb-2">
              <h2 className="card-title" style={{ marginBottom: 0 }}>
                Ürün özellikleri
              </h2>
              <ReportButton targetType="product" targetId={product.id} />
            </div>
            {specEntries.length > 0 ? (
              <table className="spec-table">
                <tbody>
                  {specEntries.map(([key, value]) => (
                    <tr key={key}>
                      <th scope="row">{key}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="small muted">Satıcı bu ürün için özellik tablosu girmemiş.</p>
            )}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="section-tight" style={{ paddingTop: 48 }}>
          <div className="section-head">
            <div>
              <span className="kicker">Benzer ürünler</span>
              <h2 style={{ fontSize: 24 }}>Bunları da inceleyebilirsin</h2>
            </div>
            <Link href={`/kategori/${product.categories?.slug ?? "diger"}`} className="section-link">
              Kategoride tümü <IconChevronRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} favoriteIds={favoriteIds} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
