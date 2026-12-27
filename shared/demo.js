// Deneme hesabı: üyelik istemez, bir gün yaşar. Siparişleri ve stoğu gerçek mağazadan ayrı durur.
// Kimliği "demo-2026-01-05-…" biçimindedir; gün kimliğin içinde olduğu için eskiyenler başka bir alan okunmadan bulunur.
import { turkeyDay } from "./day.js";

export const DEMO_PREFIX = "demo-";
const DEMO_UID = /^demo-(\d{4}-\d{2}-\d{2})-/;

export const isDemoId = (id) => DEMO_UID.test(id ?? "");
export const isDemoOver = (uid, now = Date.now()) => DEMO_UID.exec(uid)?.[1] !== turkeyDay(now);
/** Deneme siparişleri herkese açık panelde göründüğü için ayrı koleksiyondadır. */
export const ordersOf = (id) => (isDemoId(id) ? "demoOrders" : "orders");

export const DEMO_BONUS = 500;
/** Panel herkese açık: ziyaretçi gerçek adresini yazamasın diye adres hep budur. */
export const DEMO_ADDRESS = {
  fullName: "Deneme Müşterisi",
  phone: "0555 000 00 00",
  city: "İzmir",
  line: "Örnek Mahallesi, Deneme Sokak No: 1",
};

/** Deneme siparişi verildikten bu kadar sonra kendiliğinden ilerler. */
export const DEMO_STEPS = [
  { status: "preparing", after: 15_000 },
  { status: "shipped", after: 35_000 },
  { status: "delivered", after: 60_000 },
];

/** Siparişin henüz geçmediği adımlar. İptal ve teslim son durumdur. */
export function stepsLeft(status) {
  if (status === "cancelled") return [];
  return DEMO_STEPS.slice(DEMO_STEPS.findIndex((step) => step.status === status) + 1);
}
