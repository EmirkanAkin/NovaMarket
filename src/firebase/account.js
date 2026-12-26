import { deleteDoc, deleteField, doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firestore";

const cart = (uid) => doc(db, "carts", uid);

export const readIsAdmin = async (uid) => (await getDoc(doc(db, "admins", uid))).exists();
export const watchAccount = (uid, onData, onError) =>
  onSnapshot(doc(db, "users", uid), (snapshot) => onData(snapshot.data() ?? {}), onError);

export const watchCart = (uid, onItems, onError) =>
  onSnapshot(cart(uid), (snapshot) => onItems(snapshot.data()?.items ?? {}), onError);
export const mergeCart = (uid, items) => setDoc(cart(uid), { items }, { merge: true });
export const writeCartLine = (uid, id, quantity) => mergeCart(uid, { [id]: quantity || deleteField() });
export const clearCart = (uid) => deleteDoc(cart(uid));
