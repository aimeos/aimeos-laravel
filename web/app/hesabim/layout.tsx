import { redirect } from "next/navigation";
import { getProfile, getSessionUser } from "@/lib/data";
import { tryCreateClient } from "@/lib/supabase/server";
import NavList from "@/components/nav-list";

const tabs = [
  { href: "/hesabim", label: "Genel bakış" },
  { href: "/hesabim/profil", label: "Profil" },
  { href: "/hesabim/favoriler", label: "Favoriler" },
  { href: "/hesabim/adresler", label: "Adresler" },
  { href: "/hesabim/siparisler", label: "Siparişler" },
  { href: "/hesabim/magazalarim", label: "Mağazalarım" },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/giris?next=/hesabim");

  let profile = await getProfile(user.id);
  if (!profile) {
    // İlk ziyarette profil kaydı oluşturulur (RLS: yalnızca kendi satırı).
    const supabase = await tryCreateClient();
    if (supabase) {
      try {
        await supabase
          .from("profiles")
          .upsert(
            { id: user.id, display_name: (user.user_metadata?.display_name as string) ?? null },
            { onConflict: "id", ignoreDuplicates: true }
          );
        profile = await getProfile(user.id);
      } catch {
        // Profil oluşturulamasa da hesap sayfaları kullanılabilir.
      }
    }
  }

  const displayName = profile?.display_name || user.email || "Hesabım";

  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }}>
      <div className="page-head" style={{ paddingTop: 0 }}>
        <span className="kicker">Hesap merkezi</span>
        <h1>Merhaba, {displayName}</h1>
        <p className="card-sub">{user.email}</p>
      </div>

      <NavList items={tabs} variant="tabs" ariaLabel="Hesap bölümleri" />
      <div style={{ paddingTop: 24 }}>{children}</div>
    </main>
  );
}
