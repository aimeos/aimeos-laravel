import Link from "next/link";
import { getAdminStats } from "@/lib/data";
import { formatNumber } from "@/lib/utils";
import {
  IconArrowRight,
  IconFlag,
  IconPackage,
  IconStore,
  IconUsers,
} from "@/components/icons";

export const metadata = { title: "Yönetim — istatistikler", alternates: { canonical: "/yonetim" } };

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  const cards = [
    {
      label: "Kullanıcılar",
      value: stats ? formatNumber(stats.users) : "—",
      foot: "Kayıtlı profil",
      href: "/yonetim/kullanicilar",
      icon: <IconUsers size={18} />,
    },
    {
      label: "Bekleyen başvuru",
      value: stats ? formatNumber(stats.storesPending) : "—",
      foot: stats ? `Toplam ${stats.storesPending + stats.storesActive} mağaza` : "Toplam mağaza",
      href: "/yonetim/basvurular",
      icon: <IconStore size={18} />,
    },
    {
      label: "Ürünler",
      value: stats ? formatNumber(stats.products) : "—",
      foot: stats ? `${stats.productsActive} ürün yayında` : "Yayındaki ürün",
      href: "/yonetim/urunler",
      icon: <IconPackage size={18} />,
    },
    {
      label: "Açık rapor",
      value: stats ? formatNumber(stats.reportsOpen) : "—",
      foot: "İnceleme bekleyen",
      href: "/yonetim/sikayetler",
      icon: <IconFlag size={18} />,
    },
  ];

  return (
    <div className="stack" style={{ gap: 20 }}>
      {!stats && (
        <div className="notice notice-warning" role="alert">
          İstatistikler yüklenemedi. RLS kuralları veya bağlantı yapılandırmasını kontrol edin.
        </div>
      )}

      <div className="stat-grid">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="stat-card" style={{ textDecoration: "none" }}>
            <span className="stat-top">
              <span className="stat-label">{card.label}</span>
              <span className="stat-icon" aria-hidden="true">
                {card.icon}
              </span>
            </span>
            <span className="stat-value">{card.value}</span>
            <span className="stat-foot">{card.foot}</span>
          </Link>
        ))}
      </div>

      <div className="card card-pad">
        <h2 className="card-title">Yönetim görevleri</h2>
        <p className="card-sub mb-2">Sık kullanılan işlemler.</p>
        <div className="row" style={{ gap: 10 }}>
          <Link href="/yonetim/basvurular" className="btn btn-primary btn-sm">
            Başvuruları incele <IconArrowRight size={15} />
          </Link>
          <Link href="/yonetim/kategoriler" className="btn btn-outline btn-sm">
            Kategoriler <IconArrowRight size={15} />
          </Link>
          <Link href="/yonetim/ayarlar" className="btn btn-outline btn-sm">
            Platform ayarları <IconArrowRight size={15} />
          </Link>
          <Link href="/yonetim/sikayetler" className="btn btn-outline btn-sm">
            Raporlar <IconArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="notice" role="note">
        <strong>Yönetici rolü nasıl verilir?</strong> Supabase SQL editöründe:
        <code style={{ display: "block", marginTop: 8, fontSize: 12.5, background: "#fff", padding: 10, borderRadius: 6, border: "1px solid var(--line)" }}>
          update public.profiles set role = &apos;admin&apos; where id = &apos;KULLANICI-UUID&apos;;
        </code>
        Rol değişikliği yalnızca başka bir yönetici tarafından yapılabilir (tetikleyici ile korunur).
      </div>
    </div>
  );
}
