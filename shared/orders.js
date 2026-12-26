export const ORDER_STEPS = ["received", "preparing", "shipped", "delivered"];

export const STATUS_LABELS = {
  received: "Sipariş alındı",
  preparing: "Hazırlanıyor",
  shipped: "Kargoda",
  delivered: "Teslim edildi",
  cancelled: "İptal edildi",
};

const ADMIN_TRANSITIONS = {
  received: ["preparing", "shipped", "delivered", "cancelled"],
  preparing: ["received", "shipped", "delivered", "cancelled"],
  shipped: ["preparing", "delivered"],
  // Teslim ve iptal son durumdur: bonus ve stok bu geçişlerde bir kez işlenir.
  delivered: [],
  cancelled: [],
};

export function nextStatuses(status, isAdmin) {
  if (isAdmin) return ADMIN_TRANSITIONS[status] ?? [];
  return status === "received" ? ["cancelled"] : [];
}
