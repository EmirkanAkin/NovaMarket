import LegalPage from "../components/LegalPage";

const SECTIONS = [
  ["Ne saklanır?", "Hesabın için adın ve e-postan; sipariş verirsen yazdığın ad, telefon ve adres; sepetin, yorumların ve destek ekibine yazdığın mesajlar. Şifreni Firebase Authentication saklar, biz göremeyiz."],
  ["Ne saklanmaz?", "Kart bilgisi hiç istenmez. Reklam ya da ziyaretçi izleme aracı kullanılmaz. Favorilerin ve giriş yapmadan oluşturduğun sepet yalnız kendi cihazında durur."],
  ["Kim görür?", "Siparişlerini ve destek mesajlarını yalnız sen ve mağaza yöneticisi görebilir. Yorumların, seçtiğin adla herkese açıktır."],
  ["Nerede durur?", "Veriler Google Firebase’de, site Vercel’de barındırılır. Ürün görselleri Unsplash’tan yüklenir."],
  ["Nasıl silerim?", "Profilim sayfasındaki “Hesabımı sil” ile hesabını, sepetini, yorumlarını ve yazışmalarını silebilirsin. Sipariş kayıtlarından kişisel bilgilerin çıkarılır."],
];

export default function Privacy() {
  return <LegalPage title="Gizlilik" intro="NovaMarket örnek bir mağazadır. Denerken gerçek adres ya da telefon yazman gerekmez." sections={SECTIONS} />;
}
