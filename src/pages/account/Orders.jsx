import { ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import { collection, limit, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { ordersOf } from "../../../shared/demo";
import { nextStatuses } from "../../../shared/orders";
import EmptyState from "../../components/ui/EmptyState";
import OrderProgress from "../../components/order/OrderProgress";
import ProductImage from "../../components/product/ProductImage";
import Spinner from "../../components/ui/Spinner";
import StatusBadge from "../../components/order/StatusBadge";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../firebase/firestore";
import { useTitle } from "../../lib/useTitle";
import { useDemoClock } from "../../lib/useDemoClock";
import { request } from "../../lib/api";
import { formatDate, formatMoney, orderCode } from "../../lib/format";

const PAGE = 10;
const NONE = [];

function Order({ order }) {
  const [cancelling, setCancelling] = useState(false);
  const cancel = async () => {
    if (!window.confirm("Bu sipariş iptal edilsin mi?")) return;
    setCancelling(true);
    try {
      await request("orders", { method: "PATCH", body: { orderId: order.id, status: "cancelled" } });
      toast.success("Sipariş iptal edildi.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <li className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 sm:px-6 dark:border-gray-800">
        <div>
          <h2 className="font-bold">Sipariş {orderCode(order.id)}</h2>
          <p className="muted text-sm">{formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="space-y-6 p-5 sm:p-6">
        <OrderProgress status={order.status} />
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4">
              <Link to={`/product/${item.id}`} className="size-14 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                <ProductImage src={item.image} alt="" width={56} className="size-full" />
              </Link>
              <span className="min-w-0 grow text-sm font-semibold">
                {item.name} <span className="muted font-normal">× {item.quantity}</span>
              </span>
              <span className="text-sm font-bold whitespace-nowrap">{formatMoney(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-gray-200 pt-4 dark:border-gray-800">
          <p className="muted text-sm">
            {order.shipping ? `Kargo ${formatMoney(order.shipping)}` : "Kargo ücretsiz"}
            {order.bonusUsed > 0 && ` · ${formatMoney(order.bonusUsed)} bonus kullanıldı`}
          </p>
          <div className="flex items-center gap-4">
            {nextStatuses(order.status, false).includes("cancelled") && (
              <button type="button" onClick={cancel} disabled={cancelling} className="btn btn-danger">İptal et</button>
            )}
            <p className="text-xl font-black">{formatMoney(order.total)}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Orders() {
  useTitle("Siparişlerim");
  const { user, isDemo } = useAuth();
  const [size, setSize] = useState(PAGE);
  const [state, setState] = useState({ status: "loading", orders: [] });

  useEffect(
    () =>
      onSnapshot(
        // Deneme hesabı günde en çok 10 sipariş verebilir; sıralamayı sunucuya yaptırmaya değmez.
        query(collection(db, ordersOf(user.uid)), where("userId", "==", user.uid), ...(isDemo ? [] : [orderBy("createdAt", "desc")]), limit(size)),
        (snapshot) => {
          const orders = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
          setState({ status: "ready", orders: orders.sort((a, b) => b.createdAt - a.createdAt) });
        },
        (error) => {
          console.error(error);
          setState({ status: "error", orders: [] });
        },
      ),
    [user.uid, isDemo, size],
  );
  useDemoClock(isDemo ? state.orders : NONE);

  if (state.status === "loading") return <Spinner />;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="title mb-6">Siparişlerim</h1>
      {state.status === "error" && <EmptyState title="Siparişler yüklenemedi" text="Sayfayı yenileyip yeniden dene." />}
      {state.status === "ready" && state.orders.length === 0 && (
        <EmptyState icon={ClipboardDocumentListIcon} title="Henüz siparişin yok" text="Verdiğin siparişler ve durumları burada görünür.">
          <Link to="/" className="btn btn-primary">Ürünlere bak</Link>
        </EmptyState>
      )}
      {isDemo && state.orders.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100">
          <p className="min-w-60 flex-1">Deneme siparişi yaklaşık bir dakikada kendiliğinden teslim edilir. Aynı anda mağaza tarafında da görünür.</p>
          <Link to="/panel/orders" className="btn btn-primary">Yönetim panelinde gör</Link>
        </div>
      )}
      <ul className="space-y-6">{state.orders.map((order) => <Order key={order.id} order={order} />)}</ul>
      {state.orders.length === size && !isDemo && (
        <button type="button" onClick={() => setSize(size + PAGE)} className="btn btn-quiet mx-auto mt-6 flex">Daha eski siparişler</button>
      )}
    </div>
  );
}
