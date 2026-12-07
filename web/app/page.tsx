import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const categories = [
  { name: "Elektronik", slug: "elektronik", code: "01" },
  { name: "Moda", slug: "moda", code: "02" },
  { name: "Ev ve yaşam", slug: "ev-ve-yasam", code: "03" },
  { name: "Kozmetik", slug: "kozmetik", code: "04" },
  { name: "Spor ve outdoor", slug: "spor-ve-outdoor", code: "05" },
  { name: "Anne ve çocuk", slug: "anne-ve-cocuk", code: "06" },
  { name: "Kitap ve kırtasiye", slug: "kitap-ve-kirtasiye", code: "07" },
  { name: "Diğer", slug: "diger", code: "08" },
];

export default async function Home() {
  let products: any[] = [];
  let connected = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("products")
      .select("id,name,price,compare_at_price,stock,product_images(storage_path),stores(name,slug)")
      .eq("status", "active").order("created_at", { ascending: false }).limit(8);
    if (!error) { products = data ?? []; connected = true; }
  } catch {}

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> TÜRKİYE'NİN YENİ PAZARYERİ</span>
          <h1>İyi seçimler.<br /><em>Güzel keşifler.</em></h1>
          <p>Aradığın ürünleri keşfet, yeni mağazalarla tanış. Alışveriş deneyimini tek bir yerde, kolayca yaşa.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#urunler">Ürünleri keşfet <span aria-hidden="true">↗</span></a>
            <Link className="btn btn-outline-light" href="/magaza">Mağazanı aç</Link>
          </div>
          <div className="hero-proof"><span /> Yeni mağazalar ve ürünler her gün SHOPARA’da.</div>
        </div>
        <div className="hero-art" aria-label="SHOPARA alışveriş koleksiyonu">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-label">SHOPARA / SEÇKİ 001</div>
          <div className="art-panel panel-back"><span>GÜNLÜK SEÇKİ</span><strong>Yeni<br />favorin.</strong><i /></div>
          <div className="art-panel panel-front"><div className="art-object"><span className="object-shape" /></div><div className="art-panel-foot"><b>Keşfetmeye başla</b><span>01 — 08</span></div></div>
          <div className="art-stamp">S<br /><small>SHOPARA</small></div>
        </div>
      </section>

      <section className="section categories-section" id="kategoriler">
        <div className="section-head"><div><span className="section-kicker">KOLEKSİYONLAR</span><h2>Kategorileri keşfet</h2><p>İhtiyacın olan her şey, kolayca ulaşabileceğin yerde.</p></div><span className="section-index">01 / 03</span></div>
        <div className="category-grid">{categories.map(c => <Link className="category" href={"/kategori/" + c.slug} key={c.slug}><span className="category-code">{c.code}</span><span>{c.name}</span><span className="category-arrow">↗</span></Link>)}</div>
      </section>

      <section className="ad-section" aria-label="Tanıtım alanı">
        <div className="ad-inner"><div className="ad-copy"><span className="ad-label">SHOPARA'DA MAĞAZANI BÜYÜT</span><h2>Markanı daha fazla<br />kişiye tanıt.</h2><p>Mağazanı oluştur, ürünlerini sergile ve SHOPARA topluluğuna katıl.</p><Link className="btn btn-ad" href="/magaza">Mağazanı oluştur <span>↗</span></Link></div><div className="ad-art"><div className="ad-ring" /><div className="ad-card"><span>SHOPARA</span><strong>Görünür<br />ol. Fark yarat.</strong><small>MAĞAZA SAHİPLERİ İÇİN</small></div><div className="ad-side">ÖNE ÇIKAN<br />MARKALAR</div></div><span className="ad-disclosure">SHOPARA TANITIM ALANI</span></div>
      </section>

      <section className="section products-section" id="urunler">
        <div className="section-head"><div><span className="section-kicker">SHOPARA VİTRİNİ</span><h2>Öne çıkan ürünler</h2><p>Mağazalardan en yeni eklenen ürünler.</p></div><span className="section-index">02 / 03</span></div>
        {products.length ? <div className="product-grid">{products.map(p => <article className="product-card" key={p.id}><div className="product-placeholder"><span className="product-mark">S</span></div><div className="product-info"><small>{p.stores?.name ?? "SHOPARA mağazası"}</small><h3>{p.name}</h3><div className="price">{Number(p.price).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}</div></div></article>)}</div> : <div className="empty-state"><span className="empty-line" /><b>{connected ? "İlk ürünler yakında burada" : "Vitrin hazırlanıyor"}</b><p>Mağazalar ürünlerini ekledikçe yeni keşifler burada yerini alacak.</p><Link className="btn btn-primary" href="/magaza">İlk mağazanı aç</Link></div>}
      </section>

      <section className="benefits"><div className="benefits-inner"><div><span>01</span><b>Kolay keşif</b><p>Aradığın ürünlere sade ve hızlı erişim.</p></div><div><span>02</span><b>Mağaza kontrolü</b><p>Mağazanı ve ürünlerini tek yerden yönet.</p></div><div><span>03</span><b>Yeni markalar</b><p>Farklı mağazaları ve yeni ürünleri keşfet.</p></div></div></section>
    </main>
  );
}