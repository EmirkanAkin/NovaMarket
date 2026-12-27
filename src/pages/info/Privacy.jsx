import LegalPage from "../../components/ui/LegalPage";

const SECTIONS = [
  ["Ne saklanır?", "Hesabın için adın ve e-postan; sipariş verirsen yazdığın ad, telefon ve adres; sepetin, favorilerin, yorumların ve destek ekibine yazdığın mesajlar. Şifreni Firebase Authentication saklar, biz göremeyiz."],
  ["Ne saklanmaz?", "Kart bilgisi hiç istenmez. Reklam ya da ziyaretçi izleme aracı kullanılmaz. Giriş yapmadan oluşturduğun sepet ve favoriler yalnız kendi cihazında durur."],
  ["Deneme hesabı", "Ad, e-posta ya da adres istemez. Verdiği siparişler herkese açık yönetim panelinde görünür; hesap ve siparişler gece silinir. Kötüye kullanımı önlemek için IP adresinin geri çevrilemeyen bir özeti o gün boyunca tutulur."],
  ["Kim görür?", "Siparişlerini ve destek mesajlarını yalnız sen ve mağaza yöneticisi görebilir. Yorumların, seçtiğin adla herkese açıktır."],
  ["Nerede durur?", "Veriler Google Firebase’de, site Vercel’de barındırılır. Ürün görsellerinin bir bölümü Unsplash’tan yüklenir."],
  ["Nasıl silerim?", "Profilim sayfasındaki “Hesabımı sil” ile hesabını, sepetini, favorilerini, yorumlarını ve yazışmalarını silebilirsin. Sipariş kayıtlarından kişisel bilgilerin çıkarılır."],
];

export default function Privacy() {
  return <LegalPage title="Gizlilik" intro="NovaMarket örnek bir mağazadır. Denerken gerçek adres ya da telefon yazman gerekmez." sections={SECTIONS} />;
}
