import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import CartLine from "../../components/order/CartLine";
import EmptyState from "../../components/ui/EmptyState";
import OrderSummary from "../../components/order/OrderSummary";
import Spinner from "../../components/ui/Spinner";
import { useCart } from "../../contexts/CartContext";
import { useTitle } from "../../lib/useTitle";

export default function Cart() {
  useTitle("Sepetim");
  const { ready, lines, sellable, summary, clear } = useCart();
  if (!ready) return <Spinner />;
  if (lines.length === 0) {
    return (
      <EmptyState icon={ShoppingBagIcon} title="Sepetin boş" text="Beğendiğin ürünleri sepete ekleyince burada görürsün.">
        <Link to="/" className="btn btn-primary">Ürünlere bak</Link>
      </EmptyState>
    );
  }
  return (
    <>
      <div className="mb-6 flex items-end justify-between">
        <h1 className="title">Sepetim</h1>
        <button type="button" onClick={() => window.confirm("Sepet boşaltılsın mı?") && clear()} className="muted py-2 text-sm font-semibold hover:text-red-600">
          Sepeti boşalt
        </button>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <ul className="card divide-y divide-gray-200 px-5 sm:px-6 dark:divide-gray-800">
          {lines.map((line) => <CartLine key={line.product.id} line={line} />)}
        </ul>
        <aside className="card p-6 lg:sticky lg:top-28">
          <h2 className="mb-5 text-lg font-bold">Özet</h2>
          <OrderSummary summary={summary} />
          <Link to="/checkout" aria-disabled={sellable.length === 0} className={`btn btn-primary mt-6 w-full ${sellable.length === 0 ? "pointer-events-none opacity-50" : ""}`}>
            Siparişi tamamla
          </Link>
        </aside>
      </div>
    </>
  );
}
