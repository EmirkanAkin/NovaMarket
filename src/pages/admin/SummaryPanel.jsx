import { collection, limit, onSnapshot, orderBy, query, Timestamp, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { DAY, dayStart, turkeyDay } from "../../../shared/day";
import Summary from "../../components/admin/Summary";
import FormError from "../../components/ui/FormError";
import Spinner from "../../components/ui/Spinner";
import { useCatalog } from "../../contexts/CatalogContext";
import { db } from "../../firebase/firestore";
import { SUMMARY_DAYS } from "../../lib/summary";

const MOST = 500;

export default function SummaryPanel() {
  const { products, status } = useCatalog();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const from = Timestamp.fromMillis(dayStart(turkeyDay()) - (SUMMARY_DAYS - 1) * DAY);
    return onSnapshot(
      query(collection(db, "orders"), where("createdAt", ">=", from), orderBy("createdAt", "desc"), limit(MOST)),
      (snapshot) => setOrders(snapshot.docs.map((item) => item.data())),
      () => setFailed(true),
    );
  }, []);

  if (failed || status === "error") return <FormError>Özet yüklenemedi. Sayfayı yenile.</FormError>;
  if (!orders || status === "loading") return <Spinner />;
  return (
    <>
      <Summary orders={orders} products={products} />
      {orders.length === MOST && <p className="muted mt-4 text-sm">Özet, son {MOST} siparişe göre hesaplandı.</p>}
    </>
  );
}
