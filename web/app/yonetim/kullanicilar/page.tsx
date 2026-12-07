import { getAllProfiles, getAllStores } from "@/lib/data";
import { formatShortDate } from "@/lib/utils";
import EmptyState from "@/components/empty-state";
import { IconUsers } from "@/components/icons";

export const metadata = { title: "Kullanıcı yönetimi", alternates: { canonical: "/yonetim/kullanicilar" } };

export default async function AdminUsersPage() {
  const [profiles, stores] = await Promise.all([getAllProfiles(), getAllStores()]);

  if (profiles.length === 0) {
    return (
      <EmptyState
        icon={<IconUsers size={26} />}
        title="Kullanıcı kaydı yok"
        description="Kayıtlı profil bulunamadığında bu alan boş görünür."
      />
    );
  }

  const storesByOwner = new Map<string, typeof stores>();
  for (const store of stores) {
    const list = storesByOwner.get(store.owner_id) ?? [];
    list.push(store);
    storesByOwner.set(store.owner_id, list);
  }

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Kullanıcılar</h2>
        <p className="card-sub">
          {profiles.length} profil kayıtlı. E-posta adresleri güvenlik nedeniyle bu listede
          gösterilmez.
        </p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Profil</th>
              <th>Rol</th>
              <th>Kayıt tarihi</th>
              <th>Mağazaları</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((profile) => {
              const owned = storesByOwner.get(profile.id) ?? [];
              return (
                <tr key={profile.id}>
                  <td>
                    <span className="cell-title">{profile.display_name || "İsimsiz kullanıcı"}</span>
                    <br />
                    <span className="tiny muted">{profile.id.slice(0, 13)}…</span>
                  </td>
                  <td>
                    <span className={profile.role === "admin" ? "badge badge-solid" : "badge badge-off"}>
                      {profile.role === "admin" ? "Yönetici" : "Müşteri"}
                    </span>
                  </td>
                  <td>{profile.created_at ? formatShortDate(profile.created_at) : "—"}</td>
                  <td>
                    {owned.length === 0 ? (
                      <span className="muted">—</span>
                    ) : (
                      <span className="tiny">
                        {owned.map((s) => `${s.name} (${s.status === "active" ? "onaylı" : s.status === "pending" ? "bekliyor" : "askıda"})`).join(", ")}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
