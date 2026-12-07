import { redirect } from "next/navigation";
import { getSessionUser, getUserStores } from "@/lib/data";
import type { Store } from "@/lib/types";

export interface PanelContext {
  user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;
  store: Store | null;
}

/** Panel sayfaları için oturum ve mağaza bağlamı; yoksa girişe yönlendirir. */
export async function getPanelContext(): Promise<PanelContext> {
  const user = await getSessionUser();
  if (!user) redirect("/giris?next=/panel");
  const stores = await getUserStores(user.id);
  return { user, store: stores[0] ?? null };
}

/** Kullanıcının sahip olduğu mağaza yoksa panel ana sayfasına yönlendirir. */
export async function requirePanelStore(): Promise<{ user: PanelContext["user"]; store: Store }> {
  const { user, store } = await getPanelContext();
  if (!store) redirect("/panel");
  return { user, store };
}
