// Herkese açık panelin örnek verisi. Veritabanında durmaz: günün tarihinden üretilir, bu yüzden bozulamaz ve
// aynı gün herkese aynı görünür. Adların hepsi uydurmadır.
import { DAY, dayStart, turkeyDay } from "../../shared/day.js";
import { quote } from "../../shared/pricing.js";
import { SUMMARY_DAYS } from "./summary.js";

const HOUR = 3_600_000;
const CUSTOMERS = [
  ["Elif Kaya", "Ankara"], ["Mert Demir", "İstanbul"], ["Zeynep Arslan", "Bursa"], ["Can Yıldız", "Antalya"],
  ["Defne Şahin", "İzmir"], ["Emre Koç", "Eskişehir"], ["Selin Aydın", "Adana"], ["Kerem Öztürk", "İstanbul"],
  ["Nehir Polat", "Trabzon"], ["Baran Çelik", "Diyarbakır"], ["İpek Güneş", "Konya"], ["Ozan Kurt", "Samsun"],
];

/** Aynı metin için hep aynı sayı dizisini veren üreteç (mulberry32). */
function randomFrom(text) {
  let state = 0;
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 2_654_435_761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function statusAt(age, luck) {
  if (luck < 0.07) return "cancelled";
  if (age < 3 * HOUR) return "received";
  if (age < 20 * HOUR) return "preparing";
  return age < 52 * HOUR ? "shipped" : "delivered";
}

export function sampleOrders(products, now = Date.now()) {
  if (products.length === 0) return [];
  // Ucuz ürünler daha çok satılır.
  const shelf = [...products].sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
  const orders = [];
  for (let ago = 0; ago < SUMMARY_DAYS; ago += 1) {
    const day = turkeyDay(now - ago * DAY);
    const random = randomFrom(day);
    const total = 4 + Math.floor(random() * 6);
    for (let index = 0; index < total; index += 1) {
      const at = dayStart(day) + Math.floor((8 + random() * 15.5) * HOUR);
      const [fullName, city] = CUSTOMERS[Math.floor(random() * CUSTOMERS.length)];
      const picks = new Set(Array.from({ length: random() < 0.3 ? 2 : 1 }, () => shelf[Math.floor(random() ** 1.8 * shelf.length)]));
      const lines = [...picks].map((product) => ({ product, quantity: product.price < 3000 && random() < 0.35 ? 2 : 1 }));
      const luck = random();
      const code = Math.floor(random() * 0xffffffff).toString(16).padStart(8, "0");
      if (at > now) continue;
      const { items, total: sum } = quote(lines);
      orders.push({
        id: `ornek_${code}`,
        createdAt: at,
        status: statusAt(now - at, luck),
        total: sum,
        address: { fullName, city },
        items: items.map(({ product, quantity, price }) => ({ id: product.id, name: product.name, image: product.image, price, quantity })),
      });
    }
  }
  return orders.sort((a, b) => b.createdAt - a.createdAt);
}

const CHATS = [
  { userEmail: "Mert Demir", status: "open", ago: 0.6, lines: [["user", "Merhaba, dün verdiğim siparişe not ekleyebilir miyim?"], ["user", "Kapıda zil çalışmıyor, kurye arasın istiyorum."]] },
  { userEmail: "Zeynep Arslan", status: "answered", ago: 3, lines: [["user", "Kulaklık iki cihaza aynı anda bağlanıyor mu?"], ["admin", "Evet, telefona ve bilgisayara aynı anda bağlanır."], ["user", "Beyazı ne zaman gelir?"], ["admin", "Önümüzdeki hafta stokta olacak. Favorilerine eklersen kolayca bulursun."]] },
  { userEmail: "Can Yıldız", status: "resolved", ago: 27, lines: [["user", "Yanlış adres yazmışım, düzeltebilir misiniz?"], ["admin", "Siparişin henüz hazırlanmamış. İptal edip doğru adresle yeniden verebilirsin."], ["user", "Yaptım, teşekkürler!"]] },
  { userEmail: "Selin Aydın", status: "resolved", ago: 51, lines: [["user", "Bonusum ne zaman yatar?"], ["admin", "Sipariş teslim edilince %2’si hesabına eklenir."]] },
];

export const sampleChats = (now = Date.now()) =>
  CHATS.map(({ lines, ago, ...chat }, index) => {
    const lastAt = now - ago * HOUR;
    const messages = lines.map(([sender, text], line) => ({ id: `${index}-${line}`, sender, text, createdAt: lastAt - (lines.length - 1 - line) * 7 * 60_000 }));
    return { ...chat, id: String(index), lastAt, lastText: messages.at(-1).text, messages };
  });
