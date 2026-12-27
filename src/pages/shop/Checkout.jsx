import { InformationCircleIcon, ShoppingBagIcon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { DEMO_ADDRESS } from "../../../shared/demo";
import { quote } from "../../../shared/pricing";
import { checkAddress } from "../../../shared/validation";
import EmptyState from "../../components/ui/EmptyState";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import OrderSummary from "../../components/order/OrderSummary";
import Spinner from "../../components/ui/Spinner";
import VerifyEmail from "../../components/auth/VerifyEmail";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useCatalog } from "../../contexts/CatalogContext";
import { useTitle } from "../../lib/useTitle";
import { request } from "../../lib/api";
import { formatMoney } from "../../lib/format";

const newRequestId = () => crypto.randomUUID();

export default function Checkout() {
  useTitle("Siparişi tamamla");
  const { name, balance, verified, isDemo } = useAuth();
  const { ready, sellable } = useCart();
  const { campaign, reload } = useCatalog();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: name, phone: "", city: "", line: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [useBonus, setUseBonus] = useState(false);
  const [sending, setSending] = useState(false);
  // Aynı form iki kez gönderilse de sunucu bu kimlikle tek sipariş açar.
  const requestId = useRef(null);

  if (!ready) return <Spinner />;
  if (sellable.length === 0 && !sending) {
    return (
      <EmptyState icon={ShoppingBagIcon} title="Sepetin boş" text="Sipariş vermek için önce sepete ürün ekle.">
        <Link to="/" className="btn btn-primary">Ürünlere bak</Link>
      </EmptyState>
    );
  }

  const summary = quote(sellable, { campaign, balance, useBonus });
  const input = (key) => ({
    value: form[key],
    error: errors[key],
    onChange: (event) => {
      setForm({ ...form, [key]: event.target.value });
      if (errors[key]) setErrors({ ...errors, [key]: undefined });
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const check = checkAddress(isDemo ? DEMO_ADDRESS : form);
    setErrors(check.errors);
    setFailure("");
    if (!check.ok) return;

    setSending(true);
    requestId.current ??= newRequestId();
    try {
      await request("orders", {
        method: "POST",
        body: {
          requestId: requestId.current,
          items: sellable.map(({ product, quantity }) => ({ id: product.id, quantity })),
          address: check.address,
          useBonus,
          expectedTotal: summary.total,
        },
      });
      toast.success("Siparişin alındı.");
      navigate("/orders", { replace: true });
      reload();
    } catch (error) {
      setSending(false);
      setFailure(error.message);
      if (error.details && error.code === "bad_address") setErrors(error.details);
      // Bağlantı koptuysa sipariş oluşmuş olabilir: aynı kimlikle yeniden denenir.
      if (error.code !== "network" && error.code !== "internal") requestId.current = null;
      if (["price_changed", "out_of_stock", "product_gone"].includes(error.code)) reload();
    }
  };

  return (
    <>
      <h1 className="title mb-6">Siparişi tamamla</h1>
      <form onSubmit={submit} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <VerifyEmail>Sipariş vermek için gerekir; bu sayfa açık kalsın.</VerifyEmail>
          <section className="card p-6">
            <h2 className="mb-5 text-lg font-bold">Teslimat</h2>
            {isDemo ? (
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">{DEMO_ADDRESS.fullName}, {DEMO_ADDRESS.phone}</p>
                <p>{DEMO_ADDRESS.line}, {DEMO_ADDRESS.city}</p>
                <p className="muted mt-3">Deneme siparişleri herkese açık panelde göründüğü için adres hazır gelir.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Ad soyad" autoComplete="name" {...input("fullName")} />
                <FormField label="Telefon" type="tel" autoComplete="tel" placeholder="05XX XXX XX XX" {...input("phone")} />
                <FormField label="Şehir" autoComplete="address-level1" {...input("city")} />
                <FormField className="sm:col-span-2" as="textarea" rows={3} label="Açık adres" autoComplete="street-address" placeholder="Mahalle, sokak, bina ve daire" {...input("line")} />
              </div>
            )}
          </section>
          <section className="card p-6">
            <h2 className="mb-3 text-lg font-bold">Ödeme</h2>
            <p className="flex gap-3 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100">
              <InformationCircleIcon className="size-5 shrink-0" />
              Bu örnek bir mağaza. Gerçek ödeme alınmaz, kart bilgisi istenmez ve ürün gönderilmez.{!isDemo && " Adres için gerçek bilgi yazman gerekmez."}
            </p>
            {balance > 0 && (
              <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
                <input type="checkbox" checked={useBonus} onChange={(event) => setUseBonus(event.target.checked)} className="size-5 accent-indigo-600" />
                Bonus kullan (bakiyen {formatMoney(balance)})
              </label>
            )}
          </section>
        </div>
        <aside className="card p-6 lg:sticky lg:top-28">
          <h2 className="mb-4 text-lg font-bold">Sipariş özeti</h2>
          <ul className="mb-5 max-h-60 space-y-3 overflow-y-auto border-b border-gray-200 pb-5 text-sm dark:border-gray-800">
            {summary.items.map(({ product, quantity, lineTotal }) => (
              <li key={product.id} className="flex justify-between gap-4">
                <span>{product.name} <span className="muted">× {quantity}</span></span>
                <span className="font-semibold whitespace-nowrap">{formatMoney(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <OrderSummary summary={summary} />
          <div className="mt-5 space-y-3">
            <FormError>{failure}</FormError>
            <button type="submit" disabled={sending || !verified} className="btn btn-primary w-full">
              {sending ? "Sipariş oluşturuluyor…" : verified ? "Siparişi onayla" : "Önce e-postanı doğrula"}
            </button>
          </div>
        </aside>
      </form>
    </>
  );
}
