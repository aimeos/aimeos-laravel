import Link from "next/link";
import { requirePanelStore } from "@/lib/panel";
import { getStoreProductsForOwner } from "@/lib/data";
import { formatPrice, productStatusLabel } from "@/lib/utils";
import ProductRowActions from "@/components/product-row-actions";
import EmptyState from "@/components/empty-state";
import { IconPackage, IconPlus } from "@/components/icons";

export const metadata = { title: "Ürünlerim", alternates: { canonical: "/panel/urunler" } };

export default async function MyProductsPage() {
  const { store } = await requirePanelStore();
  const products = await getStoreProductsForOwner(store.id);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row-between">
        <div>
          <h2 className="card-title">Ürünlerim</h2>
          <p className="card-sub">{products.length} ürün kayıtlı.</p>
        </div>
        <Link href="/panel/urun/yeni" className="btn btn-primary btn-sm">
          <IconPlus size={16} /> Yeni ürün
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<IconPackage size={26} />}
          title="Henüz ürünün yok"
          description="İlk ürününü ekleyerek mağaza vitrinini oluşturmaya başla. Ürün adı, fiyat, stok ve görsel bilgileriyle listelenir."
          actionLabel="Ürün ekle"
          actionHref="/panel/urun/yeni"
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ürün</th>
                <th>Fiyat</th>
                <th>Stok</th>
                <th>Durum</th>
                <th>Öne çıkan</th>
                <th style={{ textAlign: "right" }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const status = productStatusLabel(product.status);
                return (
                  <tr key={product.id}>
                    <td>
                      <span className="cell-title">{product.name}</span>
                      <br />
                      <span className="tiny muted">/{product.slug}</span>
                    </td>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      <span className={product.stock === 0 ? "badge badge-danger" : product.stock <= 5 ? "badge badge-pending" : "badge badge-ok"}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
                        }`}
                      >
                        {status.text}
                      </span>
                    </td>
                    <td>{product.is_featured ? <span className="badge badge-solid">Evet</span> : <span className="muted">—</span>}</td>
                    <td>
                      <ProductRowActions productId={product.id} status={product.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
