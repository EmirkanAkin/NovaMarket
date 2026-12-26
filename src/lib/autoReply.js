import { FREE_SHIPPING_FROM, SHIPPING_FEE } from "../../shared/pricing";
import { searchKey } from "./format";

const ANSWERS = [
  [["iptal"], "Hazırlanmaya başlamamış siparişini Siparişlerim sayfasından iptal edebilirsin."],
  [["iade"], "İade için sipariş numaranla buraya yaz; ekip sana yol gösterir."],
  [["kargo", "teslim"], `Kargo ${SHIPPING_FEE} TL, ${FREE_SHIPPING_FROM} TL ve üzeri siparişlerde ücretsiz. Siparişinin durumunu Siparişlerim sayfasından izleyebilirsin.`],
  [["bonus", "indirim", "kampanya"], "Teslim edilen siparişlerin %2’si bonus olarak hesabına eklenir. Ödeme adımında “Bonus kullan” seçeneğiyle harcayabilirsin."],
  [["sifre", "hesap"], "Şifreni Profilim → Güvenlik bölümünden değiştirebilir, unuttuysan giriş ekranından sıfırlayabilirsin."],
  [["odeme", "kart"], "NovaMarket örnek bir mağazadır: gerçek ödeme alınmaz ve kart bilgisi istenmez."],
  [["merhaba", "selam"], "Merhaba! Hangi konuda yardımcı olabilirim?"],
];

/** Bilinen bir konu varsa hazır yanıtı, yoksa null döner. */
export function autoReply(text) {
  const key = searchKey(text);
  return ANSWERS.find(([words]) => words.some((word) => key.includes(word)))?.[1] ?? null;
}
