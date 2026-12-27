import { Link } from "react-router-dom";

const COLUMNS = [
  { title: "Alışveriş", links: [["/", "Tüm ürünler"], ["/cart", "Sepetim"], ["/favorites", "Favorilerim"], ["/orders", "Siparişlerim"]] },
  { title: "Destek", links: [["/support", "Yardım merkezi"], ["/support#sss", "Sık sorulanlar"], ["/panel", "Yönetim panelini gez"]] },
  { title: "Yasal", links: [["/privacy", "Gizlilik"], ["/terms", "Kullanım koşulları"]] },
];

export default function Footer() {
  return (
    <footer className="border-t border-gray-200/70 bg-white pt-12 pb-24 md:pb-10 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <p className="text-xl font-black tracking-tighter italic">
            NOVA<span className="text-indigo-600 dark:text-indigo-400">MARKET</span>
          </p>
          <p className="muted mt-3 max-w-xs text-sm leading-relaxed">
            Örnek bir teknoloji mağazası. Gerçek ödeme alınmaz, ürün gönderilmez; ürün görselleri temsilîdir.
          </p>
          <a href="https://github.com/EmirkanAkin/NovaMarket" target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-bold text-indigo-600 hover:underline dark:text-indigo-400">
            Kaynak kodu GitHub’da
          </a>
        </div>
        {COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <h2 className="mb-3 text-sm font-bold">{title}</h2>
            <ul className="space-y-1">
              {links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="muted inline-block py-1.5 text-sm hover:text-indigo-600 dark:hover:text-indigo-400">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
