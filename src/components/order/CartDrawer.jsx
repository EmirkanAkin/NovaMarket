import { ShoppingBagIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { AnimatePresence, m } from "framer-motion";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import CartLine from "./CartLine";
import OrderSummary from "./OrderSummary";

function Panel({ onClose }) {
  const { lines, sellable, summary } = useCart();
  const panel = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    panel.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const targets = panel.current.querySelectorAll("a[href], button:not(:disabled)");
      const edge = event.shiftKey ? targets[0] : targets[targets.length - 1];
      if (document.activeElement === edge || (event.shiftKey && document.activeElement === panel.current)) {
        event.preventDefault();
        (event.shiftKey ? targets[targets.length - 1] : targets[0]).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [onClose]);

  return (
    <m.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Sepetim"
      tabIndex={-1}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "tween", duration: 0.25 }}
      className="fixed inset-y-0 right-0 z-[70] flex w-full flex-col bg-white p-6 shadow-2xl outline-none sm:w-[440px] dark:bg-gray-950"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black tracking-tight italic">Sepetim</h2>
        <button type="button" onClick={onClose} aria-label="Sepeti kapat" className="icon-btn">
          <XMarkIcon className="size-5" />
        </button>
      </div>
      {lines.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center text-center">
          <ShoppingBagIcon className="size-12 text-gray-300 dark:text-gray-700" />
          <p className="mt-4 font-bold">Sepetin boş</p>
          <p className="muted mt-1 text-sm">Beğendiğin ürünleri buraya ekleyebilirsin.</p>
          <button type="button" onClick={onClose} className="btn btn-quiet mt-6">Alışverişe dön</button>
        </div>
      ) : (
        <>
          <ul className="grow divide-y divide-gray-200 overflow-y-auto pr-1 dark:divide-gray-800">
            {lines.map((line) => <CartLine key={line.product.id} line={line} onNavigate={onClose} />)}
          </ul>
          <div className="border-t border-gray-200 pt-5 dark:border-gray-800">
            <OrderSummary summary={summary} />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link to="/cart" onClick={onClose} className="btn btn-quiet">Sepete git</Link>
              <Link
                to="/checkout"
                onClick={onClose}
                aria-disabled={sellable.length === 0}
                className={`btn btn-primary ${sellable.length === 0 ? "pointer-events-none opacity-50" : ""}`}
              >
                Siparişi tamamla
              </Link>
            </div>
          </div>
        </>
      )}
    </m.div>
  );
}

export default function CartDrawer({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="perde"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] bg-black/50"
        />
      )}
      {open && <Panel key="panel" onClose={onClose} />}
    </AnimatePresence>
  );
}
