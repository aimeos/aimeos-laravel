import Link from "next/link";
import Image from "next/image";
import type { Store } from "@/lib/types";
import { publicImageUrl, storeStatusLabel } from "@/lib/utils";
import { IconStore, IconChevronRight } from "./icons";

/** Mağaza kartı — logo, ad, açıklama ve onay durumu. */
export default function StoreCard({ store }: { store: Store }) {
  const logo = publicImageUrl(store.logo_url);
  const status = storeStatusLabel(store.status);

  return (
    <Link href={`/magaza/${store.slug}`} className="store-card">
      <span className="store-logo">
        {logo ? (
          <Image src={logo} alt={`${store.name} logosu`} width={58} height={58} style={{ objectFit: "cover" }} />
        ) : (
          store.name.charAt(0).toLocaleUpperCase("tr-TR")
        )}
      </span>
      <span className="grow" style={{ minWidth: 0 }}>
        <span className="row-between" style={{ gap: 8 }}>
          <strong>{store.name}</strong>
          <IconChevronRight size={16} className="cat-arrow" style={{ color: "var(--muted-2)" }} />
        </span>
        <p>{store.description || "Bu mağaza hakkında kısa bilgi yakında eklenecek."}</p>
        <span className="store-meta">
          <span className={`badge ${status.tone === "ok" ? "badge-ok" : status.tone === "pending" ? "badge-pending" : "badge-off"}`}>
            {status.text}
          </span>
          <span>
            <IconStore size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
            Mağazayı incele
          </span>
        </span>
      </span>
    </Link>
  );
}
