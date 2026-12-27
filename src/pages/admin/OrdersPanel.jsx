import { collection, getAggregateFromServer, limit, onSnapshot, orderBy, query, sum, count, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { nextStatuses, STATUS_LABELS } from "../../../shared/orders";
import OrderCard from "../../components/admin/OrderCard";
import FormError from "../../components/ui/FormError";
import Spinner from "../../components/ui/Spinner";
import { db } from "../../firebase/firestore";
import { request } from "../../lib/api";
import { formatMoney, orderCode } from "../../lib/format";

const PAGE = 20;

function OrderRow({ order }) {
  const [saving, setSaving] = useState(false);
  const options = nextStatuses(order.status, true);
  const change = async (event) => {
    const status = event.target.value;
    if (["delivered", "cancelled"].includes(status) && !window.confirm(`Sipariş "${STATUS_LABELS[status]}" yapılsın mı? Bu geri alınamaz.`)) return;
    setSaving(true);
    try {
      await request("orders", { method: "PATCH", body: { orderId: order.id, status } });
      toast.success("Sipariş güncellendi.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <OrderCard order={order} customer={order.userEmail || "Silinmiş hesap"}>
      {options.length > 0 && (
        <select aria-label={`Sipariş ${orderCode(order.id)} durumu`} value={order.status} onChange={change} disabled={saving} className="field mt-4 w-auto">
          <option value={order.status}>{STATUS_LABELS[order.status]}</option>
          {options.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </select>
      )}
    </OrderCard>
  );
}

export default function OrdersPanel() {
  const [orders, setOrders] = useState(null);
  const [size, setSize] = useState(PAGE);
  const [totals, setTotals] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(size)),
        (snapshot) => setOrders(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
        () => setFailed(true),
      ),
    [size],
  );

  // Ciro bütün siparişleri indirmeden sunucuda toplanır.
  useEffect(() => {
    getAggregateFromServer(query(collection(db, "orders"), where("status", "==", "delivered")), { revenue: sum("total"), orders: count() })
      .then((snapshot) => setTotals(snapshot.data()))
      .catch((error) => console.error(error));
  }, [orders]);

  if (failed) return <FormError>Siparişler yüklenemedi. Sayfayı yenile.</FormError>;
  if (!orders) return <Spinner />;
  return (
    <div className="mx-auto max-w-4xl">
      {totals && (
        <p className="muted mb-5 text-sm">
          Teslim edilen {totals.orders} siparişten toplam <strong className="text-gray-900 dark:text-white">{formatMoney(totals.revenue)}</strong>
        </p>
      )}
      {orders.length === 0 && <p className="card muted p-8 text-center text-sm">Henüz sipariş yok.</p>}
      <ul className="space-y-4">{orders.map((order) => <OrderRow key={order.id} order={order} />)}</ul>
      {orders.length === size && (
        <button type="button" onClick={() => setSize(size + PAGE)} className="btn btn-quiet mx-auto mt-6 flex">Daha eski siparişler</button>
      )}
    </div>
  );
}
