import { deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { deleteAccount } from "../../server/account.js";
import { advanceDemoOrders, cleanDemo, startDemo, STARTS_PER_VISITOR } from "../../server/demo.js";
import { changeOrderStatus, createOrder } from "../../server/orders.js";
import { productPage } from "../../server/page.js";
import { saveReview } from "../../server/reviews.js";
import { DAY } from "../../shared/day.js";
import { DEMO_ADDRESS, DEMO_BONUS } from "../../shared/demo.js";

const projectId = "demo-novamarket-deneme";
const app = initializeApp({ projectId }, "deneme");
const db = getFirestore(app);
const now = Date.parse("2026-01-05T12:00:00+03:00");
const removed = [];
const auth = {
  createCustomToken: async (uid) => uid,
  deleteUsers: async (ids) => {
    removed.push(...ids);
    return { failureCount: 0, errors: [] };
  },
};
const read = async (path) => (await db.doc(path).get()).data();
const start = async (ip = "10.0.0.1", at = now) => {
  const { token: uid } = await startDemo(db, auth, ip, at);
  return { uid, email: "", demo: true, verified: false, name: "", isAdmin: async () => false };
};
let request = 0;
const cart = (quantity, extra = {}) => ({ items: [{ id: "laptop-01", quantity }], requestId: `istek-${String(++request).padStart(4, "0")}`, ...extra });
const boss = { uid: "yonetici", isAdmin: async () => true };

afterAll(() => deleteApp(app));
beforeEach(async () => {
  removed.length = 0;
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${projectId}/databases/(default)/documents`, { method: "DELETE" });
  await db.doc("products/laptop-01").set({ name: "Dizüstü", category: "Bilgisayar", price: 1000, stock: 5, image: "https://x/y", description: "Hafif" });
});

describe("deneme mağazası", () => {
  it("sipariş e-posta istemez; gerçek stok ve siparişler değişmez, yazılan adres saklanmaz", async () => {
    const ada = await start();
    const { id, total } = await createOrder(db, ada, cart(2, { useBonus: true, address: { fullName: "Gerçek Kişi", phone: "0532 111 22 33", city: "Ankara", line: "Gerçek adres 12/3" } }), now);
    expect(total).toBe(2000 - DEMO_BONUS);
    expect(await read(`demoOrders/${id}`)).toMatchObject({ userId: ada.uid, address: DEMO_ADDRESS, status: "received" });
    expect((await read("products/laptop-01")).stock).toBe(5);
    expect(await read("demo/shop")).toEqual({ day: "2026-01-05", sold: { "laptop-01": 2 } });
    expect((await db.collection("orders").get()).size).toBe(0);
  });

  it("deneme stoğu bitince sipariş verilemez, iptal geri koyar, gece yenilenir", async () => {
    const ada = await start();
    const first = await createOrder(db, ada, cart(4), now);
    await expect(createOrder(db, ada, cart(2), now)).rejects.toMatchObject({ code: "out_of_stock", details: { stock: 1 } });
    await changeOrderStatus(db, ada, { orderId: first.id, status: "cancelled" }, now);
    expect((await read("demo/shop")).sold["laptop-01"]).toBe(0);
    await createOrder(db, ada, cart(5), now);
    const tomorrow = await start("10.0.0.1", now + DAY);
    await createOrder(db, tomorrow, cart(1), now + DAY);
    expect(await read("demo/shop")).toEqual({ day: "2026-01-06", sold: { "laptop-01": 1 } });
    // Dünün siparişi bugün iptal edilirse bugünün stoğu şişmez.
    const second = (await db.collection("demoOrders").where("status", "==", "received").get()).docs.find((order) => order.id.includes("2026-01-05"));
    await changeOrderStatus(db, boss, { orderId: second.id, status: "cancelled" }, now + DAY);
    expect((await read("demo/shop")).sold["laptop-01"]).toBe(1);
  });

  it("sipariş vakti gelince ilerler, teslimde bonus bir kez yatar", async () => {
    const ada = await start();
    const { id } = await createOrder(db, ada, cart(1), now);
    expect(await advanceDemoOrders(db, now + 14_000)).toEqual({ moved: 0 });
    await advanceDemoOrders(db, now + 16_000);
    expect((await read(`demoOrders/${id}`)).status).toBe("preparing");
    await expect(changeOrderStatus(db, ada, { orderId: id, status: "cancelled" }, now)).rejects.toMatchObject({ code: "bad_transition" });
    await Promise.all([advanceDemoOrders(db, now + 61_000), advanceDemoOrders(db, now + 61_000)]);
    const order = await read(`demoOrders/${id}`);
    expect(order.history.map((step) => [step.status, step.at.toMillis() - now])).toEqual([["received", 0], ["preparing", 15_000], ["shipped", 35_000], ["delivered", 60_000]]);
    expect(await read(`users/${ada.uid}`)).toMatchObject({ walletBalance: DEMO_BONUS + 20, totalSpent: 1000, deliveredCount: 1 });
  });

  it("yorum yazamaz, başkasının siparişini iptal edemez", async () => {
    const ada = await start();
    const can = await start("10.0.0.2");
    const { id } = await createOrder(db, ada, cart(1), now);
    await expect(changeOrderStatus(db, can, { orderId: id, status: "cancelled" }, now)).rejects.toMatchObject({ status: 404 });
    await expect(saveReview(db, ada, { productId: "laptop-01", rating: 5, comment: "Harika" })).rejects.toMatchObject({ code: "demo_account" });
    await expect(deleteAccount(db, auth, ada)).rejects.toMatchObject({ code: "demo_account" });
  });

  it("aynı ziyaretçi sınırsız hesap açamaz; IP adresi saklanmaz", async () => {
    for (let index = 0; index < STARTS_PER_VISITOR; index += 1) await start("10.9.8.7");
    await expect(start("10.9.8.7")).rejects.toMatchObject({ status: 429, code: "demo_limit" });
    await start("10.9.8.8");
    await start("10.9.8.7", now + DAY);
    const visits = await db.collection("demoVisits").get();
    expect(visits.docs.every((visit) => !visit.id.includes("10.9") && !JSON.stringify(visit.data()).includes("10.9"))).toBe(true);
  });

  it("gece temizliği yalnız eski denemeleri siler", async () => {
    const old = await start("10.0.0.1", now - DAY);
    await createOrder(db, old, cart(1), now - DAY);
    await db.doc(`carts/${old.uid}`).set({ items: {} });
    const fresh = await start();
    const { id } = await createOrder(db, fresh, cart(1), now);
    await db.doc("users/demoxyz").set({ walletBalance: 7 });
    await db.doc("orders/ada_istek-1").set({ total: 1 });

    expect((await cleanDemo(db, auth, now)).deleted).toBe(5);
    expect(removed).toEqual([old.uid]);
    expect((await db.collection("demoOrders").get()).docs.map((order) => order.id)).toEqual([id]);
    expect((await db.collection("users").get()).docs.map((item) => item.id).sort()).toEqual([fresh.uid, "demoxyz"].sort());
    expect(await read("orders/ada_istek-1")).toEqual({ total: 1 });
    expect((await cleanDemo(db, auth, now)).deleted).toBe(0);
  });

  it("ürün sayfası bulunur, olmayan ürün 404 döner", async () => {
    const html = '<head><meta property="og:url" content="https://site.example/" /><title>x</title></head>';
    expect(await productPage(() => db, html, "laptop-01")).toMatchObject({ status: 200, body: expect.stringContaining("Dizüstü, 1.000 TL") });
    expect(await productPage(() => db, html, "yok-boyle")).toMatchObject({ status: 404 });
  });
});
