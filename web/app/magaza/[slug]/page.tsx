import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getFavoriteIds,
  getSessionUser,
  getSetting,
  getStoreBySlug,
  getStoreImages,
  getStoreProducts,
} from "@/lib/data";
import { formatDate, publicImageUrl, storeStatusLabel } from "@/lib/utils";
import ProductCard from "@/components/product-card";
import EmptyState from "@/components/empty-state";
import Pagination from "@/components/pagination";
import ReportButton from "@/components/report-button";
import {
  IconBadgeCheck,
  IconChevronRight,
  IconImage,
  IconPackage,
  IconStore,
} from "@/components/icons";
import Image from "next/image";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sayfa?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);
  if (!store) return { title: "Mağaza bulunamadı" };
  const description =
    store.description?.slice(0, 158).trim() || `${store.name} mağazasının SHOPARA vitrini.`;
  return {
    title: `${store.name} — mağaza vitrini`,
    description,
    alternates: { canonical: `/magaza/${slug}` },
    openGraph: { title: store.name, description, type: "website" },
  };
}

export default async function StoreVitrinPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

  const store = await getStoreBySlug(slug);
  if (!store) notFound();

  const sayfa = Math.max(1, Number.parseInt(sp.sayfa ?? "1", 10) || 1);
  const [products, images, user, announcement] = await Promise.all([
    getStoreProducts(store.id, sayfa),
    getStoreImages(store.id),
    getSessionUser(),
    getSetting("announcement"),
  ]);
  const favoriteIds = user ? await getFavoriteIds(user.id) : new Set<string>();

  const status = storeStatusLabel(store.status);
  const logo = publicImageUrl(store.logo_url);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: store.name,
    description: store.description ?? undefined,
    address: store.address
      ? {
          "@type": "PostalAddress",
          streetAddress: store.address,
          addressLocality: store.city ?? undefined,
          addressCountry: "TR",
        }
      : undefined,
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
        <Link href="/arama">Mağazalar</Link>
        <IconChevronRight size={13} />
        <span aria-current="page">{store.name}</span>
      </nav>

      <section className="store-hero">
        <span className="store-logo">
          {logo ? (
            <Image src={logo} alt={`${store.name} logosu`} width={84} height={84} style={{ objectFit: "cover" }} />
          ) : (
            store.name.charAt(0).toLocaleUpperCase("tr-TR")
          )}
        </span>
        <div className="grow" style={{ minWidth: 260 }}>
          <div className="row" style={{ gap: 10, marginBottom: 6 }}>
            <span
              className={`badge ${
                status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
              }`}
              style={store.status === "active" ? { background: "rgba(255,255,255,.16)", color: "#eaf6ef", borderColor: "rgba(255,255,255,.3)" } : undefined}
            >
              {status.text}
            </span>
            <span className="tiny" style={{ color: "#a9c6b6" }}>
              Başvuru: {formatDate(store.created_at)}
            </span>
          </div>
          <h1>{store.name}</h1>
          <p>{store.description || "Bu mağaza için açıklama girilmemiştir."}</p>
          <div className="row mt-2" style={{ gap: 14, color: "#cde7d9", fontSize: 13 }}>
            {store.city && (
              <span>
                <IconStore size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                {store.city}
              </span>
            )}
            <span>
              <IconPackage size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
              {products.total} ürün
            </span>
            {store.status === "active" && (
              <span>
                <IconBadgeCheck size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                Onaylı satıcı
              </span>
            )}
          </div>
        </div>
      </section>

      {images.length > 0 && (
        <section className="section-tight" aria-label="Mağaza görselleri">
          <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
            {images.slice(0, 6).map((image) => {
              const src = publicImageUrl(image.storage_path);
              if (!src) return null;
              return (
                <span
                  key={image.id}
                  style={{
                    position: "relative",
                    width: 160,
                    height: 110,
                    borderRadius: 12,
                    overflow: "hidden",
                    border: "1px solid var(--line)",
                    display: "block",
                  }}
                >
                  <Image src={src} alt="Mağaza görseli" fill sizes="160px" style={{ objectFit: "cover" }} />
                </span>
              );
            })}
          </div>
        </section>
      )}

      <section className="section-tight">
        <div className="section-head">
          <div>
            <span className="kicker">Mağaza ürünleri</span>
            <h2 style={{ fontSize: 24 }}>{store.name} vitrini</h2>
            <p>{products.total} ürün listeleniyor.</p>
          </div>
          <ReportButton targetType="store" targetId={store.id} />
        </div>

        {products.items.length > 0 ? (
          <>
            <div className="product-grid">
              {products.items.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  favoriteIds={favoriteIds}
                  priority={index < 4}
                />
              ))}
            </div>
            <Pagination basePath={`/magaza/${store.slug}`} page={sayfa} pageCount={products.pageCount} />
          </>
        ) : (
          <EmptyState
            icon={<IconImage size={26} />}
            title="Bu mağazada henüz ürün yok"
            description="Mağaza sahibi ürün eklediğinde burada listelenecek."
            actionLabel="Diğer ürünleri gör"
            actionHref="/arama"
          />
        )}
      </section>

      {announcement && (
        <div className="notice mt-3" role="note">
          {announcement}
        </div>
      )}
    </main>
  );
}
