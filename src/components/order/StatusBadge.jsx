import { STATUS_LABELS } from "../../../shared/orders";

const STYLES = {
  delivered: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  shipped: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  cancelled: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${STYLES[status] ?? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
