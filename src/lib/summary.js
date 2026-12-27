import { DAY, turkeyDay } from "../../shared/day.js";
import { roundMoney } from "../../shared/pricing.js";

export const SUMMARY_DAYS = 14;
const LOW_STOCK = 5;
const millis = (value) => value?.toMillis?.() ?? value ?? 0;

/** Son günlerin özeti. İptal edilen sipariş ciroya ve satışa girmez. */
export function summarize(orders, products, now = Date.now()) {
  const days = Array.from({ length: SUMMARY_DAYS }, (_, index) => ({ day: turkeyDay(now - (SUMMARY_DAYS - 1 - index) * DAY), revenue: 0, count: 0 }));
  const byDay = new Map(days.map((item) => [item.day, item]));
  const statuses = {};
  const sales = new Map();
  for (const order of orders) {
    const day = byDay.get(turkeyDay(millis(order.createdAt)));
    if (!day) continue;
    statuses[order.status] = (statuses[order.status] ?? 0) + 1;
    if (order.status === "cancelled") continue;
    day.revenue = roundMoney(day.revenue + order.total);
    day.count += 1;
    for (const { id, name, quantity } of order.items) sales.set(id, { id, name, units: (sales.get(id)?.units ?? 0) + quantity });
  }
  const count = days.reduce((sum, day) => sum + day.count, 0);
  const revenue = roundMoney(days.reduce((sum, day) => sum + day.revenue, 0));
  return {
    days, statuses, count, revenue,
    average: count ? roundMoney(revenue / count) : 0,
    best: [...sales.values()].sort((a, b) => b.units - a.units || a.name.localeCompare(b.name, "tr")).slice(0, 5),
    low: products.filter((product) => product.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, "tr")),
  };
}

/** Grafiğin üst sınırı ve ara çizgileri: 1, 2, 5 ve katları. */
export function axisTicks(max, parts = 4) {
  if (max <= 0) return [0];
  const raw = max / parts;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].find((value) => value * power >= raw) * power;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step);
}
