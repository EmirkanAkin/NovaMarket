<div align="center">

<img src="public/favicon.svg" width="96" alt="NovaMarket logosu">

# NovaMarket

**Fiyatı, stoğu ve bonusu sunucuda hesaplanan örnek teknoloji mağazası.**

[![Canlı site](https://img.shields.io/badge/canl%C4%B1%20site-nova--market--jet.vercel.app-4f39f6?logo=vercel&logoColor=white)](https://nova-market-jet.vercel.app)
[![Testler](https://github.com/EmirkanAkin/NovaMarket/actions/workflows/ci.yml/badge.svg)](https://github.com/EmirkanAkin/NovaMarket/actions/workflows/ci.yml)

<img src="docs/media/home.webp" width="860" alt="NovaMarket ana sayfası: kampanya, deneme hesabı, arama ve ürünler">

**[Siteyi aç](https://nova-market-jet.vercel.app)**

</div>

> Bu bir örnek projedir: gerçek ödeme alınmaz, kart bilgisi istenmez, ürün gönderilmez.

## Neler yapar?
- **Ürün bulursun:** Kategori, fiyat aralığı, sıralama ve Türkçe harflere duyarlı arama (`İPHONE` da bulur). Seçimler
  adreste durur; bağlantıyı paylaşırsan karşıdaki aynı listeyi açar.
- **Üye olmadan sepet:** Misafirken eklediğin ürünler ve favoriler giriş yapınca hesabına geçer, her cihazında aynıdır.
- **Güvenilir sipariş:** Tutar ve stok sipariş anında sunucuda yeniden okunur. Çift tıklama ikinci sipariş açmaz, son
  ürünü aynı anda iki kişi alamaz.
- **Bonus:** Teslim edilen siparişin %2'si hesabına yatar, sonraki alışverişte kullanılır. İptalde stok ve harcanan bonus
  geri döner.
- **Yorum ve destek:** Kişi başına tek yorum, "satın aldı" işareti ve yöneticinin yanıtladığı anlık destek sohbeti.
- **Yönetim paneli:** Ciro özeti, ürün, sipariş, destek ve kampanya; hepsi site içinden.
  [Yalnız gösteren hâli](https://nova-market-jet.vercel.app/panel) herkese açık.
- **Koyu / açık tema**, telefona uygun düzen ve klavyeyle tam kullanım.

## Nasıl denenir?
1. **[Siteyi aç](https://nova-market-jet.vercel.app)** ve **Deneme hesabıyla gir** de; e-posta ya da şifre istemez.
2. Sepetine bir ürün ekle, siparişi onayla. Adres hazır gelir.
3. **Yönetim panelinde gör** de: siparişin listenin başındadır ve bir dakika içinde teslim edilir.

Deneme hesapları ve siparişleri her gece silinir. Yorum yazmak için kendi hesabını açabilirsin.

## Görünüm
| Koyu tema | Ürün sayfası |
| --- | --- |
| <img src="docs/media/dark.webp" alt="Koyu temada ürün listesi"> | <img src="docs/media/product.webp" alt="İndirimli ürün, bonus ve yorumlar"> |
| **Siparişi tamamlama** | **Sipariş takibi** |
| <img src="docs/media/checkout.webp" alt="Teslimat bilgileri ve sipariş özeti"> | <img src="docs/media/orders.webp" alt="Kargodaki siparişin adımları"> |
| **Yönetim: özet** | **Yönetim: destek** |
| <img src="docs/media/panel.webp" alt="Ciro grafiği, sipariş sayısı ve stoğu azalan ürünler"> | <img src="docs/media/panel-support.webp" alt="Müşterilerle destek sohbetleri"> |

## Güvenlik ve gizlilik
- Siparişi, bakiyeyi, stoğu ve ürün puanını tarayıcı değil, yalnız sunucu değiştirir.
- Yönetici yetkisi ayrı bir listeden okunur; hiçbir hesap kendini yönetici yapamaz.
- Sipariş ve yorum için e-posta doğrulanır; bir hesap günde en çok 10 sipariş verebilir.
- Deneme hesabının siparişi ve stoğu gerçek mağazadan ayrı durur. Adres yazılamaz, bu yüzden açık panelde kimsenin bilgisi görünmez.
- Hesabını silersen sepetin, favorilerin, yorumların ve sohbetin silinir; siparişlerindeki ad, e-posta ve adres kaldırılır.

## Geliştirme
React 19, Vite 8 ve Tailwind CSS 4; Firebase ve Vercel işlevleri. Firebase hesabı gerekmez, emülatörle çalışır
(Node.js 22+, Java 25+).

```bash
git clone https://github.com/EmirkanAkin/NovaMarket.git
cd NovaMarket
npm install
cp .env.example .env                # VITE_USE_EMULATORS=1 yap
npm run emulators                   # 1. terminal
npm run dev                         # 2. terminal: http://localhost:5173
npm test                            # testler
```

Örnek ürünler, kodun haritası ve kendi Firebase projenle yayınlama: [docs/GELISTIRME.md](docs/GELISTIRME.md)

## Lisans
[MIT](LICENSE) · [Değişiklikler](CHANGELOG.md) · Yazar: [EmirkanAkin](https://github.com/EmirkanAkin)

Ürün fotoğrafları Unsplash, Wikimedia Commons ve Flickr'dan. Commons ve Flickr fotoğraflarının sahipleri ve lisansları
[photoCredits.json](data/photoCredits.json) dosyasında ve ürün sayfasında yazar.
