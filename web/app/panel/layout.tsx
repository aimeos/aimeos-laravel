import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser, getUserStores } from "@/lib/data";
import { storeStatusLabel } from "@/lib/utils";
import NavList from "@/components/nav-list";
import LogoutButton from "@/components/logout-button";
import {
  IconChart,
  IconClipboard,
  IconImage,
  IconLayout,
  IconPackage,
  IconPlus,
  IconSettings,
  IconStore,
} from "@/components/icons";

const navItems = [
  { href: "/panel", label: "Genel bakış", icon: <IconLayout size={18} /> },
  { href: "/panel/urunler", label: "Ürünlerim", icon: <IconPackage size={18} /> },
  { href: "/panel/urun/yeni", label: "Ürün ekle", icon: <IconPlus size={18} /> },
  { href: "/panel/siparisler", label: "Siparişler", icon: <IconClipboard size={18} /> },
  { href: "/panel/magaza", label: "Mağaza bilgileri", icon: <IconStore size={18} /> },
  { href: "/panel/magaza/gorseller", label: "Mağaza görselleri", icon: <IconImage size={18} /> },
  { href: "/panel/istatistik", label: "Satış istatistikleri", icon: <IconChart size={18} /> },
  { href: "/panel/ayarlar", label: "Hesap ayarları", icon: <IconSettings size={18} /> },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/giris?next=/panel");

  const stores = await getUserStores(user.id);
  const store = stores[0] ?? null;

  if (!store) {
    return (
      <main className="container" style={{ paddingBlock: "30px 56px" }}>
        <div className="page-head" style={{ paddingTop: 0 }}>
          <span className="kicker">Satıcı paneli</span>
          <h1>Mağaza başvurun yok</h1>
          <p className="card-sub">
            Satıcı panelini kullanmak için önce mağaza başvurusu oluşturman gerekir. Başvurun
            onaylandığında ürün ve satış yönetimi açılır.
          </p>
        </div>
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <IconStore size={26} />
          </span>
          <h3>Önce mağazanı oluştur</h3>
          <p>
            Mağaza başvurusu ücretsizdir ve yönetim incelemesinden geçer. Onaylanan mağazalar ürün
            ekleyebilir ve satışa başlayabilir.
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="/magaza" className="btn btn-primary">
              Mağaza başvurusu yap
            </Link>
            <Link href="/hesabim/magazalarim" className="btn btn-outline">
              Başvurularımı gör
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const status = storeStatusLabel(store.status);

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <div className="page-head" style={{ paddingTop: 0 }}>
        <span className="kicker">Satıcı paneli</span>
        <h1>{store.name}</h1>
        <p className="card-sub row" style={{ gap: 10 }}>
          <span
            className={`badge ${
              status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"
            }`}
          >
            {status.text}
          </span>
          <span>/{store.slug}</span>
        </p>
      </div>

      {store.status !== "active" && (
        <div className="notice notice-warning" role="status" style={{ marginBottom: 20 }}>
          {store.status === "pending"
            ? "Mağaza başvurun inceleniyor. Onaylanana kadar ürünlerin yayına alınmaz ve satış yapılamaz."
            : "Mağazan askıya alındı. Detaylar için yönetimle iletişime geç."}
        </div>
      )}

      <div className="app-shell">
        <aside className="side-nav">
          <div className="side-nav-head">
            <strong>Yönetim</strong>
            <span>{store.name}</span>
          </div>
          <NavList items={navItems} variant="side" ariaLabel="Panel bölümleri" />
          <div className="side-nav-foot">
            <LogoutButton variant="side" />
          </div>
        </aside>
        <div className="app-main">{children}</div>
      </div>
    </main>
  );
}
