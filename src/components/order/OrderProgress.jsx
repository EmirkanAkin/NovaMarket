import { CheckIcon } from "@heroicons/react/24/outline";
import { ORDER_STEPS, STATUS_LABELS } from "../../../shared/orders";

export default function OrderProgress({ status }) {
  if (status === "cancelled") return null;
  const current = ORDER_STEPS.indexOf(status);
  return (
    <ol className="isolate grid grid-cols-4">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} aria-current={index === current ? "step" : undefined} className="relative flex flex-col items-center text-center">
            {index > 0 && (
              <span className={`absolute top-4 right-1/2 h-0.5 w-full ${done ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-700"}`} />
            )}
            <span
              className={`relative z-1 flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                done ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-300"
              }`}
            >
              {index < current || status === "delivered" ? <CheckIcon className="size-4 stroke-[3]" /> : index + 1}
            </span>
            <span className={`mt-2 text-xs ${index === current ? "font-bold text-indigo-600 dark:text-indigo-400" : "muted"}`}>{STATUS_LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
