import { useMemo, useState } from "react";
import { ORDER_STEPS } from "../../../shared/orders";
import { formatMoney } from "../../lib/format";
import { axisTicks, SUMMARY_DAYS, summarize } from "../../lib/summary";
import StatusBadge from "../order/StatusBadge";

const short = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });
const dayLabel = (day) => short.format(Date.parse(day));
const axisLabel = (value) => (value >= 1_000_000 ? `${(value / 1_000_000).toLocaleString("tr")} mn` : value >= 1000 ? `${(value / 1000).toLocaleString("tr")} bin` : value);

function RevenueChart({ days }) {
  const [active, setActive] = useState(null);
  const ticks = axisTicks(Math.max(...days.map((day) => day.revenue)));
  const top = ticks.at(-1) || 1;
  const shown = days[active];
  return (
    <figure className="card p-6 lg:col-span-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Günlük ciro (TL)</h2>
        <p className="muted text-sm tabular-nums" aria-live="polite">
          {shown ? `${dayLabel(shown.day)}: ${formatMoney(shown.revenue)}, ${shown.count} sipariş` : `Son ${SUMMARY_DAYS} gün`}
        </p>
      </figcaption>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-3" onPointerLeave={() => setActive(null)}>
        <div className="muted relative h-48 w-12 text-right text-xs tabular-nums" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>{axisLabel(tick)}</span>
          ))}
        </div>
        <div className="relative h-48" role="img" aria-label={`Son ${SUMMARY_DAYS} günün cirosu. Sayılar aşağıdaki tabloda.`}>
          {ticks.map((tick) => (
            <span key={tick} className={`absolute inset-x-0 border-t ${tick === 0 ? "border-gray-300 dark:border-gray-600" : "border-gray-100 dark:border-gray-800"}`} style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
          <div className="absolute inset-0 grid grid-cols-14">
            {days.map((day, index) => (
              <span key={day.day} onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)} className="flex h-full items-end justify-center">
                <span
                  className={`w-3/5 max-w-6 rounded-t bg-indigo-600 transition-opacity dark:bg-indigo-400 ${active === null || active === index ? "" : "opacity-40"}`}
                  style={{ height: `${(day.revenue / top) * 100}%` }}
                />
              </span>
            ))}
          </div>
        </div>
        <span />
        <div className="muted mt-2 grid grid-cols-14 text-xs" aria-hidden="true">
          {days.map((day, index) => (
            <span key={day.day} className="relative h-4">
              {(SUMMARY_DAYS - 1 - index) % 3 === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{dayLabel(day.day)}</span>}
            </span>
          ))}
        </div>
      </div>
      <details className="mt-5 text-sm">
        <summary className="muted font-semibold">Tablo olarak göster</summary>
        <table className="mt-3 w-full text-left tabular-nums">
          <thead className="muted text-xs"><tr><th className="py-1.5">Gün</th><th className="text-right">Sipariş</th><th className="text-right">Ciro</th></tr></thead>
          <tbody>
            {days.toReversed().map((day) => (
              <tr key={day.day} className="border-t border-gray-100 dark:border-gray-800">
                <td className="py-1.5">{dayLabel(day.day)}</td><td className="text-right">{day.count}</td><td className="text-right">{formatMoney(day.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function Panel({ title, empty, children }) {
  return (
    <section className="card p-6">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {empty ? <p className="muted text-sm">{empty}</p> : children}
    </section>
  );
}

/** Panelin ilk ekranı. Gerçek yönetim paneli de herkese açık panel de bunu kullanır. */
export default function Summary({ orders, products }) {
  const { days, statuses, count, revenue, average, best, low } = useMemo(() => summarize(orders, products), [orders, products]);
  const tiles = [
    [`${SUMMARY_DAYS} günlük ciro`, formatMoney(Math.round(revenue))],
    [`${SUMMARY_DAYS} günde sipariş`, count],
    ["Ortalama sepet", formatMoney(Math.round(average))],
    ["Stoğu azalan ürün", low.length],
  ];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <dl className="card grid grid-cols-2 gap-6 p-6 lg:col-span-2 lg:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label}>
            <dt className="muted text-sm">{label}</dt>
            <dd className="mt-1 text-xl font-black sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
      <RevenueChart days={days} />
      <Panel title="Çok satanlar" empty={best.length === 0 && "Bu dönemde satış yok."}>
        <ul className="space-y-3">
          {best.map((item) => (
            <li key={item.id}>
              <p className="truncate text-sm font-semibold">{item.name}</p>
              <p className="mt-1 flex items-center gap-2">
                <span className="h-3 rounded-r bg-indigo-600 dark:bg-indigo-400" style={{ width: `${(item.units / best[0].units) * 80}%` }} />
                <span className="text-sm font-bold tabular-nums">{item.units}</span>
              </p>
            </li>
          ))}
        </ul>
      </Panel>
      <div className="space-y-6">
        <Panel title="Sipariş durumları" empty={Object.keys(statuses).length === 0 && "Bu dönemde sipariş yok."}>
          <ul className="space-y-2.5">
            {[...ORDER_STEPS, "cancelled"].filter((status) => statuses[status]).map((status) => (
              <li key={status} className="flex items-center justify-between">
                <StatusBadge status={status} /><span className="font-bold tabular-nums">{statuses[status]}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Stoğu azalanlar" empty={low.length === 0 && "Bütün ürünlerin stoğu yeterli."}>
          <ul className="space-y-2.5 text-sm">
            {low.slice(0, 6).map((product) => (
              <li key={product.id} className="flex justify-between gap-4">
                <span className="truncate">{product.name}</span>
                <span className={`shrink-0 font-bold ${product.stock > 0 ? "" : "text-red-600 dark:text-red-400"}`}>{product.stock > 0 ? `${product.stock} adet` : "Tükendi"}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
