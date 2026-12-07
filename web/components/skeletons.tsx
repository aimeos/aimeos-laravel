/** Yüklenme durumu iskeletleri (erişilebilir, hareket duyarlılığına saygılı). */

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Ürünler yükleniyor">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="product-card" aria-hidden="true">
          <div className="skeleton" style={{ aspectRatio: "1 / 1", borderRadius: 0 }} />
          <div className="product-body">
            <div className="skeleton" style={{ height: 11, width: "45%" }} />
            <div className="skeleton" style={{ height: 15, width: "90%", marginTop: 8 }} />
            <div className="skeleton" style={{ height: 15, width: "60%", marginTop: 6 }} />
            <div className="skeleton" style={{ height: 20, width: "40%", marginTop: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LineSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-busy="true" aria-label="İçerik yükleniyor" style={{ display: "grid", gap: 10 }}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton"
          style={{ height: 16, width: index === lines - 1 ? "60%" : "100%" }}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
