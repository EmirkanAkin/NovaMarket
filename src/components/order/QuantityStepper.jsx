import { MinusIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useCart } from "../../contexts/CartContext";

export default function QuantityStepper({ line }) {
  const { setQuantity } = useCart();
  const { product, quantity } = line;
  const button = "flex size-9 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-300 dark:hover:bg-gray-800";
  return (
    <div className="flex items-center rounded-2xl border border-gray-200 p-0.5 dark:border-gray-700">
      <button
        type="button"
        className={button}
        onClick={() => setQuantity(product, quantity - 1)}
        aria-label={quantity > 1 ? `${product.name} adedini azalt` : `${product.name} ürününü sepetten çıkar`}
      >
        {quantity > 1 ? <MinusIcon className="size-4" /> : <TrashIcon className="size-4" />}
      </button>
      <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">{quantity}</span>
      <button type="button" className={button} onClick={() => setQuantity(product, quantity + 1)} aria-label={`${product.name} adedini artır`}>
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
