import { Link } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import Price from "../product/Price";
import ProductImage from "../product/ProductImage";
import QuantityStepper from "./QuantityStepper";

export default function CartLine({ line, onNavigate }) {
  const { remove } = useCart();
  const { product, available } = line;
  return (
    <li className="flex gap-4 py-5">
      <Link to={`/product/${product.id}`} onClick={onNavigate} className="size-20 shrink-0 overflow-hidden rounded-2xl bg-gray-100 sm:size-24 dark:bg-gray-800">
        <ProductImage src={product.image} alt="" width={96} className="size-full" />
      </Link>
      <div className="min-w-0 grow">
        <Link to={`/product/${product.id}`} onClick={onNavigate} className="line-clamp-2 leading-snug font-bold hover:text-indigo-600 dark:hover:text-indigo-400">
          {product.name}
        </Link>
        <div className="mt-1"><Price product={product} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {available ? <QuantityStepper line={line} /> : <span className="text-sm font-bold text-red-600 dark:text-red-400">Tükendi, siparişe eklenmez</span>}
          <button type="button" onClick={() => remove(product)} className="muted py-2 text-sm font-semibold hover:text-red-600 dark:hover:text-red-400">
            Kaldır
          </button>
        </div>
      </div>
    </li>
  );
}
