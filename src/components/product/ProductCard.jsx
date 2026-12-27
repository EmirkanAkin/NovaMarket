import { HeartIcon as HeartOutline, PlusIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid, StarIcon } from "@heroicons/react/24/solid";
import { Link } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../contexts/WishlistContext";
import Price from "./Price";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, eager = false }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const favorite = has(product.id);
  const soldOut = product.stock <= 0;

  return (
    <article className="card group relative flex h-full flex-col p-3 transition-shadow hover:shadow-xl hover:shadow-indigo-500/10">
      <Link to={`/product/${product.id}`} className="relative block aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
        <ProductImage
          src={product.image}
          alt=""
          width={400}
          eager={eager}
          className={`size-full transition-transform duration-500 group-hover:scale-105 ${soldOut ? "opacity-50 grayscale" : ""}`}
        />
        {(soldOut || product.stock <= 5) && (
          <span className={`absolute bottom-3 left-3 rounded-lg px-2 py-1 text-xs font-bold text-white ${soldOut ? "bg-gray-900" : "bg-amber-700"}`}>
            {soldOut ? "Tükendi" : `Son ${product.stock} ürün`}
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={favorite}
        aria-label={favorite ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`}
        className="absolute top-5 right-5 flex size-11 items-center justify-center rounded-2xl bg-white/90 text-gray-600 shadow-sm backdrop-blur hover:text-red-500 dark:bg-gray-900/90 dark:text-gray-300"
      >
        {favorite ? <HeartSolid className="size-5 text-red-500" /> : <HeartOutline className="size-5" />}
      </button>

      <div className="flex grow flex-col px-1 pt-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="eyebrow">{product.category}</span>
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-xs font-bold text-gray-700 dark:text-gray-300">
              <StarIcon className="size-3.5 text-amber-400" />
              {(product.ratingSum / product.ratingCount).toFixed(1)}
              <span className="muted font-medium">({product.ratingCount})</span>
            </span>
          )}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="line-clamp-2 min-h-12 leading-6 font-bold text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">{product.name}</h3>
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <Price product={product} />
          <button
            type="button"
            onClick={() => add(product)}
            disabled={soldOut}
            aria-label={`${product.name} sepete ekle`}
            className="btn btn-dark size-11 shrink-0 p-0"
          >
            <PlusIcon className="size-5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card animate-pulse p-3" aria-hidden="true">
      <div className="aspect-square rounded-2xl bg-gray-200 dark:bg-gray-800" />
      <div className="space-y-3 px-1 pt-5 pb-2">
        <div className="h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-6 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
    </div>
  );
}
