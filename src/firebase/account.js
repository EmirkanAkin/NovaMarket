import { arrayRemove, arrayUnion, deleteDoc, deleteField, doc, getDoc, onSnapshot, runTransaction, setDoc } from "firebase/firestore";
import { mergeGuestCart } from "../lib/guestCart";
import { db } from "./firestore";

const cart = (uid) => doc(db, "carts", uid);
const wishlist = (uid) => doc(db, "wishlists", uid);

export const readIsAdmin = async (uid) => (await getDoc(doc(db, "admins", uid))).exists();
export const watchAccount = (uid, onData, onError) =>
  onSnapshot(doc(db, "users", uid), (snapshot) => onData(snapshot.data() ?? {}), onError);

export const watchCart = (uid, onItems, onError) =>
  onSnapshot(cart(uid), (snapshot) => onItems(snapshot.data()?.items ?? {}), onError);
export const writeCartLine = (uid, id, quantity) => setDoc(cart(uid), { items: { [id]: quantity || deleteField() } }, { merge: true });
/** Misafir sepetini hesaba ekler; bağlantı yoksa beklemez, hata verir. */
export const adoptCart = (uid, guest) =>
  runTransaction(db, async (tx) => {
    const saved = (await tx.get(cart(uid))).data()?.items ?? {};
    tx.set(cart(uid), { items: mergeGuestCart(saved, guest) });
  });
export const clearCart = (uid) => deleteDoc(cart(uid));

export const watchWishlist = (uid, onIds, onError) =>
  onSnapshot(wishlist(uid), (snapshot) => onIds(snapshot.data()?.ids ?? []), onError);
export const addToWishlist = (uid, ids) => setDoc(wishlist(uid), { ids: arrayUnion(...ids) }, { merge: true });
export const removeFromWishlist = (uid, id) => setDoc(wishlist(uid), { ids: arrayRemove(id) }, { merge: true });
