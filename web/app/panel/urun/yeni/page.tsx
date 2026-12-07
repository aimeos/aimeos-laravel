import { requirePanelStore } from "@/lib/panel";
import { getCategories } from "@/lib/data";
import ProductForm from "@/components/product-form";

export const metadata = { title: "Ürün ekle", alternates: { canonical: "/panel/urun/yeni" } };

export default async function NewProductPage() {
  const { store } = await requirePanelStore();
  const { items: categories } = await getCategories();

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Yeni ürün ekle</h2>
        <p className="card-sub">
          {store.status === "active"
            ? "Ürünün onaydan sonra yayına alınmak üzere kaydedilir."
            : "Mağazan onay bekliyor; ürün taslak olarak kaydedilir, onay sonrası yayına alınır."}
        </p>
      </div>
      <ProductForm storeId={store.id} categories={categories} />
    </div>
  );
}
