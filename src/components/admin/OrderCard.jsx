import { formatMoney, formatTime, orderCode } from "../../lib/format";
import StatusBadge from "../order/StatusBadge";

export default function OrderCard({ order, customer, own = false, children }) {
  const { address } = order;
  return (
    <li className={`card p-5 ${own ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-500" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-bold">Sipariş {orderCode(order.id)} <StatusBadge status={order.status} /></p>
          <p className="muted mt-1 text-sm">
            {formatTime(order.createdAt)} · {own ? <strong className="text-indigo-600 dark:text-indigo-400">{customer}</strong> : customer}
          </p>
        </div>
        <p className="text-xl font-black">{formatMoney(order.total)}</p>
      </div>
      <p className="mt-3 text-sm">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
      {address && (
        <p className="muted mt-2 text-sm break-words">
          {[address.fullName, address.phone, address.line, address.city].filter(Boolean).join(", ")}
        </p>
      )}
      {children}
    </li>
  );
}
