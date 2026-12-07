import Link from "next/link";
import { getCategories, getHomeData, getSettings } from "@/lib/data";
import ProductCard from "@/components/product-card";
import StoreCard from "@/components/store-card";
import EmptyState from "@/components/empty-state";
import {
  IconArrowRight,
  IconBadgeCheck,
  IconCheck,
  IconGrid,
  IconImage,
  IconInfo,
  IconLayout,
  IconLock,
  IconPackage,
  IconShieldCheck,
  IconStar,
  IconStore,
  IconTag,
} from "@/components/icons";
import type { Category } from "@/lib/types";

/** Kategoriye göre değişen, nötr ve profesyonel simgeler. */
const categoryIcons: Record<string, React.ReactNode> = {
  elektronik: <IconGrid size={22} />,
  moda: <IconTag size={22} />,
  "ev-ve-yasam": <IconLayout size={22} />,
  kozmetik: <IconStar size={22} />,
  "spor-ve-outdoor": <IconPackage size={22} />,
  "anne-ve-cocuk": <IconImage size={22} />,
  "kitap-ve-kirtasiye": <IconInfo size={22} />,
};

function CategoryTile({ category }: { category: Category }) {
  return (
    <Link href={`/kategori/${category.slug}`} className="category-card">
      <span className="category-icon" aria-hidden="true">
        {categoryIcons[category.slug] ?? <IconGrid size={22} />}
      </span>
      <span>
        <strong>{category.name}</strong>
        <span>Ürünleri incele</span>
      </span>
      <IconArrowRight size={16} className="cat-arrow" />
    </Link>
  );
}

export default async function HomePage() {
  const [home, categoriesResult, settings] = await Promise.all([
    getHomeData(),
    getCategories(),
    getSettings(["campaign_title", "campaign_text"]),
  ]);
  const categories = categoriesResult.items;

  const featured = home.featured;
  const latest = home.latest.filter((p) => !featured.some((f) => f.id === p.id));
  const stores = home.stores;

  const campaignTitle = settings.campaign_title || "Mağazanı ücretsiz aç";
  const campaignText =
    settings.campaign_text ||
    "SHOPARA'da mağaza başvurusu ve ürün yayınlama ücretsizdir. Başvurun incelenir, onaylanan mağazan ürünlerini binlerce ziyaretçiye sergilemeye başlar.";

  const hasAnyProduct = featured.length > 0 || latest.length > 0;

  return (
    <main>
      {/* ---------------- Hero ---------------- */}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="hero-eyebrow">Türkiye'nin yeni pazaryeri</span>
            <h1>
              Aradığın her şey,
              <br />
              <em>onaylı mağazalarda.</em>
            </h1>
            <p className="hero-lead">
              Binlerce ürünü tek yerde keşfet, fiyatları ve stok bilgisini anında gör. Mağazasını
              onaylatan satıcılarla güvenle buluş.
            </p>
            <div className="hero-actions">
              <Link href="/arama" className="btn btn-primary btn-lg">
                Ürünleri keşfet <IconArrowRight size={17} />
              </Link>
              <Link href="/magaza" className="btn btn-light btn-lg">
                Mağazanı aç
              </Link>
            </div>
            <div className="hero-proof">
              <div>
                <strong>Ücretsiz</strong>
                <span>Mağaza başvurusu</span>
              </div>
              <div>
                <strong>İncelenen</strong>
                <span>Mağaza başvuruları</span>
              </div>
              <div>
                <strong>Şeffaf</strong>
                <span>Fiyat ve stok bilgisi</span>
              </div>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <span className="hero-tile t1" />
            <span className="hero-tile t2" />
            <span className="hero-tile t3">
              <span className="hero-card-art">
                <IconStore size={54} />
              </span>
              <span className="hero-card-body">
                <span className="line-a" />
                <span className="line-b" />
                <span className="price-tag">SHOPARA vitrini</span>
              </span>
            </span>
            <span className="hero-badge-float hb1">
              <IconBadgeCheck size={16} /> Onaylı mağazalar
            </span>
            <span className="hero-badge-float hb2">
              <IconShieldCheck size={16} /> Güvenli hesap
            </span>
          </div>
        </div>
      </section>

      {/* ---------------- Kategoriler ---------------- */}
      <section className="section" id="kategoriler">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Kategoriler</span>
              <h2>İhtiyacın olan bölüme git</h2>
              <p>Tüm kategoriler doğrudan veritabanından güncellenir.</p>
            </div>
            <Link href="/arama" className="section-link">
              Tüm ürünler <IconArrowRight size={15} />
            </Link>
          </div>
          <div className="category-grid">
            {categories.slice(0, 8).map((cat) => (
              <CategoryTile key={cat.slug} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Öne çıkan ürünler ---------------- */}
      {featured.length > 0 && (
        <section className="section section-alt" id="urunler">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="kicker">Vitrin</span>
                <h2>Öne çıkan ürünler</h2>
                <p>Mağazalar tarafından öne çıkarılan ürünler.</p>
              </div>
              <Link href="/arama" className="section-link">
                Tümünü gör <IconArrowRight size={15} />
              </Link>
            </div>
            <div className="product-grid">
              {featured.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Yeni eklenenler ---------------- */}
      <section className={`section${featured.length > 0 ? "" : " section-alt"}`} id="yeni">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Güncel</span>
              <h2>{featured.length > 0 ? "Yeni eklenen ürünler" : "Son eklenen ürünler"}</h2>
              <p>En son yayına alınan ürünler.</p>
            </div>
            <Link href="/arama?sirala=yeni" className="section-link">
              Tümünü gör <IconArrowRight size={15} />
            </Link>
          </div>

          {latest.length > 0 ? (
            <div className="product-grid">
              {latest.slice(0, 8).map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          ) : !hasAnyProduct ? (
            <EmptyState
              icon={<IconPackage size={26} />}
              title="Vitrin yakında dolacak"
              description={
                home.connected
                  ? "Henüz yayında ürün yok. İlk satıcılar ürünlerini eklediğinde burada yer alacak."
                  : "Ürünler yükleniyor. Bağlantı kurulamadığında bu alan boş görünür; uydurma ürün gösterilmez."
              }
              actionLabel="Mağaza başvurusu yap"
              actionHref="/magaza"
            />
          ) : null}
        </div>
      </section>

      {/* ---------------- Popüler mağazalar ---------------- */}
      <section className="section section-alt" id="magazalar">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Satıcılar</span>
              <h2>Öne çıkan mağazalar</h2>
              <p>Onay almış mağazaları keşfet.</p>
            </div>
            <Link href="/magaza" className="section-link">
              Mağaza ol <IconArrowRight size={15} />
            </Link>
          </div>

          {stores.length > 0 ? (
            <div className="store-grid">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<IconStore size={26} />}
              title="Henüz onaylı mağaza yok"
              description="İlk mağaza başvuruları alınıyor. Onaylanan mağazalar bu alanda listelenecek."
              actionLabel="Mağaza başvurusu yap"
              actionHref="/magaza"
            />
          )}
        </div>
      </section>

      {/* ---------------- Kampanya ---------------- */}
      <section className="section" id="kampanya">
        <div className="container">
          <div className="campaign">
            <div>
              <span className="kicker" style={{ color: "#a7e3c6" }}>
                Kampanya
              </span>
              <h2 className="mt-1">{campaignTitle}</h2>
              <p>{campaignText}</p>
              <div className="campaign-actions">
                <Link href="/magaza" className="btn btn-light btn-lg">
                  Hemen başvur
                </Link>
                <Link href="/kayit" className="btn btn-outline btn-lg" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.4)" }}>
                  Ücretsiz hesap oluştur
                </Link>
              </div>
            </div>
            <div className="campaign-points">
              <span className="campaign-point">
                <IconCheck size={17} />
                Mağaza başvurusu ve ürün yayınlama ücretsizdir.
              </span>
              <span className="campaign-point">
                <IconCheck size={17} />
                Başvurular yönetim tarafından incelenir ve onay sonrası yayına alınır.
              </span>
              <span className="campaign-point">
                <IconCheck size={17} />
                Onaylı mağazalar ana sayfada ve arama sonuçlarında yer alır.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Güvenli alışveriş ---------------- */}
      <section className="section section-alt" id="guvenli">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Güvenli alışveriş</span>
              <h2>Neden SHOPARA?</h2>
              <p>Alışveriş deneyiminin temel ilkeleri.</p>
            </div>
          </div>

          <div className="trust-grid">
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                <IconBadgeCheck size={22} />
              </span>
              <strong>Onaylı mağaza modeli</strong>
              <p>
                Her mağaza başvurusu incelenir. Yalnızca onaylanan mağazalar satışa başlayabilir ve
                vitrinde yer alabilir.
              </p>
            </div>
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                <IconLock size={22} />
              </span>
              <strong>Korunan hesaplar</strong>
              <p>
                Giriş işlemleri e-posta doğrulaması ve güçlü şifre kurallarıyla desteklenir. Hesap
                bilgileri şifreli saklanır.
              </p>
            </div>
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                <IconInfo size={22} />
              </span>
              <strong>Şeffaf ürün bilgisi</strong>
              <p>
                Fiyat, stok durumu ve mağaza bilgisi her ürün sayfasında açıkça gösterilir; stok
                tükenen ürünler işaretlenir.
              </p>
            </div>
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                <IconShieldCheck size={22} />
              </span>
              <strong>Gizlilik önceliği</strong>
              <p>
                Hesap bilgileriniz yalnızca platform işlemleriniz için kullanılır. Açık olmayan
                mağaza ve ürün bilgileri listelenmez.
              </p>
            </div>
          </div>

          <div className="notice notice-warning mt-3" role="note">
            Ödeme entegrasyonu (sanal POS / dijital cüzdan) henüz bağlanmamıştır. Bu nedenle platformda
            sipariş ve ödeme adımı işletilmez; tamamlanmamış ödeme süreçleri çalışıyormuş gibi
            gösterilmez.
          </div>
        </div>
      </section>
    </main>
  );
}
