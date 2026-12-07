import { getFavorites, getSessionUser } from "@/lib/data";
import ProductCard from "@/components/product-card";
import EmptyState from "@/components/empty-state";
import { IconHeart } from "@/components/icons";

export const metadata = {
  title: "Favorilerim",
  alternates: { canonical: "/hesabim/favoriler" },
};

export default async function FavoritesPage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const favorites = await getFavorites(user.id);
  const favoriteIds = new Set(favorites.map((f) => f.product_id));
  const products = favorites
    .map((f) => f.products)
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.status === "active"));

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<IconHeart size={26} />}
        title="Favori listen boş"
        description="Beğendiğin ürünlerin kalp simgesine dokun; hepsi burada biriksin."
        actionLabel="Ürünleri keşfet"
        actionHref="/arama"
      />
    );
  }

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Favorilerim</h2>
        <p className="card-sub">{products.length} ürün kayıtlı.</p>
      </div>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} favoriteIds={favoriteIds} />
        ))}
      </div>
    </div>
  );
}
