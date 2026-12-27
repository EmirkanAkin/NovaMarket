import LegalPage from "../../components/ui/LegalPage";

const SECTIONS = [
  ["Bu bir gösterim projesidir", "Buradaki ürünler satılık değildir. Verilen siparişler bir satış sözleşmesi oluşturmaz, ücret alınmaz ve gönderim yapılmaz."],
  ["Ürün bilgileri", "Marka ve model adları sahiplerine aittir; fiyat ve stok örnektir, görseller temsilîdir."],
  ["Hesabın", "Hesabının şifresini korumak senin sorumluluğundadır. Hakaret, spam ya da başkasına ait kişisel bilgi içeren yorumlar silinebilir."],
  ["Kaynak kodu", "Proje MIT lisansıyla açık kaynaktır; GitHub deposundan inceleyebilirsin."],
];

export default function Terms() {
  return <LegalPage title="Kullanım koşulları" intro="Siteyi denemeden önce bilmen gerekenler." sections={SECTIONS} />;
}
