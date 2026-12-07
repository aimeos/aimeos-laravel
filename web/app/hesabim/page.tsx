import Link from "next/link";
import { getAddresses, getFavorites, getOrders, getSessionUser, getUserStores } from "@/lib/data";
import LogoutButton from "@/components/logout-button";
import {
  IconArrowRight,
  IconHeart,
  IconMapPin,
  IconPackage,
  IconShieldCheck,
  IconStore,
} from "@/components/icons";

export const metadata = {
  title: "Hesabım",
  alternates: { canonical: "/hesabim" },
};

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const [favorites, stores, orders, addresses] = await Promise.all([
    getFavorites(user.id),
    getUserStores(user.id),
    getOrders(user.id),
    getAddresses(user.id),
  ]);

  const pendingStores = stores.filter((s) => s.status === "pending").length;

  const stats = [
    {
      label: "Favoriler",
      value: String(favorites.length),
      foot: "Kaydettiğin ürünler",
      href: "/hesabim/favoriler",
      icon: <IconHeart size={18} />,
    },
    {
      label: "Mağazalar",
      value: String(stores.length),
      foot: pendingStores > 0 ? `${pendingStores} başvuru inceleniyor` : "Mağaza başvuruların",
      href: "/hesabim/magazalarim",
      icon: <IconStore size={18} />,
    },
    {
      label: "Siparişler",
      value: String(orders.length),
      foot: "Henüz ödeme adımı yok",
      href: "/hesabim/siparisler",
      icon: <IconPackage size={18} />,
    },
    {
      label: "Adresler",
      value: String(addresses.length),
      foot: "Teslimat adreslerin",
      href: "/hesabim/adresler",
      icon: <IconMapPin size={18} />,
    },
  ];

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="stat-grid">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="stat-card" style={{ textDecoration: "none" }}>
            <span className="stat-top">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-icon" aria-hidden="true">
                {stat.icon}
              </span>
            </span>
            <span className="stat-value">{stat.value}</span>
            <span className="stat-foot">{stat.foot}</span>
          </Link>
        ))}
      </div>

      <div className="card card-pad">
        <div className="row-between">
          <div>
            <h2 className="card-title">Hızlı işlemler</h2>
            <p className="card-sub">Hesabının bölümlerine hızlıca geç.</p>
          </div>
        </div>
        <div className="row mt-3" style={{ gap: 10 }}>
          <Link href="/hesabim/profil" className="btn btn-outline btn-sm">
            Profili düzenle <IconArrowRight size={15} />
          </Link>
          <Link href="/hesabim/favoriler" className="btn btn-outline btn-sm">
            Favorilerim <IconArrowRight size={15} />
          </Link>
          <Link href="/magaza" className="btn btn-outline btn-sm">
            Mağaza başvurusu <IconArrowRight size={15} />
          </Link>
          <Link href="/panel" className="btn btn-primary btn-sm">
            Satıcı paneli <IconArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="card card-pad">
        <div className="row" style={{ gap: 12, alignItems: "flex-start" }}>
          <span className="stat-icon" aria-hidden="true" style={{ width: 40, height: 40 }}>
            <IconShieldCheck size={19} />
          </span>
          <div className="grow">
            <h2 className="card-title">Hesap güvenliği</h2>
            <p className="card-sub">
              Girişin e-posta doğrulaması ve şifre kurallarıyla korunur. Şifreni düzenli olarak
              yenilemeni ve başkalarıyla paylaşmamanı öneririz.
            </p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
