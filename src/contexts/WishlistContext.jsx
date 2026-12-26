import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { readStored, store } from "../lib/storage";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

const loadRemote = () => import("../firebase/account");
const KEY = "nova_wishlist";

function readIds() {
  const saved = readStored(KEY, []);
  // Eski sürüm ürünün tamamını saklıyordu; yalnız kimliği alınır.
  return Array.isArray(saved) ? saved.map((item) => (typeof item === "string" ? item : item?.id)).filter(Boolean) : [];
}

/** Misafirin favorileri cihazda durur, giriş yapınca hesaba eklenir. Üyeninki her cihazında aynıdır. */
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [guest, setGuest] = useState(readIds);
  const [remote, setRemote] = useState({ uid: null, ids: [] });

  useEffect(() => {
    if (!uid) return undefined;
    let active = true;
    let stop = () => {};
    const onError = (error) => {
      console.error("Favoriler okunamadı", error);
      if (active) setRemote({ uid, ids: [] });
    };
    // Cihazdaki liste ancak hesaba yazıldıktan sonra silinir; bağlantı koparsa gelince yeniden denenir.
    const adopt = async () => {
      const pending = readIds();
      if (!pending.length) return;
      try {
        await (await loadRemote()).addToWishlist(uid, pending);
        store(KEY, undefined);
        if (active) setGuest([]);
      } catch (error) {
        console.error("Favoriler hesaba aktarılamadı", error);
      }
    };
    loadRemote().then(({ watchWishlist }) => {
      if (!active) return;
      stop = watchWishlist(uid, (ids) => setRemote({ uid, ids }), onError);
      adopt();
    }, onError);
    addEventListener("online", adopt);
    return () => {
      active = false;
      stop();
      removeEventListener("online", adopt);
    };
  }, [uid]);

  const value = useMemo(() => {
    const ready = !uid || remote.uid === uid;
    const ids = uid ? [...new Set([...(ready ? remote.ids : []), ...guest])] : guest;
    return {
      ids,
      ready,
      has: (id) => ids.includes(id),
      async toggle(id) {
        const removing = ids.includes(id);
        const local = removing ? guest.filter((item) => item !== id) : guest;
        const next = uid || removing ? local : [...guest, id];
        if (next !== guest) {
          setGuest(next);
          store(KEY, next.length ? next : undefined);
        }
        toast(removing ? "Favorilerden çıkarıldı." : "Favorilere eklendi.");
        if (!uid) return;
        try {
          const { addToWishlist, removeFromWishlist } = await loadRemote();
          await (removing ? removeFromWishlist(uid, id) : addToWishlist(uid, [id]));
        } catch (error) {
          console.error(error);
          toast.error("Favorilerin kaydedilemedi. Yeniden dene.");
        }
      },
    };
  }, [uid, guest, remote]);
  return <WishlistContext value={value}>{children}</WishlistContext>;
}
