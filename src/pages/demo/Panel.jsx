import { EyeIcon } from "@heroicons/react/24/outline";
import { collection, doc, limit, onSnapshot, orderBy, query, Timestamp, where } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { dayStart, turkeyDay } from "../../../shared/day";
import { ChatList, Messages } from "../../components/admin/ChatViews";
import OrderCard from "../../components/admin/OrderCard";
import ProductLine from "../../components/admin/ProductLine";
import Summary from "../../components/admin/Summary";
import Tabs from "../../components/admin/Tabs";
import DemoButton from "../../components/auth/DemoButton";
import FormError from "../../components/ui/FormError";
import Spinner from "../../components/ui/Spinner";
import { useAuth } from "../../contexts/AuthContext";
import { useCatalog } from "../../contexts/CatalogContext";
import { db } from "../../firebase/firestore";
import { searchKey } from "../../lib/format";
import { sampleChats, sampleOrders } from "../../lib/sampleShop";
import { useDemoClock } from "../../lib/useDemoClock";
import { useTitle } from "../../lib/useTitle";

const PAGE = 20;

/** Ziyaretçilerin bugünkü deneme siparişleri ve deneme stoğu, canlı. */
function useDemoShop() {
  const [live, setLive] = useState([]);
  const [sold, setSold] = useState({});
  useEffect(() => {
    const today = turkeyDay();
    const onError = (error) => console.error("Deneme siparişleri okunamadı", error);
    const stops = [
      onSnapshot(
        query(collection(db, "demoOrders"), where("createdAt", ">=", Timestamp.fromMillis(dayStart(today))), orderBy("createdAt", "desc"), limit(50)),
        (snapshot) => setLive(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
        onError,
      ),
      onSnapshot(doc(db, "demo", "shop"), (snapshot) => setSold(snapshot.get("day") === today ? snapshot.get("sold") : {}), onError),
    ];
    return () => stops.forEach((stop) => stop());
  }, []);
  useDemoClock(live);
  return { live, sold };
}

function Orders({ orders }) {
  const { user } = useAuth();
  const [size, setSize] = useState(PAGE);
  return (
    <div className="mx-auto max-w-4xl">
      <ul className="space-y-4">
        {orders.slice(0, size).map((order) => {
          const own = Boolean(user) && order.userId === user.uid;
          return <OrderCard key={order.id} order={order} own={own} customer={own ? "Senin siparişin" : order.userId ? "Deneme ziyaretçisi" : "Örnek müşteri"} />;
        })}
      </ul>
      {orders.length > size && (
        <button type="button" onClick={() => setSize(size + PAGE)} className="btn btn-quiet mx-auto mt-6 flex">Daha eski siparişler</button>
      )}
    </div>
  );
}

function Products({ products }) {
  const [search, setSearch] = useState("");
  const key = searchKey(search.trim());
  const visible = products.filter((product) => searchKey(`${product.name} ${product.category}`).includes(key));
  return (
    <div className="mx-auto max-w-4xl">
      <input type="search" aria-label="Ürün ara" placeholder={`${products.length} üründe ara`} value={search} onChange={(event) => setSearch(event.target.value)} className="field mb-4" />
      <ul className="card divide-y divide-gray-200 dark:divide-gray-800">
        {visible.map((product) => <ProductLine key={product.id} product={product} />)}
        {visible.length === 0 && <li className="muted p-6 text-center text-sm">Ürün yok.</li>}
      </ul>
    </div>
  );
}

function Support() {
  const [chats] = useState(() => sampleChats());
  const [selected, setSelected] = useState(chats[0].id);
  const chat = chats.find((item) => item.id === selected);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
      <ChatList chats={chats} selected={selected} onSelect={setSelected} />
      <section className="card flex h-[34rem] flex-col overflow-hidden">
        <h2 className="border-b border-gray-200 p-4 font-bold dark:border-gray-800">{chat.userEmail}</h2>
        <Messages messages={chat.messages} />
      </section>
    </div>
  );
}

const TABS = {
  summary: { label: "Özet", panel: Summary },
  orders: { label: "Siparişler", panel: Orders },
  products: { label: "Ürünler", panel: Products },
  support: { label: "Destek", panel: Support },
};

/** Yönetim panelinin herkese açık, yalnız gösteren hâli. */
export default function Panel() {
  useTitle("Yönetim paneli (deneme)");
  const { tab = "summary" } = useParams();
  const { user, isDemo, loading } = useAuth();
  const catalog = useCatalog();
  const { live, sold } = useDemoShop();
  const samples = useMemo(() => sampleOrders(catalog.products), [catalog.products]);
  const orders = useMemo(() => [...live, ...samples], [live, samples]);
  const products = useMemo(() => catalog.products.map((product) => ({ ...product, stock: Math.max(0, product.stock - (sold[product.id] ?? 0)) })), [catalog.products, sold]);

  if (!Object.hasOwn(TABS, tab)) return <Navigate to="/panel" replace />;
  const { panel: Section } = TABS[tab];
  return (
    <>
      <h1 className="title mb-4">Yönetim paneli</h1>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100">
        <p className="flex min-w-64 flex-1 gap-3">
          <EyeIcon className="size-5 shrink-0" />
          Bu panel yalnız gösterir. Müşteriler örnek; deneme hesabıyla verilen siparişler listeye anında düşer ve her gece silinir.
        </p>
        {isDemo && <Link to="/" className="btn btn-primary">Sipariş ver</Link>}
        {!user && !loading && <DemoButton next="/" className="btn-primary" />}
      </div>
      <Tabs base="/panel" tabs={TABS} />
      {catalog.status === "loading" && <Spinner />}
      {catalog.status === "error" && <FormError>Panel yüklenemedi. Sayfayı yenile.</FormError>}
      {catalog.status === "ready" && <Section orders={orders} products={products} />}
    </>
  );
}
