import { formatMoney } from "../../lib/format";
import ProductImage from "../product/ProductImage";

export default function ProductLine({ product, children }) {
  return (
    <li className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
      <ProductImage src={product.image} alt="" width={56} className="size-14 shrink-0 rounded-xl" />
      <div className="min-w-0 grow">
        <p className="truncate font-bold">{product.name}</p>
        <p className="muted text-sm">
          {formatMoney(product.price)} · <span className={product.stock > 0 ? "" : "font-bold text-red-600 dark:text-red-400"}>{product.stock} adet</span>
        </p>
      </div>
      {children}
    </li>
  );
}
