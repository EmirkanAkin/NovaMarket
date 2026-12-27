import { HeartIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import ProductCard from "../../components/product/ProductCard";
import Spinner from "../../components/ui/Spinner";
import { useCatalog } from "../../contexts/CatalogContext";
import { useWishlist } from "../../contexts/WishlistContext";
import { useTitle } from "../../lib/useTitle";

export default function Favorites() {
  useTitle("Favorilerim");
  const { ids, ready } = useWishlist();
  const { byId, status } = useCatalog();
  if (status === "loading" || !ready) return <Spinner />;
  const products = ids.map((id) => byId.get(id)).filter(Boolean);
  return (
    <>
      <h1 className="title mb-6">Favorilerim</h1>
      {products.length === 0 ? (
        <EmptyState icon={HeartIcon} title="Favori ürünün yok" text="Ürünlerdeki kalbe dokununca burada toplanır. Giriş yaparsan her cihazında aynı liste açılır.">
          <Link to="/" className="btn btn-primary">Ürünlere bak</Link>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </>
  );
}
