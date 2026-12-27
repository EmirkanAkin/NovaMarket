# Geliştirme

## Emülatörle çalıştırma
Node.js 22+, Java 25+ ve [Firebase CLI](https://firebase.google.com/docs/cli) gerekir.

```bash
npm install
cp .env.example .env     # VITE_USE_EMULATORS=1 yap
npm run emulators        # 1. terminal
npm run dev              # 2. terminal: http://localhost:5173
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

## Kodun haritası
| Bölüm | Görevi |
| --- | --- |
| [`src`](../src) | React 19 arayüzü (Vite 8, Tailwind CSS 4). Sayfalar ve parçalar konularına göre klasörlenir: `shop`, `order`, `account`, `admin`… |
| [`data`](../data) | Ürün listesi ve fotoğraf lisansları |
| [`api`](../api) ve [`server`](../server) | Vercel işlevleri: katalog, sipariş, yorum, hesap silme |
| [`shared`](../shared) | Arayüzün ve sunucunun ortak kullandığı fiyat, durum ve adres kuralları |
| [`firebase`](../firebase) | Tarayıcıdan yapılan her okuma ve yazmanın sınırı |

Katalog 60 saniye boyunca Vercel'in önbelleğinden gelir; ziyaretçi sayısı Firestore okumasını artırmaz. Site, içerik
güvenliği başlıklarıyla (CSP) yayınlanır.

## Deneme mağazası
| Parça | Nasıl çalışır |
| --- | --- |
| Hesap | `/api/demo` bir günlük kimlik verir (`demo-2026-01-05-…`). Aynı ziyaretçi günde 10 kez açabilir |
| Sipariş ve stok | `demoOrders` ve `demo/shop` içinde durur; gerçek sipariş ve stok değişmez. Kurallar iki türde de aynıdır ([`server/orders.js`](../server/orders.js)) |
| İlerleme | Adımların saati bellidir ([`shared/demo.js`](../shared/demo.js)). Siparişi gören sayfa vakti gelince sunucuya haber verir |
| Örnek veri | Panelin geçmiş siparişleri veritabanında durmaz, günün tarihinden üretilir ([`src/lib/sampleShop.js`](../src/lib/sampleShop.js)) |
| Temizlik | Vercel her gece `/api/cleanup` adresini çağırır, önceki günün kayıtları silinir |

Yeni bir sayfa eklersen adresini `vercel.json` içine de yaz; tanınmayan adres 404 döner (testler bunu denetler).

## Kendi Firebase projenle yayınlama
1. Firebase'de proje aç; **Authentication → E-posta/Şifre** ve **Firestore**'u etkinleştir.
2. `.env.example` içindeki değerleri `.env`'e ve Vercel'in ortam değişkenlerine gir.
3. `npm run deploy:rules` ile kuralları, `npm run seed -- --campaign` ile ürünleri yükle.
4. Siteden kayıt ol, gelen bağlantıyla e-postanı doğrula, sonra `npm run make-admin -- e-posta@adresin` ile kendini
   yönetici yap.
