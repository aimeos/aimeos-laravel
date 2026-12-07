import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser, isAdminUser } from "@/lib/data";
import NavList from "@/components/nav-list";
import LogoutButton from "@/components/logout-button";
import {
  IconAlert,
  IconChart,
  IconFlag,
  IconGrid,
  IconLock,
  IconPackage,
  IconSettings,
  IconStore,
  IconUsers,
} from "@/components/icons";

const navItems = [
  { href: "/yonetim", label: "Genel istatistikler", icon: <IconChart size={18} /> },
  { href: "/yonetim/basvurular", label: "Mağaza başvuruları", icon: <IconStore size={18} /> },
  { href: "/yonetim/kullanicilar", label: "Kullanıcılar", icon: <IconUsers size={18} /> },
  { href: "/yonetim/urunler", label: "Ürün yönetimi", icon: <IconPackage size={18} /> },
  { href: "/yonetim/kategoriler", label: "Kategoriler", icon: <IconGrid size={18} /> },
  { href: "/yonetim/sikayetler", label: "Şikâyet ve raporlar", icon: <IconFlag size={18} /> },
  { href: "/yonetim/ayarlar", label: "Platform ayarları", icon: <IconSettings size={18} /> },
];

/**
 * Yönetici paneli koruması.
 * Yetki yalnızca sunucu tarafında is_admin() RLS fonksiyonu / profil rolü ile
 * belirlenir; arayüz gizlemesi tek başına güvenlik sayılmaz.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/giris?next=/yonetim");

  const admin = await isAdminUser(user.id);
  if (!admin) {
    return (
      <main className="container" style={{ paddingBlock: "30px 56px" }}>
        <div className="status-page" style={{ minHeight: "60vh" }}>
          <div>
            <span className="status-code" style={{ fontSize: 64 }}>
              <IconLock size={64} />
            </span>
            <h1>Yetkisiz erişim</h1>
            <p>
              Bu alan yalnızca SHOPARA yöneticileri içindir. Hesabınız yönetici rolüne sahip değil.
              Yetki gerektiğini düşünüyorsanız platform yöneticisiyle iletişime geçin.
            </p>
            <div className="row">
              <Link href="/" className="btn btn-primary">
                Ana sayfaya dön
              </Link>
              <Link href="/hesabim" className="btn btn-outline">
                Hesabıma git
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <div className="page-head" style={{ paddingTop: 0 }}>
        <span className="kicker">Yönetim</span>
        <h1>SHOPARA yönetim paneli</h1>
        <p className="card-sub row" style={{ gap: 10 }}>
          <span className="badge badge-ok">
            <IconAlert size={13} /> Yönetici
          </span>
          <span>{user.email}</span>
        </p>
      </div>

      <div className="app-shell">
        <aside className="side-nav">
          <div className="side-nav-head">
            <strong>Yönetim</strong>
            <span>Platform yönetimi</span>
          </div>
          <NavList items={navItems} variant="side" ariaLabel="Yönetim bölümleri" />
          <div className="side-nav-foot">
            <LogoutButton variant="side" />
          </div>
        </aside>
        <div className="app-main">{children}</div>
      </div>
    </main>
  );
}
