import { createContext, useContext, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { readStored, store } from "../lib/storage";

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

const KEY = "nova_wishlist";

function readIds() {
  const saved = readStored(KEY, []);
  // Eski sürüm ürünün tamamını saklıyordu; yalnız kimliği alınır.
  return Array.isArray(saved) ? saved.map((item) => (typeof item === "string" ? item : item?.id)).filter(Boolean) : [];
}

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(readIds);

  const value = useMemo(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle(id) {
        const removing = ids.includes(id);
        const next = removing ? ids.filter((item) => item !== id) : [...ids, id];
        setIds(next);
        store(KEY, next);
        toast(removing ? "Favorilerden çıkarıldı." : "Favorilere eklendi.");
      },
    }),
    [ids],
  );
  return <WishlistContext value={value}>{children}</WishlistContext>;
}
