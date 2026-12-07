import { ProductGridSkeleton } from "@/components/skeletons";

/** Arama sonuçları yüklenirken iskelet görünümü (her zaman 200 döner). */
export default function SearchLoading() {
  return (
    <main className="container" style={{ paddingBlock: "30px 56px" }} aria-busy="true">
      <div className="skeleton" style={{ height: 34, width: 280, marginBottom: 14 }} />
      <div className="skeleton" style={{ height: 18, width: 180, marginBottom: 24 }} />
      <div className="skeleton" style={{ height: 92, borderRadius: 14, marginBottom: 24 }} />
      <ProductGridSkeleton />
    </main>
  );
}
