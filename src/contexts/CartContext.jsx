import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MAX_LINES, MAX_QUANTITY, quote } from "../../shared/pricing";
import { readStored, store } from "../lib/storage";
import { useAuth } from "./AuthContext";
import { useCatalog } from "./CatalogContext";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const loadRemote = () => import("../firebase/account");
const GUEST_KEY = "nova_guest_cart";
const limitFor = (product) => Math.min(MAX_QUANTITY, product.stock);

/**
 * Sepet yalnız "ürün → adet" tutar; ad ve fiyat her zaman katalogdan gelir.
 * Misafir sepeti cihazda durur ve giriş yapınca hesaba eklenir.
 */
export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { byId, campaign, status } = useCatalog();
  const uid = user?.uid;
  const [guest, setGuest] = useState(() => readStored(GUEST_KEY, {}));
  const [remote, setRemote] = useState({ uid: null, items: {} });

  useEffect(() => {
    if (!uid) return undefined;
    let active = true;
    let stop = () => {};
    const onError = (error) => {
      console.error("Sepet okunamadı", error);
      if (active) setRemote({ uid, items: {} });
    };
    // Cihazdaki sepet ancak hesaba yazıldıktan sonra silinir; bağlantı koparsa gelince yeniden denenir.
    let adopting = false;
    const adopt = async () => {
      const pending = readStored(GUEST_KEY, {});
      if (adopting || !Object.keys(pending).length) return;
      adopting = true;
      try {
        await (await loadRemote()).adoptCart(uid, pending);
        store(GUEST_KEY, undefined);
        if (active) setGuest({});
      } catch (error) {
        console.error("Misafir sepeti aktarılamadı", error);
      }
      adopting = false;
    };
    loadRemote().then(async ({ watchCart }) => {
      // Sepet boş görünüp sonra dolmasın diye aktarma beklenir, ama bağlantı kötüyse sayfa bunu beklemez.
      await Promise.race([adopt(), new Promise((resolve) => setTimeout(resolve, 3000))]);
      if (active) stop = watchCart(uid, (items) => setRemote({ uid, items }), onError);
    }).catch(onError);
    addEventListener("online", adopt);
    return () => {
      active = false;
      stop();
      removeEventListener("online", adopt);
    };
  }, [uid]);

  const ready = status !== "loading" && !authLoading && (!uid || remote.uid === uid);
  const items = useMemo(() => {
    if (!uid) return guest;
    return remote.uid === uid ? remote.items : {};
  }, [uid, guest, remote]);

  const write = useCallback(
    async (id, quantity) => {
      if (!uid) {
        setGuest((previous) => {
          const next = { ...previous };
          if (quantity) next[id] = quantity;
          else delete next[id];
          store(GUEST_KEY, next);
          return next;
        });
        return true;
      }
      try {
        await (await loadRemote()).writeCartLine(uid, id, quantity);
        return true;
      } catch (error) {
        console.error(error);
        toast.error("Sepet güncellenemedi. Bağlantını kontrol et.");
        return false;
      }
    },
    [uid],
  );

  const value = useMemo(() => {
    const lines = Object.entries(items)
      .filter(([id]) => byId.has(id))
      .map(([id, saved]) => {
        const product = byId.get(id);
        return { product, quantity: Math.max(1, Math.min(Math.trunc(saved) || 1, limitFor(product) || 1)), available: product.stock > 0 };
      })
      .sort((a, b) => a.product.name.localeCompare(b.product.name, "tr"));
    const sellable = lines.filter((line) => line.available);

    const setQuantity = (product, quantity) => {
      const limit = limitFor(product);
      if (quantity > limit) {
        toast.error(limit < MAX_QUANTITY ? `Stokta ${limit} adet var.` : `Bir üründen en fazla ${MAX_QUANTITY} adet alınabilir.`);
        return Promise.resolve(false);
      }
      if (quantity > 0 && !(product.id in items) && Object.keys(items).length >= MAX_LINES) {
        toast.error(`Sepette en fazla ${MAX_LINES} farklı ürün olabilir.`);
        return Promise.resolve(false);
      }
      return write(product.id, Math.max(quantity, 0));
    };

    return {
      ready,
      lines,
      sellable,
      count: sellable.reduce((sum, line) => sum + line.quantity, 0),
      summary: quote(sellable, { campaign }),
      setQuantity,
      remove: (product) => write(product.id, 0),
      async add(product) {
        if (product.stock <= 0) {
          toast.error("Bu ürün tükendi.");
          return;
        }
        const current = lines.find((line) => line.product.id === product.id)?.quantity ?? 0;
        if (await setQuantity(product, current + 1)) toast.success(`${product.name} sepete eklendi.`);
      },
      async clear() {
        if (uid) await (await loadRemote()).clearCart(uid);
        else {
          store(GUEST_KEY, undefined);
          setGuest({});
        }
      },
    };
  }, [items, byId, campaign, ready, uid, write]);

  return <CartContext value={value}>{children}</CartContext>;
}
