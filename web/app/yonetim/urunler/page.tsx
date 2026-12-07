import { getAllProducts } from "@/lib/data";
import { formatPrice, productStatusLabel } from "@/lib/utils";
import ProductRowActions from "@/components/product-row-actions";
import EmptyState from "@/components/empty-state";
import { IconPackage } from "@/components/icons";

export const metadata = { title: "Ürün yönetimi", alternates: { canonical: "/yonetim/urunler" } };

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<IconPackage size={26} />}
        title="Ürün yok"
        description="Platformda kayıtlı ürün bulunamadığında bu alan boş görünür."
      />
    );
  }

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Ürünler</h2>
        <p className="card-sub">{products.length} ürün kayıtlı.</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Ürün</th>
              <th>Mağaza</th>
              <th>Fiyat</th>
              <th>Stok</th>
              <th>Durum</th>
              <th style={{ textAlign: "right" }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const status = productStatusLabel(product.status);
              return (
                <tr key={product.id}>
                  <td className="cell-title">{product.name}</td>
                  <td>{product.stores?.name ?? "—"}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span
                      className={`badge ${
                        status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
                      }`}
                    >
                      {status.text}
                    </span>
                  </td>
                  <td>
                    <ProductRowActions productId={product.id} status={product.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
