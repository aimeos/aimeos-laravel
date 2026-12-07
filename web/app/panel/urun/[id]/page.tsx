import { notFound } from "next/navigation";
import { requirePanelStore } from "@/lib/panel";
import { getCategories, getOwnedProduct } from "@/lib/data";
import ProductForm from "@/components/product-form";

export const metadata = { title: "Ürün düzenle", alternates: { canonical: "/panel/urun" } };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const { store } = await requirePanelStore();
  const owned = await getOwnedProduct(id);

  // Yalnızca kendi mağazasının ürünleri düzenlenebilir (RLS + sahiplik).
  if (!owned || owned.product.store_id !== store.id) notFound();

  const { items: categories } = await getCategories();

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Ürünü düzenle</h2>
        <p className="card-sub">{owned.product.name}</p>
      </div>
      <ProductForm storeId={store.id} categories={categories} initial={owned} />
    </div>
  );
}
