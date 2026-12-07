import { requirePanelStore } from "@/lib/panel";
import PasswordChangeForm from "@/components/password-change-form";
import LogoutButton from "@/components/logout-button";
import { IconLock, IconMail } from "@/components/icons";

export const metadata = { title: "Hesap ayarları", alternates: { canonical: "/panel/ayarlar" } };

export default async function SellerSettingsPage() {
  const { user } = await requirePanelStore();

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="card card-pad">
        <h2 className="card-title">Hesap bilgileri</h2>
        <p className="card-sub">Satıcı hesabının temel bilgileri.</p>

        <div className="form-grid mt-3">
          <div className="field">
            <label>E-posta adresi</label>
            <div className="input row" style={{ gap: 8, color: "var(--muted)" }}>
              <IconMail size={16} /> {user.email}
            </div>
            <span className="hint">E-posta değişikliği Supabase Auth üzerinden yapılır.</span>
          </div>
          <div className="field">
            <label>Kullanıcı kimliği</label>
            <div className="input row" style={{ gap: 8, color: "var(--muted)", fontSize: 12.5 }}>
              <IconLock size={16} /> {user.id.slice(0, 18)}…
            </div>
            <span className="hint">Bu kimlik mağaza ve ürün kayıtlarını bağlar.</span>
          </div>
        </div>
      </div>

      <PasswordChangeForm />

      <div className="card card-pad">
        <div className="row-between">
          <div>
            <h2 className="card-title">Oturum</h2>
            <p className="card-sub">Bu cihazdaki oturumu kapat.</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
