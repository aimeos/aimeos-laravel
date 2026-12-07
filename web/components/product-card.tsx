import Link from "next/link";
import Image from "next/image";
import type { ProductWithRelations } from "@/lib/types";
import { formatPrice, publicImageUrl, stockLabel } from "@/lib/utils";
import { IconPackage, IconStore } from "./icons";
import FavoriteButton from "./favorite-button";

interface Props {
  product: ProductWithRelations;
  favoriteIds?: Set<string>;
  showFavorite?: boolean;
  priority?: boolean;
  badge?: string;
}

function firstImage(product: ProductWithRelations): string | null {
  const images = [...(product.product_images ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0)
  );
  return publicImageUrl(images[0]?.storage_path);
}

/** Ürün kartı — fotoğraf, ad, fiyat, mağaza, favori ve detay bağlantısı. */
export default function ProductCard({ product, favoriteIds, showFavorite = true, priority = false, badge }: Props) {
  const image = firstImage(product);
  const stock = stockLabel(product.stock);
  const hasDiscount =
    product.compare_at_price != null && Number(product.compare_at_price) > Number(product.price);
  const storeName = product.stores?.name ?? "Mağaza bilgisi yok";

  return (
    <article className="product-card">
      <div className="product-media">
        <Link
          href={`/urun/${product.id}`}
          tabIndex={-1}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, zIndex: 1 }}
        >
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 720px) 50vw, (max-width: 1080px) 33vw, 25vw"
              priority={priority}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <span className="media-placeholder">
              <IconPackage size={44} />
            </span>
          )}
        </Link>

        {(badge || hasDiscount) && (
          <span className="product-badge-row">
            {badge && <span className="badge badge-solid">{badge}</span>}
            {hasDiscount && !badge && <span className="badge badge-danger">İndirim</span>}
          </span>
        )}

        {showFavorite && (
          <span style={{ position: "absolute", top: 10, right: 10, zIndex: 3 }}>
            <FavoriteButton productId={product.id} initialFavorite={favoriteIds?.has(product.id) ?? false} />
          </span>
        )}
      </div>

      <div className="product-body">
        <Link
          href={product.stores?.slug ? `/magaza/${product.stores.slug}` : "/arama"}
          className="product-store"
        >
          <IconStore size={13} />
          {storeName}
        </Link>
        <Link href={`/urun/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {hasDiscount && <span className="product-compare">{formatPrice(product.compare_at_price)}</span>}
        </div>
        <span
          className={`product-stock-line ${
            stock.tone === "ok" ? "stock-ok" : stock.tone === "low" ? "stock-low" : "stock-out"
          }`}
        >
          {stock.text}
        </span>
      </div>
    </article>
  );
}
