# SHOPARA

SHOPARA, işletmelerin kendi çevrimiçi mağazalarını oluşturup yönetebilmesi için geliştirilen çok mağazalı e-ticaret platformu projesidir.

> **Geliştirme aşaması:** Bu depo, Aimeos Laravel e-ticaret altyapısının üzerine SHOPARA arayüzü ve proje dokümantasyonunu barındırır. GitHub Pages üzerindeki sayfalar tanıtım/arayüz önizlemesidir; gerçek kullanıcı hesabı, satıcı verisi, sipariş veya ödeme işlemi gerçekleştirmez.

## Proje bağlantıları

- **Tanıtım sitesi:** https://omeraydin25.github.io/e-ticaret-platformu./
- **Yönetim paneli önizlemesi:** https://omeraydin25.github.io/e-ticaret-platformu./panel.html
- **Kaynak altyapı:** [Aimeos Laravel](https://github.com/aimeos/aimeos-laravel)

## Hedeflenen platform

- Çok mağazalı satıcı ve mağaza yönetimi
- Ürün kataloğu, varyantlar, stok ve fiyat yönetimi
- Müşteri hesapları, sepet ve sipariş akışı
- Ödeme ve kargo sağlayıcılarıyla güvenli entegrasyonlar
- Mağaza temaları, özel alan adları ve SEO araçları
- Yönetici paneli, yetkilendirme ve denetim kayıtları
- Mobil uyumlu, erişilebilir ve hızlı mağaza vitrinleri

## Mimari not

Aimeos, ürün kataloğu, sepet, sipariş ve yönetim özellikleri için temel e-ticaret motorudur. SHOPARA'ya özel satıcı deneyimi, tenant/mağaza veri izolasyonu, onboarding ve arayüz katmanları bunun üzerine geliştirilir.

Yerel Laravel uygulaması geliştirme ortamında ayrı bir çalışma dizininde bulunabilir. Değişiklikleri canlıya almadan önce uygulama kodu, veritabanı migration'ları, ortam değişkenleri, depolama ve kuyruk yapılandırması bu depoyla tutarlı biçimde sürüm kontrolüne alınmalıdır. Gizli anahtarlar, .env dosyaları, veritabanı parolaları ve API sırları GitHub'a kesinlikle eklenmemelidir.

## Geliştirme ilkeleri

1. Her satıcı yalnızca kendisine ait mağaza ve kayıtları yönetebilmelidir.
2. Yetki kontrolü yalnızca arayüzde değil, sunucu tarafında her istekte uygulanmalıdır.
3. Fiyat, stok, sipariş ve ödeme işlemleri sunucu tarafında doğrulanmalıdır.
4. Ödeme sırları tarayıcıya veya herkese açık depoya konulmamalıdır.
5. Üretim ortamına geçmeden önce yedekleme, hata izleme, güvenlik ve erişilebilirlik kontrolleri tamamlanmalıdır.
6. Çalışmayan entegrasyonlar veya prototip ekranları canlı özellik gibi tanıtılmamalıdır.

## Durum

Proje geliştirme aşamasındadır. GitHub Pages yalnızca statik HTML, CSS ve JavaScript sunar; Laravel/PHP ve veritabanı çalıştırmaz. Gerçek platform için PHP destekli bir uygulama sunucusu ve veritabanı gerekir.

## Kaynak altyapı ve lisans

Bu depo Aimeos Laravel açık kaynak projesinden türetilmiştir. Aimeos'un kendi telif hakkı ve lisans bildirimleri korunmalıdır. Aimeos bileşenlerinin lisans koşulları için kaynak depodaki lisans dosyalarını ve [Aimeos lisans bilgilerini](https://aimeos.org/license) inceleyin.
