import Link from "next/link";
import { requirePanelStore } from "@/lib/panel";
import { formatDate, storeStatusLabel } from "@/lib/utils";
import StoreSettingsForm from "@/components/store-settings-form";
import { IconInfo } from "@/components/icons";

export const metadata = { title: "Mağaza bilgileri", alternates: { canonical: "/panel/magaza" } };

export default async function StoreInfoPage() {
  const { store } = await requirePanelStore();
  const status = storeStatusLabel(store.status);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="card card-pad">
        <div className="row-between">
          <div>
            <h2 className="card-title">Başvuru durumu</h2>
            <p className="card-sub">Başvuru tarihi: {formatDate(store.created_at)}</p>
          </div>
          <span
            className={`badge ${
              status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
            }`}
          >
            {status.text}
          </span>
        </div>
        <p className="small muted mt-2">
          {store.status === "active"
            ? "Mağazan onaylı. Ürün ekleyebilir ve yayınlayabilirsin."
            : store.status === "pending"
              ? "Başvurun inceleniyor. Onaylanana kadar ürünlerin yayınlanmaz."
              : "Mağazan askıya alındı. Bilgi için yönetimle iletişime geç."}
        </p>
        {store.review_note && (
          <div className="notice notice-warning mt-2" role="note">
            <IconInfo size={15} style={{ verticalAlign: "-3px", marginRight: 6 }} />
            Yönetim notu: {store.review_note}
          </div>
        )}
        <div className="mt-2">
          <Link href={`/magaza/${store.slug}`} className="section-link">
            Vitrin sayfanı görüntüle
          </Link>
        </div>
      </div>

      <StoreSettingsForm store={store} />
    </div>
  );
}
