import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser, getUserStores } from "@/lib/data";
import { formatDate, storeStatusLabel } from "@/lib/utils";
import StoreApplyForm from "@/components/store-apply-form";
import { IconBadgeCheck, IconCheck, IconClipboard, IconStore, IconUsers } from "@/components/icons";

export const metadata: Metadata = {
  title: "Mağaza aç — satıcı başvurusu",
  description:
    "SHOPARA'da ücretsiz mağaza başvurusu yap. Başvurun incelenir, onaylanan mağazan ürünlerini sergilemeye başlar.",
  alternates: { canonical: "/magaza" },
};

const steps = [
  {
    icon: <IconClipboard size={20} />,
    title: "Başvurunu oluştur",
    text: "Mağaza adı, açıklama, iletişim ve adres bilgilerini doldur.",
  },
  {
    icon: <IconUsers size={20} />,
    title: "Yönetim inceler",
    text: "Başvurun incelenir; eksik bilgi varsa iletişim kanalından dönüş yapılır.",
  },
  {
    icon: <IconBadgeCheck size={20} />,
    title: "Onaylanır ve yayına girer",
    text: "Onaylanan mağaza ürün eklemeye başlar, vitrinde yer alır.",
  },
];

export default async function StorePage() {
  const user = await getSessionUser();
  const stores = user ? await getUserStores(user.id) : [];

  return (
    <main>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="hero-eyebrow">Satıcı ol</span>
            <h1>
              Mağazanı aç,
              <br />
              <em>ürünlerini sergile.</em>
            </h1>
            <p className="hero-lead">
              SHOPARA mağaza başvurusu ücretsizdir. Başvurun yönetim tarafından incelenir; onaylanan
              mağazalar satışa başlayabilir.
            </p>
            <div className="hero-actions">
              <a href="#basvuru" className="btn btn-primary btn-lg">
                Başvuruya başla
              </a>
              <Link href="/panel" className="btn btn-light btn-lg">
                Satıcı paneli
              </Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="hero-tile t3">
              <span className="hero-card-art">
                <IconStore size={54} />
              </span>
              <span className="hero-card-body">
                <span className="line-a" />
                <span className="line-b" />
                <span className="price-tag">Ücretsiz başvuru</span>
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Nasıl çalışır</span>
              <h2>Üç adımda mağazan yayında</h2>
            </div>
          </div>
          <div className="trust-grid">
            {steps.map((step, index) => (
              <div className="trust-card" key={step.title}>
                <span className="trust-icon" aria-hidden="true">
                  {step.icon}
                </span>
                <strong>
                  {index + 1}. {step.title}
                </strong>
                <p>{step.text}</p>
              </div>
            ))}
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                <IconCheck size={22} />
              </span>
              <strong>Onay olmadan satış yok</strong>
              <p>
                Bekleyen veya reddedilen başvurular ürün ekleyemez ve satış yapamaz. Durum her zaman
                panelinde görünür.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="basvuru">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Başvuru</span>
              <h2>{user ? "Bilgilerini doldur" : "Hesabınla başvur"}</h2>
              <p>
                {user
                  ? "Başvurun yönetim kuyruğuna düşer ve incelenir."
                  : "Başvuru oluşturmak için ücretsiz bir hesap gerekir."}
              </p>
            </div>
          </div>

          <div className="apply-grid">
            {user ? <StoreApplyForm /> : (
              <div className="card card-pad">
                <h2 className="card-title">Ücretsiz hesap oluştur</h2>
                <p className="card-sub mt-1">
                  Mağaza başvurusu, ürün yönetimi ve satış istatistikleri hesabına bağlıdır.
                </p>
                <div className="form-actions mt-3">
                  <Link href="/kayit" className="btn btn-primary btn-lg">
                    Kayıt ol
                  </Link>
                  <Link href={`/giris?next=${encodeURIComponent("/magaza")}`} className="btn btn-outline btn-lg">
                    Giriş yap
                  </Link>
                </div>
              </div>
            )}

            <aside className="card card-pad">
              <h2 className="card-title">Başvuru durumun</h2>
              {stores.length === 0 ? (
                <p className="small muted mt-2">
                  Henüz başvurun yok. Formu doldurduğunuzda burada durumunu göreceksin.
                </p>
              ) : (
                <div className="stack mt-2" style={{ gap: 12 }}>
                  {stores.map((store) => {
                    const status = storeStatusLabel(store.status);
                    return (
                      <div key={store.id} className="row-between" style={{ borderBottom: "1px solid var(--line-soft)", paddingBottom: 12 }}>
                        <span>
                          <strong style={{ display: "block", fontSize: 14.5 }}>{store.name}</strong>
                          <span className="tiny muted">Başvuru: {formatDate(store.created_at)}</span>
                        </span>
                        <span
                          className={`badge ${
                            status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
                          }`}
                        >
                          {status.text}
                        </span>
                      </div>
                    );
                  })}
                  <Link href="/hesabim/magazalarim" className="section-link">
                    Tümünü gör <IconCheck size={14} />
                  </Link>
                </div>
              )}

              <hr className="divider" />

              <p className="tiny muted">
                Not: SHOPARA ödeme entegrasyonu henüz bağlanmamıştır. Onaylı mağazalar ürün ve stok
                yönetimi yapabilir; sipariş/ödeme adımı şu anda işletilmez.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
