import { ChatBubbleLeftRightIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { FREE_SHIPPING_FROM, MAX_QUANTITY, SHIPPING_FEE } from "../../../shared/pricing";
import { useTitle } from "../../lib/useTitle";

const FAQ = [
  ["Gerçekten alışveriş yapabilir miyim?", "Hayır. NovaMarket bir yazılım projesi; sipariş akışı baştan sona çalışır ama gerçek ödeme alınmaz ve ürün gönderilmez."],
  ["Kargo ücreti ne kadar?", `${SHIPPING_FEE} TL. ${FREE_SHIPPING_FROM} TL ve üzeri siparişlerde ücretsiz.`],
  ["Siparişimi iptal edebilir miyim?", "Sipariş hazırlanmaya başlamadıysa Siparişlerim sayfasından iptal edebilirsin. Kullandığın bonus hesabına geri döner."],
  ["Bonus nasıl kazanılır ve harcanır?", "Teslim edilen her siparişin ürün tutarının %2’si bonus olur. Siparişi tamamlarken “Bonus kullan” seçeneğiyle düşebilirsin; kargo ücretinde kullanılamaz."],
  ["Bir üründen kaç tane alabilirim?", `Stok yettiği sürece bir siparişte en fazla ${MAX_QUANTITY} adet.`],
  ["Hesabımı nasıl silerim?", "Profilim sayfasının en altındaki “Hesabımı sil” bölümünden."],
];

export default function Support() {
  useTitle("Yardım merkezi");
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="text-center">
        <h1 className="title">Nasıl yardımcı olabiliriz?</h1>
        <p className="muted mt-3">Yanıtı aşağıda bulamazsan destek ekibine yazabilirsin.</p>
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-live-chat"))} className="btn btn-primary mt-6">
          <ChatBubbleLeftRightIcon className="size-5" /> Destek sohbetini aç
        </button>
      </div>
      <section id="sss" className="scroll-mt-28">
        <h2 className="mb-4 text-xl font-black">Sık sorulanlar</h2>
        <div className="space-y-3">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="card group">
              <summary className="flex list-none items-center justify-between gap-4 p-5 font-bold">
                {question}
                <ChevronDownIcon className="size-5 shrink-0 text-indigo-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="muted px-5 pb-5 text-sm leading-relaxed">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <p className="muted text-center text-sm">
        <Link to="/orders" className="font-bold text-indigo-600 hover:underline dark:text-indigo-400">Siparişlerim</Link> sayfasında her siparişin durumunu görebilirsin.
      </p>
    </div>
  );
}
