import Link from "next/link";
import { getOrders, getSessionUser } from "@/lib/data";
import { formatPrice, formatShortDate } from "@/lib/utils";
import EmptyState from "@/components/empty-state";
import { IconClipboard, IconInfo } from "@/components/icons";

export const metadata = {
  title: "Siparişlerim",
  alternates: { canonical: "/hesabim/siparisler" },
};

const statusLabels: Record<string, { text: string; cls: string }> = {
  pending: { text: "Bekliyor", cls: "badge-pending" },
  confirmed: { text: "Onaylandı", cls: "badge-ok" },
  processing: { text: "Hazırlanıyor", cls: "badge-ok" },
  shipped: { text: "Kargoda", cls: "badge-ok" },
  delivered: { text: "Teslim edildi", cls: "badge-ok" },
  cancelled: { text: "İptal", cls: "badge-off" },
  refunded: { text: "İade edildi", cls: "badge-off" },
};

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const orders = await getOrders(user.id);

  if (orders.length === 0) {
    return (
      <div className="stack" style={{ gap: 16 }}>
        <EmptyState
          icon={<IconClipboard size={26} />}
          title="Henüz siparişin yok"
          description="Ödeme entegrasyonu bağlanana kadar sipariş oluşturulmaz. Aktif olduğunda siparişlerin burada listelenecek."
          actionLabel="Ürünleri incele"
          actionHref="/arama"
        />
        <div className="notice" role="note">
          <IconInfo size={15} style={{ verticalAlign: "-3px", marginRight: 6 }} />
          Tamamlanmamış ödeme veya sipariş süreçleri çalışıyormuş gibi gösterilmez.
        </div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Siparişlerim</h2>
        <p className="card-sub">{orders.length} sipariş kaydı.</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Sipariş no</th>
              <th>Tarih</th>
              <th>Durum</th>
              <th>Ödeme</th>
              <th style={{ textAlign: "right" }}>Tutar</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const status = statusLabels[order.status] ?? { text: order.status, cls: "badge-off" };
              return (
                <tr key={order.id}>
                  <td className="cell-title">{order.order_number}</td>
                  <td>{formatShortDate(order.created_at)}</td>
                  <td>
                    <span className={`badge ${status.cls}`}>{status.text}</span>
                  </td>
                  <td>
                    <span className="badge badge-off">
                      {order.payment_status === "paid" ? "Ödendi" : "Ödenmedi"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>{formatPrice(order.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Link href="/arama" className="section-link">
        Alışverişe devam et
      </Link>
    </div>
  );
}
