import Link from "next/link";
import { getSessionUser, getUserStores } from "@/lib/data";
import { formatDate, storeStatusLabel } from "@/lib/utils";
import EmptyState from "@/components/empty-state";
import { IconArrowRight, IconPlus, IconStore } from "@/components/icons";

export const metadata = {
  title: "Mağazalarım",
  alternates: { canonical: "/hesabim/magazalarim" },
};

export default async function MyStoresPage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const stores = await getUserStores(user.id);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row-between">
        <div>
          <h2 className="card-title">Mağazalarım</h2>
          <p className="card-sub">Başvuruların ve onay durumların.</p>
        </div>
        <Link href="/magaza" className="btn btn-primary btn-sm">
          <IconPlus size={16} /> Yeni başvuru
        </Link>
      </div>

      {stores.length === 0 ? (
        <EmptyState
          icon={<IconStore size={26} />}
          title="Henüz mağaza başvurun yok"
          description="Ücretsiz mağaza başvurusu oluştur; inceleme sonucunda onaylanan mağazan satışa başlasın."
          actionLabel="Mağaza başvurusu yap"
          actionHref="/magaza"
        />
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          {stores.map((store) => {
            const status = storeStatusLabel(store.status);
            return (
              <div key={store.id} className="card card-pad" style={{ padding: 20 }}>
                <div className="row-between">
                  <div className="row" style={{ gap: 14 }}>
                    <span className="store-logo" style={{ width: 48, height: 48, fontSize: 19 }}>
                      {store.name.charAt(0).toLocaleUpperCase("tr-TR")}
                    </span>
                    <span>
                      <strong style={{ display: "block", fontSize: 15.5 }}>{store.name}</strong>
                      <span className="tiny muted">
                        /{store.slug} · Başvuru: {formatDate(store.created_at)}
                      </span>
                    </span>
                  </div>
                  <div className="row" style={{ gap: 10 }}>
                    <span
                      className={`badge ${
                        status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
                      }`}
                    >
                      {status.text}
                    </span>
                    {store.status === "active" ? (
                      <Link href="/panel" className="btn btn-primary btn-sm">
                        Yönet <IconArrowRight size={15} />
                      </Link>
                    ) : (
                      <Link href={`/magaza/${store.slug}`} className="btn btn-outline btn-sm">
                        Önizle
                      </Link>
                    )}
                  </div>
                </div>
                {store.review_note && (
                  <p className="small mt-2" style={{ color: "var(--warning)" }}>
                    Yönetim notu: {store.review_note}
                  </p>
                )}
                {store.status === "pending" && (
                  <p className="tiny muted mt-2">
                    Başvurun inceleme kuyruğunda. Onaylanana kadar ürün eklenemez ve satış yapılamaz.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
