import { MAX_LINES } from "../../shared/pricing";

/** Hesaptaki sepete misafir sepetini ekler. Aynı üründe misafirin adedi geçerlidir; sığmayan ürün eklenmez. */
export function mergeGuestCart(saved, guest) {
  const items = { ...saved };
  for (const [id, quantity] of Object.entries(guest)) {
    if (id in items || Object.keys(items).length < MAX_LINES) items[id] = quantity;
  }
  return items;
}
