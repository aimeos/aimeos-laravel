import { getAllStores } from "@/lib/data";
import { formatDate, storeStatusLabel } from "@/lib/utils";
import StoreReviewActions from "@/components/store-review-actions";
import EmptyState from "@/components/empty-state";
import { IconStore } from "@/components/icons";

export const metadata = {
  title: "Mağaza başvuruları",
  alternates: { canonical: "/yonetim/basvurular" },
};

export default async function AdminStoresPage() {
  const stores = await getAllStores();
  const pending = stores.filter((s) => s.status === "pending");
  const others = stores.filter((s) => s.status !== "pending");

  if (stores.length === 0) {
    return (
      <EmptyState
        icon={<IconStore size={26} />}
        title="Başvuru yok"
        description="Henüz mağaza başvurusu yapılmadığında bu alan boş görünür."
      />
    );
  }

  const renderRow = (store: (typeof stores)[number]) => {
    const status = storeStatusLabel(store.status);
    return (
      <tr key={store.id}>
        <td>
          <span className="cell-title">{store.name}</span>
          <br />
          <span className="tiny muted">/{store.slug}</span>
        </td>
        <td>
          <span className="tiny muted">
            {store.contact_email ?? "—"}
            <br />
            {store.contact_phone ?? "—"}
          </span>
        </td>
        <td>
          <span className="tiny muted">
            {[store.city, store.address].filter(Boolean).join(" / ") || "—"}
          </span>
        </td>
        <td>{formatDate(store.created_at)}</td>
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
          <StoreReviewActions storeId={store.id} currentStatus={store.status} />
        </td>
      </tr>
    );
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div>
        <h2 className="card-title">Bekleyen başvurular</h2>
        <p className="card-sub">{pending.length} başvuru inceleme bekliyor.</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Mağaza</th>
              <th>İletişim</th>
              <th>Adres</th>
              <th>Başvuru tarihi</th>
              <th>Durum</th>
              <th>İnceleme</th>
            </tr>
          </thead>
          <tbody>
            {pending.length > 0 ? (
              pending.map(renderRow)
            ) : (
              <tr>
                <td colSpan={6} className="muted">
                  İnceleme bekleyen başvuru yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {others.length > 0 && (
        <>
          <div>
            <h2 className="card-title">Diğer başvurular</h2>
            <p className="card-sub">Onaylanmış ve reddedilmiş mağazalar.</p>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Mağaza</th>
                  <th>İletişim</th>
                  <th>Adres</th>
                  <th>Başvuru tarihi</th>
                  <th>Durum</th>
                  <th>İnceleme</th>
                </tr>
              </thead>
              <tbody>{others.map(renderRow)}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
