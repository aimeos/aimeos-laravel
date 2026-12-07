import { getReports } from "@/lib/data";
import { formatShortDate } from "@/lib/utils";
import ReportActions from "@/components/report-actions";
import EmptyState from "@/components/empty-state";
import { IconFlag } from "@/components/icons";

export const metadata = {
  title: "Şikâyet ve raporlar",
  alternates: { canonical: "/yonetim/sikayetler" },
};

const statusLabels: Record<string, { text: string; cls: string }> = {
  open: { text: "Açık", cls: "badge-pending" },
  reviewing: { text: "İnceleniyor", cls: "badge-ok" },
  resolved: { text: "Çözüldü", cls: "badge-off" },
  rejected: { text: "Reddedildi", cls: "badge-danger" },
};

const targetLabels: Record<string, string> = {
  product: "Ürün",
  store: "Mağaza",
  order: "Sipariş",
  user: "Kullanıcı",
};

export default async function AdminReportsPage() {
  const reports = await getReports();

  if (reports.length === 0) {
    return (
      <EmptyState
        icon={<IconFlag size={26} />}
        title="Rapor yok"
        description="Kullanıcılardan gelen ürün/mağaza bildirimleri bu listede toplanır."
      />
    );
  }

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <h2 className="card-title">Şikâyet ve raporlar</h2>
        <p className="card-sub">{reports.length} bildirim kayıtlı.</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Konu</th>
              <th>Hedef</th>
              <th>Açıklama</th>
              <th>Tarih</th>
              <th>Durum</th>
              <th style={{ textAlign: "right" }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => {
              const status = statusLabels[report.status] ?? { text: report.status, cls: "badge-off" };
              return (
                <tr key={report.id}>
                  <td className="cell-title">{report.reason}</td>
                  <td>
                    <span className="badge badge-off">{targetLabels[report.target_type] ?? report.target_type}</span>
                    <br />
                    <span className="tiny muted">{report.target_id ? `${report.target_id.slice(0, 8)}…` : "—"}</span>
                  </td>
                  <td>
                    <span className="tiny">{report.message || "—"}</span>
                  </td>
                  <td>{formatShortDate(report.created_at)}</td>
                  <td>
                    <span className={`badge ${status.cls}`}>{status.text}</span>
                  </td>
                  <td>
                    <span className="cell-actions">
                      <ReportActions report={report} />
                    </span>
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
