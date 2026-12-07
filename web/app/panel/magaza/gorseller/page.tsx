import { requirePanelStore } from "@/lib/panel";
import { getStoreImages } from "@/lib/data";
import StoreImagesManager from "@/components/store-images-manager";

export const metadata = {
  title: "Mağaza görselleri",
  alternates: { canonical: "/panel/magaza/gorseller" },
};

export default async function StoreImagesPage() {
  const { user, store } = await requirePanelStore();
  const images = await getStoreImages(store.id);

  return <StoreImagesManager storeId={store.id} userId={user.id} initial={images} />;
}
