<div align="center">

<img src="public/favicon.svg" width="96" alt="NovaMarket logosu">

# NovaMarket

**Fiyatı, stoğu ve bonusu sunucuda hesaplanan örnek teknoloji mağazası.**

[![Canlı site](https://img.shields.io/badge/Canl%C4%B1%20site-nova--market--jet.vercel.app-4f39f6?logo=vercel&logoColor=white)](https://nova-market-jet.vercel.app)
[![Testler](https://github.com/EmirkanAkin/NovaMarket/actions/workflows/ci.yml/badge.svg)](https://github.com/EmirkanAkin/NovaMarket/actions/workflows/ci.yml)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-green)](LICENSE)

<img src="docs/media/home.webp" width="860" alt="NovaMarket ana sayfası">

</div>

> Bu bir örnek projedir: gerçek ödeme alınmaz, kart bilgisi istenmez, ürün gönderilmez.

## Neler yapar?
- **Ürün bul:** Kategori, fiyat aralığı, sıralama ve Türkçe harflere duyarlı arama (`İPHONE` da bulur). Seçimler
  adreste durur; bağlantıyı paylaşan aynı listeyi açar.
- **Üye olmadan sepet:** Misafirin sepeti ve favorileri giriş yapınca hesaba geçer. Üyenin sepeti ve favorileri her cihazında aynıdır.
- **Güvenilir sipariş:** Tutar ve stok sipariş anında sunucuda yeniden okunur. Çift tıklama ikinci sipariş açmaz,
  son ürünü aynı anda iki kişi alamaz.
- **Bonus:** Teslim edilen siparişin %2'si hesaba yatar ve sonraki alışverişte kullanılır. İptalde stok ve harcanan
  bonus geri döner.
- **Yorum ve destek:** Kişi başına tek yorum, "satın aldı" işareti, yöneticinin yanıtladığı anlık destek sohbeti.
- **Yönetim paneli:** Ürün, sipariş durumu, destek ve kampanya; hepsi site içinden.
- **Koyu / açık tema**, telefona uygun düzen ve klavyeyle tam kullanım.

## Görünüm
| Koyu tema | Siparişi tamamlama |
| --- | --- |
| <img src="docs/media/dark.webp" alt="Koyu temada ürün listesi"> | <img src="docs/media/checkout.webp" alt="Sipariş sayfası"> |
| **Sipariş takibi** | **Yönetim: destek** |
| <img src="docs/media/orders.webp" alt="Sipariş takibi"> | <img src="docs/media/admin-chat.webp" alt="Yönetim panelinde destek sohbeti"> |

## Nasıl çalışır?
| Bölüm | Görevi |
| --- | --- |
| `src/` | React 19 arayüzü (Vite 8, Tailwind CSS 4) |
| `api/` + `server/` | Vercel işlevleri: katalog, sipariş, yorum, hesap silme |
| `shared/` | Arayüzün ve sunucunun ortak kullandığı fiyat, durum ve adres kuralları |
| `firestore.rules` | Tarayıcıdan yapılan her okuma ve yazmanın sınırı |

Katalog 60 saniye boyunca Vercel'in önbelleğinden gelir; ziyaretçi sayısı Firestore okumasını artırmaz.

## Güvenlik ve gizlilik
- Tarayıcı; siparişi, bakiyeyi, stoğu ya da ürün puanını doğrudan yazamaz. Bunları yalnız sunucu değiştirir.
- Yönetici yetkisi veritabanındaki ayrı bir listeden okunur; hiçbir hesap kendini yönetici yapamaz.
- Sipariş ve yorum için e-posta doğrulanır; bir hesap günde en çok 10 sipariş verebilir. Site, içerik güvenliği başlıklarıyla (CSP) yayınlanır.
- Hesabını silen kullanıcının sepeti, favorileri, yorumları, sohbeti ve siparişlerindeki adı, e-postası ve adresi silinir.

## Geliştirme
Firebase hesabı açmadan, emülatörle çalıştırabilirsin. Node.js 22+, Java 25+ ve
[Firebase CLI](https://firebase.google.com/docs/cli) gerekir.

```bash
git clone https://github.com/EmirkanAkin/NovaMarket.git
cd NovaMarket
npm install
cp .env.example .env     # VITE_USE_EMULATORS=1 yap
npm run emulators        # 1. terminal
npm run dev              # 2. terminal → http://localhost:5173
```

Emülatörü örnek ürünlerle doldurmak için:

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm run seed -- --campaign
```

| Komut | İşi |
| --- | --- |
| `npm test` | Fiyat, arama ve doğrulama testleri |
| `npm run test:emulator` | Güvenlik kuralları ve sunucu testleri |
| `npm run lint` | Kod denetimi |

### Kendi Firebase projenle yayınlama
1. Firebase'de proje aç; **Authentication → E-posta/Şifre** ve **Firestore**'u etkinleştir.
2. `.env.example` içindeki değerleri `.env`'e ve Vercel'in ortam değişkenlerine gir.
3. `npm run deploy:rules` ile kuralları, `npm run seed -- --campaign` ile ürünleri yükle.
4. Siteden kayıt ol, gelen bağlantıyla e-postanı doğrula, sonra `npm run make-admin -- e-posta@adresin` ile kendini yönetici yap.

## Lisans
[MIT](LICENSE) · Yazar: [EmirkanAkin](https://github.com/EmirkanAkin). Ürün fotoğrafları Unsplash, Wikimedia Commons ve Flickr'dan;
Commons ve Flickr fotoğraflarının sahipleri ve lisansları [photoCredits.json](src/data/photoCredits.json) dosyasında ve ürün sayfasında.
