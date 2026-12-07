import { requirePanelStore } from "@/lib/panel";
import { getStoreOrders, getStoreSalesStats } from "@/lib/data";
import { formatPrice, formatShortDate } from "@/lib/utils";
import EmptyState from "@/components/empty-state";
import { IconClipboard, IconInfo } from "@/components/icons";

export const metadata = { title: "Siparişler", alternates: { canonical: "/panel/siparisler" } };

const statusLabels: Record<string, { text: string; cls: string }> = {
  pending: { text: "Bekliyor", cls: "badge-pending" },
  confirmed: { text: "Onaylandı", cls: "badge-ok" },
  processing: { text: "Hazırlanıyor", cls: "badge-ok" },
  shipped: { text: "Kargoda", cls: "badge-ok" },
  delivered: { text: "Teslim edildi", cls: "badge-ok" },
  cancelled: { text: "İptal", cls: "badge-off" },
  refunded: { text: "İade edildi", cls: "badge-off" },
};

export default async function SellerOrdersPage() {
  const { store } = await requirePanelStore();
  const [orders, stats] = await Promise.all([
    getStoreOrders(store.id),
    getStoreSalesStats(store.id),
  ]);

  if (orders.length === 0) {
    return (
      <div className="stack" style={{ gap: 16 }}>
        <EmptyState
          icon={<IconClipboard size={26} />}
          title="Henüz sipariş yok"
          description="Ödeme entegrasyonu bağlanana kadar sipariş oluşmaz. Aktif olduğunda ürünlerine ait siparişler burada listelenir."
        />
        <div className="notice" role="note">
          <IconInfo size={15} style={{ verticalAlign: "-3px", marginRight: 6 }} />
          Tamamlanmamış sipariş süreçleri çalışıyormuş gibi gösterilmez.
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat-card">
          <span className="stat-label">Satılan adet</span>
          <span className="stat-value">{stats?.itemcount ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Sipariş sayısı</span>
          <span className="stat-value">{stats?.orderCount ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Satış tutarı</span>
          <span className="stat-value" style={{ fontSize: 22 }}>
            {formatPrice(stats?.revenue ?? 0)}
          </span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Sipariş</th>
              <th>Ürün</th>
              <th>Adet</th>
              <th>Birim fiyat</th>
              <th>Tarih</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((item) => {
              const status = item.orders
                ? (statusLabels[item.orders.status] ?? { text: item.orders.status, cls: "badge-off" })
                : { text: "—", cls: "badge-off" };
              return (
                <tr key={item.id}>
                  <td className="cell-title">{item.orders?.order_number ?? "—"}</td>
                  <td>{item.product_name}</td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.unit_price)}</td>
                  <td>{formatShortDate(item.created_at)}</td>
                  <td>
                    <span className={`badge ${status.cls}`}>{status.text}</span>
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
