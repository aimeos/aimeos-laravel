import Link from "next/link";
import { getPanelContext } from "@/lib/panel";
import {
  getStoreProductCount,
  getStoreProductsForOwner,
  getStoreSalesStats,
} from "@/lib/data";
import { formatNumber, formatPrice, productStatusLabel } from "@/lib/utils";
import {
  IconArrowRight,
  IconChart,
  IconClipboard,
  IconPackage,
  IconPlus,
  IconStore,
} from "@/components/icons";

export const metadata = { title: "Satıcı paneli", alternates: { canonical: "/panel" } };

export default async function PanelOverviewPage() {
  const { user, store } = await getPanelContext();
  if (!store) return null; // Layout durumu yönetir.

  const [products, productCount, stats] = await Promise.all([
    getStoreProductsForOwner(store.id),
    getStoreProductCount(store.id),
    getStoreSalesStats(store.id),
  ]);

  const activeCount = products.filter((p) => p.status === "active").length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const statCards = [
    {
      label: "Toplam ürün",
      value: formatNumber(productCount),
      foot: `${activeCount} ürün yayında`,
      icon: <IconPackage size={18} />,
    },
    {
      label: "Stokta azalan",
      value: formatNumber(lowStock),
      foot: outOfStock > 0 ? `${outOfStock} ürün stokta yok` : "Kritik stok yok",
      icon: <IconStore size={18} />,
    },
    {
      label: "Satılan adet",
      value: stats ? formatNumber(stats.itemcount) : "—",
      foot: stats ? `${stats.orderCount} sipariş` : "Veri yok",
      icon: <IconClipboard size={18} />,
    },
    {
      label: "Satış tutarı",
      value: stats ? formatPrice(stats.revenue) : "—",
      foot: "İptal/iade hariç",
      icon: <IconChart size={18} />,
    },
  ];

  const recent = products.slice(0, 5);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="stat-grid">
        {statCards.map((stat) => (
          <div key={stat.label} className="stat-card">
            <span className="stat-top">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-icon" aria-hidden="true">
                {stat.icon}
              </span>
            </span>
            <span className="stat-value">{stat.value}</span>
            <span className="stat-foot">{stat.foot}</span>
          </div>
        ))}
      </div>

      <div className="card card-pad">
        <div className="row-between">
          <div>
            <h2 className="card-title">Hızlı işlemler</h2>
            <p className="card-sub">Satış hazırlığını tamamla.</p>
          </div>
        </div>
        <div className="row mt-3" style={{ gap: 10 }}>
          <Link href="/panel/urun/yeni" className="btn btn-primary btn-sm">
            <IconPlus size={16} /> Ürün ekle
          </Link>
          <Link href="/panel/urunler" className="btn btn-outline btn-sm">
            Ürünlerimi yönet <IconArrowRight size={15} />
          </Link>
          <Link href="/panel/magaza" className="btn btn-outline btn-sm">
            Mağaza bilgileri <IconArrowRight size={15} />
          </Link>
          <Link href={`/magaza/${store.slug}`} className="btn btn-outline btn-sm">
            Vitrini görüntüle <IconArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="card card-pad">
        <div className="row-between mb-2">
          <div>
            <h2 className="card-title">Son ürünler</h2>
            <p className="card-sub">En son eklediğin ürünler.</p>
          </div>
          <Link href="/panel/urunler" className="section-link">
            Tümü <IconArrowRight size={15} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="notice">
            Henüz ürünün yok. İlk ürününü ekleyerek vitrinini doldurmaya başla.
            <div className="mt-2">
              <Link href="/panel/urun/yeni" className="btn btn-primary btn-sm">
                <IconPlus size={16} /> İlk ürününü ekle
              </Link>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ürün</th>
                  <th>Fiyat</th>
                  <th>Stok</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((product) => {
                  const status = productStatusLabel(product.status);
                  return (
                    <tr key={product.id}>
                      <td className="cell-title">{product.name}</td>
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="tiny muted">
        Giriş: {user.email} · Ödeme entegrasyonu bağlanmadığı için sipariş oluşumu açık değildir.
      </p>
    </div>
  );
}
