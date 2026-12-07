import { requirePanelStore } from "@/lib/panel";
import { getStoreProductsForOwner, getStoreSalesStats } from "@/lib/data";
import { formatNumber, formatPrice, productStatusLabel } from "@/lib/utils";
import EmptyState from "@/components/empty-state";
import { IconChart, IconPackage } from "@/components/icons";

export const metadata = { title: "Satış istatistikleri", alternates: { canonical: "/panel/istatistik" } };

export default async function SalesStatsPage() {
  const { store } = await requirePanelStore();
  const [products, stats] = await Promise.all([
    getStoreProductsForOwner(store.id),
    getStoreSalesStats(store.id),
  ]);

  const activeCount = products.filter((p) => p.status === "active").length;
  const stockValue = products.reduce((sum, p) => sum + p.stock * Number(p.price), 0);

  if (!stats || stats.itemcount === 0) {
    return (
      <div className="stack" style={{ gap: 18 }}>
        <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <div className="stat-card">
            <span className="stat-label">Yayındaki ürün</span>
            <span className="stat-value">{formatNumber(activeCount)}</span>
            <span className="stat-foot">Toplam {products.length} ürün</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Stok değeri</span>
            <span className="stat-value" style={{ fontSize: 22 }}>
              {formatPrice(stockValue)}
            </span>
            <span className="stat-foot">Fiyat × stok toplamı</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Satış</span>
            <span className="stat-value">0</span>
            <span className="stat-foot">Kayıtlı satış yok</span>
          </div>
        </div>

        <EmptyState
          icon={<IconChart size={26} />}
          title="Henüz satış verisi yok"
          description="Ödeme entegrasyonu bağlandığında ve sipariş oluşmaya başladığında satış istatistiklerin burada birikir."
        />
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Satılan adet</span>
          <span className="stat-value">{formatNumber(stats.itemcount)}</span>
          <span className="stat-foot">İptal/iade hariç</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Sipariş</span>
          <span className="stat-value">{formatNumber(stats.orderCount)}</span>
          <span className="stat-foot">Benzersiz sipariş</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Satış tutarı</span>
          <span className="stat-value" style={{ fontSize: 24 }}>
            {formatPrice(stats.revenue)}
          </span>
          <span className="stat-foot">Ürün satış toplamı</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Stok değeri</span>
          <span className="stat-value" style={{ fontSize: 24 }}>
            {formatPrice(stockValue)}
          </span>
          <span className="stat-foot">Mevcut stok karşılığı</span>
        </div>
      </div>

      <div className="card card-pad">
        <div className="row-between mb-2">
          <div>
            <h2 className="card-title">Ürün portföyü</h2>
            <p className="card-sub">Satış potansiyelini gösteren ürün dağılımı.</p>
          </div>
          <IconPackage size={20} style={{ color: "var(--green-600)" }} />
        </div>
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
              {products.slice(0, 20).map((product) => {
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
      </div>
    </div>
  );
}
