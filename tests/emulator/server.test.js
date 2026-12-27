import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { beforeEach, describe, expect, it } from "vitest";
import { deleteAccount } from "../../server/account.js";
import { readCatalog } from "../../server/catalog.js";
import { changeOrderStatus, createOrder, DAILY_ORDER_LIMIT } from "../../server/orders.js";
import { deleteReview, saveReview } from "../../server/reviews.js";

const projectId = "demo-novamarket";
const db = getFirestore(initializeApp({ projectId }));
const address = { fullName: "Ada Yılmaz", phone: "0555 000 00 00", city: "İzmir", line: "Örnek Mah. 1. Sok. No: 2" };
const user = (uid, admin = false) => ({ uid, email: `${uid}@ornek.com`, verified: true, name: "", isAdmin: async () => admin });
const ada = user("ada");
const boss = user("yonetici", true);
let request = 0;
const cart = (items, extra = {}) => ({ items, address, requestId: `istek-${String(++request).padStart(4, "0")}`, ...extra });
const read = async (path) => (await db.doc(path).get()).data();

beforeEach(async () => {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${projectId}/databases/(default)/documents`, { method: "DELETE" });
  await db.doc("products/laptop-01").set({ name: "Dizüstü", category: "Bilgisayar", price: 1000, stock: 5, image: "https://x/y" });
  await db.doc("products/kablo-001").set({ name: "Kablo", category: "Aksesuar", price: 100, stock: 1, image: "https://x/y" });
});

describe("sipariş", () => {
  it("fiyatı sunucudan alır, stoğu düşer, sepeti boşaltır; kart bilgisi saklamaz", async () => {
    await db.doc("carts/ada").set({ items: { "laptop-01": 2 } });
    const body = cart([{ id: "laptop-01", quantity: 2, price: 1 }], { cardNumber: "4111111111111111", total: 1 });
    const { id, total } = await createOrder(db, ada, body);
    expect(total).toBe(2000);
    const order = await read(`orders/${id}`);
    expect(order).toMatchObject({ userId: "ada", total: 2000, status: "received", bonusEarned: 40, address });
    expect(JSON.stringify(order)).not.toContain("4111");
    expect((await read("products/laptop-01")).stock).toBe(3);
    expect(await read("carts/ada")).toBeUndefined();
    expect((await read("users/ada")).walletBalance).toBe(0);
  });

  it("tükenen ürün sepette kalır, alınan ve silinmiş ürün çıkar", async () => {
    await db.doc("products/kablo-001").update({ stock: 0 });
    await db.doc("carts/ada").set({ items: { "laptop-01": 1, "kablo-001": 2, "silinmis-01": 1 } });
    const body = cart([{ id: "laptop-01", quantity: 1 }]);
    await createOrder(db, ada, body);
    expect(await read("carts/ada")).toEqual({ items: { "kablo-001": 2 } });
    // Aynı istek yinelenirse sepete dokunulmaz.
    expect((await createOrder(db, ada, body)).repeated).toBe(true);
    expect(await read("carts/ada")).toEqual({ items: { "kablo-001": 2 } });
  });

  it("aynı istek iki kez gelirse tek sipariş oluşur", async () => {
    const body = cart([{ id: "laptop-01", quantity: 1 }]);
    const [first, second] = await Promise.all([createOrder(db, ada, body), createOrder(db, ada, body)]);
    expect(first.id).toBe(second.id);
    expect((await read("products/laptop-01")).stock).toBe(4);
  });

  it("son ürünü aynı anda iki kişi alamaz", async () => {
    const results = await Promise.allSettled([
      createOrder(db, ada, cart([{ id: "kablo-001", quantity: 1 }])),
      createOrder(db, user("can"), cart([{ id: "kablo-001", quantity: 1 }])),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect((await read("products/kablo-001")).stock).toBe(0);
  });

  it.each([
    ["boş sepet", { items: [] }, "empty_cart"],
    ["eksi adet", { items: [{ id: "laptop-01", quantity: -1 }] }, "bad_quantity"],
    ["kesirli adet", { items: [{ id: "laptop-01", quantity: 0.5 }] }, "bad_quantity"],
    ["yol kaçışı", { items: [{ id: "../users/ada", quantity: 1 }] }, "bad_cart"],
    ["aynı ürün iki satır", { items: [{ id: "laptop-01", quantity: 5 }, { id: "laptop-01", quantity: 5 }] }, "bad_cart"],
    ["olmayan ürün", { items: [{ id: "yok-boyle", quantity: 1 }] }, "product_gone"],
    ["eksik adres", { items: [{ id: "laptop-01", quantity: 1 }], address: {} }, "bad_address"],
    ["eski fiyat", { items: [{ id: "laptop-01", quantity: 1 }], expectedTotal: 900 }, "price_changed"],
  ])("%s reddedilir", async (_, body, code) => {
    await expect(createOrder(db, ada, cart(body.items, body))).rejects.toMatchObject({ code });
    expect((await db.collection("orders").get()).size).toBe(0);
  });

  it("e-postası doğrulanmamış üye sipariş veremez, yorum yazamaz", async () => {
    const fake = { ...user("sahte"), verified: false };
    await expect(createOrder(db, fake, cart([{ id: "laptop-01", quantity: 5 }]))).rejects.toMatchObject({ status: 403, code: "unverified" });
    await expect(saveReview(db, fake, { productId: "laptop-01", rating: 1, comment: "Kötü" })).rejects.toMatchObject({ code: "unverified" });
    expect((await read("products/laptop-01")).stock).toBe(5);
  });

  it("günlük sınırı aşan sipariş reddedilir, ertesi gün açılır", async () => {
    const now = Date.UTC(2026, 0, 5, 12);
    await db.doc("users/ada").set({ orderDay: "2026-01-05", orderCount: DAILY_ORDER_LIMIT });
    await expect(createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]), now)).rejects.toMatchObject({ code: "daily_limit" });
    await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]), now + 86_400_000);
  });

  it("sipariş günü Türkiye saatiyle gece yarısı değişir", async () => {
    const midnight = Date.UTC(2026, 0, 5, 21);
    await db.doc("users/ada").set({ orderDay: "2026-01-05", orderCount: DAILY_ORDER_LIMIT });
    await expect(createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]), midnight - 1)).rejects.toMatchObject({ code: "daily_limit" });
    await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]), midnight);
    expect(await read("users/ada")).toMatchObject({ orderDay: "2026-01-06", orderCount: 1 });
  });

  it("kampanyayı uygular", async () => {
    await db.doc("settings/campaign").set({ active: true, percent: 10, category: "Bilgisayar", endsAt: Timestamp.fromMillis(Date.now() + 60_000) });
    expect((await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]))).total).toBe(900);
    expect((await readCatalog(db)).campaign.percent).toBe(10);
  });
});

describe("bonus ve durum", () => {
  it("bonus teslimde bir kez yatar ve sonraki siparişte harcanır", async () => {
    const { id } = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]));
    await changeOrderStatus(db, boss, { orderId: id, status: "delivered" });
    await changeOrderStatus(db, boss, { orderId: id, status: "delivered" });
    expect((await read("users/ada")).walletBalance).toBe(20);
    await expect(changeOrderStatus(db, boss, { orderId: id, status: "cancelled" })).rejects.toMatchObject({ code: "bad_transition" });

    const next = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }], { useBonus: true }));
    expect(next.total).toBe(980);
    expect((await read("users/ada")).walletBalance).toBe(0);
  });

  it("iptal stoğu ve kullanılan bonusu geri verir", async () => {
    await db.doc("users/ada").set({ walletBalance: 30 });
    const { id } = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 2 }], { useBonus: true }));
    await changeOrderStatus(db, ada, { orderId: id, status: "cancelled" });
    expect((await read("users/ada")).walletBalance).toBe(30);
    expect((await read("products/laptop-01")).stock).toBe(5);
  });

  it("müşteri durumu ilerletemez, başkasının siparişini göremez", async () => {
    const { id } = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]));
    await expect(changeOrderStatus(db, ada, { orderId: id, status: "delivered" })).rejects.toMatchObject({ code: "bad_transition" });
    await expect(changeOrderStatus(db, user("can"), { orderId: id, status: "cancelled" })).rejects.toMatchObject({ status: 404 });
  });
});

describe("yorum", () => {
  it("kişi başına tektir, ortalamayı bozmaz ve satın alanı işaretler", async () => {
    const { id } = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]));
    expect((await saveReview(db, ada, { productId: "laptop-01", rating: 2, comment: "Fena değil" })).verified).toBe(false);
    await changeOrderStatus(db, boss, { orderId: id, status: "delivered" });
    expect((await saveReview(db, ada, { productId: "laptop-01", rating: 5, comment: "Alıştım, güzel" })).verified).toBe(true);
    await saveReview(db, user("can"), { productId: "laptop-01", rating: 3, comment: "İdare eder" });
    expect(await read("products/laptop-01")).toMatchObject({ ratingSum: 8, ratingCount: 2 });

    await expect(deleteReview(db, user("can"), { reviewId: "laptop-01_ada" })).rejects.toMatchObject({ status: 404 });
    await deleteReview(db, ada, { reviewId: "laptop-01_ada" });
    expect(await read("products/laptop-01")).toMatchObject({ ratingSum: 3, ratingCount: 1 });
  });
});

describe("hesap silme", () => {
  const removed = [];
  const auth = { deleteUser: async (uid) => removed.push(uid) };
  const fresh = (overrides) => ({ ...ada, authTime: Date.now() / 1000, ...overrides });

  it("kişisel veriyi siler, sipariş tutarını bırakır", async () => {
    const { id } = await createOrder(db, ada, cart([{ id: "laptop-01", quantity: 1 }]));
    await saveReview(db, ada, { productId: "laptop-01", rating: 4, comment: "Güzel" });
    await db.doc("wishlists/ada").set({ ids: ["laptop-01"] });
    await db.doc("chats/ada").set({ userEmail: ada.email });
    await db.doc("chats/ada/messages/m1").set({ text: "Merhaba" });

    await expect(deleteAccount(db, auth, fresh({ authTime: 0 }))).rejects.toMatchObject({ code: "login_again" });
    await expect(deleteAccount(db, auth, fresh())).rejects.toMatchObject({ code: "open_orders" });
    await changeOrderStatus(db, boss, { orderId: id, status: "delivered" });
    await deleteAccount(db, auth, fresh());

    expect(removed).toEqual(["ada"]);
    for (const path of ["users/ada", "carts/ada", "wishlists/ada", "chats/ada", "chats/ada/messages/m1", "reviews/laptop-01_ada"]) {
      expect(await read(path)).toBeUndefined();
    }
    const order = await read(`orders/${id}`);
    expect(order).toMatchObject({ total: 1000, userId: "silinmis", userEmail: "" });
    expect(order.address).toBeUndefined();
    expect((await read("products/laptop-01")).ratingCount).toBe(0);
  });
});
