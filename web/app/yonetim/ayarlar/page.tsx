import { getSettings } from "@/lib/data";
import PlatformSettingsForm from "@/components/platform-settings-form";

export const metadata = { title: "Platform ayarları", alternates: { canonical: "/yonetim/ayarlar" } };

export default async function AdminSettingsPage() {
  const settings = await getSettings(["announcement", "campaign_title", "campaign_text"]);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <PlatformSettingsForm initial={settings} />
      <div className="notice" role="note">
        Bu ayarlar <strong>platform_settings</strong> tablosunda saklanır ve yalnızca yönetici
        rolündeki hesaplar tarafından değiştirilebilir (RLS). Değişiklikler ana sayfada anında
        görünür.
      </div>
    </div>
  );
}
