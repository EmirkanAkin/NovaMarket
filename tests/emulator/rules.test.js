import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import {
  collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env;
const as = (uid) => env.authenticatedContext(uid, { email: `${uid}@ornek.com` }).firestore();
const guest = () => env.unauthenticatedContext().firestore();
const product = { name: "Kablo", category: "Aksesuar", price: 100, stock: 3, image: "https://x/y.jpg", description: "" };

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-novamarket-rules",
    firestore: { rules: readFileSync("firebase/firestore.rules", "utf8") },
  });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "admins/yonetici"), {});
    await setDoc(doc(db, "products/kablo"), { ...product, ratingSum: 5, ratingCount: 1 });
    await setDoc(doc(db, "orders/siparis"), { userId: "ada", total: 100, status: "received" });
    await setDoc(doc(db, "users/ada"), { walletBalance: 10 });
    await setDoc(doc(db, "chats/ada"), {
      userEmail: "ada@ornek.com", status: "resolved", lastText: "x", lastSender: "admin", lastAt: Timestamp.fromMillis(0),
    });
  });
});

describe("yetki yükseltme", () => {
  it("kimse kendini yönetici yapamaz, bakiyesini değiştiremez", async () => {
    await assertFails(setDoc(doc(as("ada"), "admins/ada"), {}));
    await assertFails(getDoc(doc(as("ada"), "admins/yonetici")));
    await assertFails(setDoc(doc(as("ada"), "users/ada"), { walletBalance: 999 }));
    await assertFails(setDoc(doc(as("yonetici"), "admins/ada"), {}));
  });
});

describe("sipariş", () => {
  it("yalnız sahibi ve yönetici okur; istemciden yazılamaz", async () => {
    await assertSucceeds(getDoc(doc(as("ada"), "orders/siparis")));
    await assertSucceeds(getDocs(query(collection(as("ada"), "orders"), where("userId", "==", "ada"))));
    await assertSucceeds(getDocs(collection(as("yonetici"), "orders")));
    await assertFails(getDoc(doc(as("can"), "orders/siparis")));
    await assertFails(getDocs(collection(as("can"), "orders")));
    await assertFails(getDoc(doc(guest(), "orders/siparis")));
    await assertFails(updateDoc(doc(as("ada"), "orders/siparis"), { total: 1 }));
    await assertFails(setDoc(doc(as("ada"), "orders/yeni"), { userId: "ada", total: 1 }));
    await assertFails(updateDoc(doc(as("yonetici"), "orders/siparis"), { status: "delivered" }));
  });
});

describe("deneme mağazası", () => {
  const demo = () => env.authenticatedContext("demo-2026-01-05-abc", {}).firestore();
  it("siparişlerini herkes sınırlı okur, kimse yazamaz", async () => {
    await assertSucceeds(getDocs(query(collection(guest(), "demoOrders"), limit(50))));
    await assertFails(getDocs(collection(guest(), "demoOrders")));
    await assertSucceeds(getDoc(doc(guest(), "demo/shop")));
    await assertFails(setDoc(doc(demo(), "demoOrders/x"), { total: 1 }));
    await assertFails(setDoc(doc(demo(), "demo/shop"), { sold: {} }));
    await assertFails(getDoc(doc(guest(), "demoVisits/x")));
    await assertFails(getDocs(query(collection(demo(), "orders"), limit(5))));
    await assertFails(setDoc(doc(demo(), "users/demo-2026-01-05-abc"), { walletBalance: 999 }));
  });
  it("sepetini kullanır, destek ekibine yazamaz", async () => {
    const db = demo();
    await assertSucceeds(setDoc(doc(db, "carts/demo-2026-01-05-abc"), { items: { kablo: 1 } }));
    const batch = writeBatch(db);
    batch.set(doc(db, "chats/demo-2026-01-05-abc"), { userEmail: "x@y.z", status: "open", lastText: "a", lastSender: "user", lastAt: serverTimestamp() });
    await assertFails(batch.commit());
  });
});

describe("ürün", () => {
  it("herkes tek ürünü okur, yalnız yönetici değiştirir", async () => {
    await assertSucceeds(getDoc(doc(guest(), "products/kablo")));
    await assertFails(getDocs(collection(guest(), "products")));
    await assertFails(setDoc(doc(as("ada"), "products/yeni"), product));
    await assertSucceeds(setDoc(doc(as("yonetici"), "products/yeni"), product));
    await assertSucceeds(updateDoc(doc(as("yonetici"), "products/kablo"), { price: 50 }));
    await assertFails(updateDoc(doc(as("ada"), "products/kablo"), { price: 1 }));
  });
  it("yönetici de geçersiz ürün ya da elle puan yazamaz", async () => {
    const db = as("yonetici");
    await assertFails(setDoc(doc(db, "products/a"), { ...product, price: -5 }));
    await assertFails(setDoc(doc(db, "products/b"), { ...product, stock: 1.5 }));
    await assertFails(setDoc(doc(db, "products/c"), { ...product, image: "javascript:alert(1)" }));
    await assertFails(setDoc(doc(db, "products/c"), { ...product, image: "/products/../x.webp" }));
    await assertSucceeds(setDoc(doc(db, "products/c"), { ...product, image: "/products/iphone-15.webp" }));
    await assertFails(updateDoc(doc(db, "products/kablo"), { ratingSum: 500 }));
  });
});

describe("sepet, yorum, kampanya", () => {
  it("sepet kişiye özeldir", async () => {
    await assertSucceeds(setDoc(doc(as("ada"), "carts/ada"), { items: { kablo: 2 } }));
    await assertFails(getDoc(doc(as("can"), "carts/ada")));
    await assertFails(setDoc(doc(as("ada"), "carts/ada"), { items: { kablo: 2 }, not: "x" }));
  });
  it("favoriler kişiye özeldir ve sınırlıdır", async () => {
    await assertSucceeds(setDoc(doc(as("ada"), "wishlists/ada"), { ids: ["kablo"] }));
    await assertSucceeds(getDoc(doc(as("ada"), "wishlists/ada")));
    await assertFails(getDoc(doc(as("can"), "wishlists/ada")));
    await assertFails(setDoc(doc(as("can"), "wishlists/ada"), { ids: [] }));
    await assertFails(setDoc(doc(as("ada"), "wishlists/ada"), { ids: Array.from({ length: 201 }, (_, i) => `u${i}`) }));
    await assertFails(setDoc(doc(as("ada"), "wishlists/ada"), { ids: [], not: "x" }));
  });
  it("yorum istemciden yazılamaz, sınırsız listelenemez", async () => {
    await assertFails(setDoc(doc(as("ada"), "reviews/r"), { productId: "kablo", rating: 5 }));
    await assertFails(getDocs(collection(guest(), "reviews")));
    await assertSucceeds(getDocs(query(collection(guest(), "reviews"), where("productId", "==", "kablo"), limit(20))));
  });
  it("kampanyayı yalnız yönetici kurar", async () => {
    const campaign = { active: true, title: "Hafta sonu", description: "", percent: 10, category: null, endsAt: Timestamp.now() };
    await assertFails(setDoc(doc(as("ada"), "settings/campaign"), campaign));
    await assertSucceeds(setDoc(doc(as("yonetici"), "settings/campaign"), campaign));
    await assertFails(setDoc(doc(as("yonetici"), "settings/campaign"), { ...campaign, percent: 100 }));
  });
});

describe("sohbet", () => {
  const send = (db, uid, { chat = {}, message = {} } = {}) => {
    const batch = writeBatch(db);
    batch.set(doc(db, `chats/${uid}`), {
      userEmail: "ada@ornek.com", status: "open", lastText: "Merhaba", lastSender: "user", lastAt: serverTimestamp(), ...chat,
    });
    batch.set(doc(collection(db, `chats/${uid}/messages`)), { text: "Merhaba", sender: "user", createdAt: serverTimestamp(), ...message });
    return batch.commit();
  };
  it("müşteri kendi sohbetine yazar ve çözülmüş talebi yeniden açar", async () => {
    await assertSucceeds(send(as("ada"), "ada"));
    await assertSucceeds(getDocs(collection(as("ada"), "chats/ada/messages")));
  });
  it("temsilci gibi, başkası adına ya da art arda yazamaz", async () => {
    await assertFails(send(as("ada"), "ada", { message: { sender: "admin" } }));
    await assertFails(send(as("ada"), "ada", { chat: { userEmail: "can@ornek.com" } }));
    await assertFails(send(as("can"), "ada"));
    await assertFails(getDocs(collection(as("can"), "chats/ada/messages")));
    await assertFails(getDocs(collection(as("ada"), "chats")));
    await assertSucceeds(send(as("ada"), "ada"));
    await assertFails(send(as("ada"), "ada"));
  });
  it("yönetici yanıtlar, çözer ve siler", async () => {
    const db = as("yonetici");
    await assertSucceeds(setDoc(doc(collection(db, "chats/ada/messages")), { text: "Buyurun", sender: "admin", createdAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db, "chats/ada"), { status: "resolved" }));
    await assertSucceeds(deleteDoc(doc(db, "chats/ada")));
  });
});
