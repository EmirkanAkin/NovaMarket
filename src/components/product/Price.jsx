import { useCatalog } from "../../contexts/CatalogContext";
import { formatMoney } from "../../lib/format";

export default function Price({ product, large = false }) {
  const { priceOf, campaign } = useCatalog();
  const price = priceOf(product);
  const discounted = price < product.price;
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-black tracking-tight text-gray-900 dark:text-white ${large ? "text-4xl" : "text-lg sm:text-xl"}`}>{formatMoney(price)}</span>
      {discounted && (
        <>
          <s className="muted text-sm">{formatMoney(product.price)}</s>
          <span className="rounded-lg bg-red-100 px-1.5 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">%{campaign.percent}</span>
        </>
      )}
    </span>
  );
}
