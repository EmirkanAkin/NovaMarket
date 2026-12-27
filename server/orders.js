import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { turkeyDay } from "../shared/day.js";
import { DEMO_ADDRESS, isDemoOver, ordersOf } from "../shared/demo.js";
import { nextStatuses } from "../shared/orders.js";
import { MAX_LINES, MAX_QUANTITY, quote, roundMoney } from "../shared/pricing.js";
import { checkAddress } from "../shared/validation.js";
import { toCampaign, toProduct } from "./catalog.js";
import { soldToday } from "./demo.js";
import { ApiError, requireVerified } from "./errors.js";

export const DAILY_ORDER_LIMIT = 10;
const ID = /^[A-Za-z0-9_-]{8,64}$/;

function readLines(input) {
  if (!Array.isArray(input) || input.length === 0) throw new ApiError(400, "empty_cart", "Sepetin boş.");
  if (input.length > MAX_LINES) throw new ApiError(400, "cart_too_long", `Bir siparişte en fazla ${MAX_LINES} farklı ürün olabilir.`);
  const lines = new Map();
  for (const line of input) {
    const { id, quantity } = line ?? {};
    if (typeof id !== "string" || !ID.test(id) || lines.has(id)) throw new ApiError(400, "bad_cart", "Sepet okunamadı.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new ApiError(400, "bad_quantity", `Bir üründen en fazla ${MAX_QUANTITY} adet alınabilir.`);
    }
    lines.set(id, quantity);
  }
  return lines;
}

/** Siparişten sonra sepette kalanlar: tükendiği için alınamayan ürünler. Silinmiş ürünler ayıklanır. */
async function readLeftover(db, tx, cartRef, lines) {
  const saved = (await tx.get(cartRef)).get("items") ?? {};
  const ids = Object.keys(saved).filter((id) => ID.test(id) && !lines.has(id));
  if (ids.length === 0) return {};
  const products = await tx.getAll(...ids.map((id) => db.doc(`products/${id}`)));
  return Object.fromEntries(products.filter((product) => product.exists).map(({ id }) => [id, saved[id]]));
}

/**
 * Siparişi tek işlemde yazar: fiyat, stok, bonus bakiyesi ve günlük sınır sunucuda okunur.
 * `requestId` belge kimliğinin parçasıdır; aynı istek iki kez gelirse ikinci sipariş oluşmaz.
 * Deneme hesabı aynı yoldan geçer; yalnız siparişi ve stoğu ayrı tutulur (`demo/shop`), adresi sabittir.
 */
export async function createOrder(db, user, body, now = Date.now()) {
  if (!user.demo) requireVerified(user);
  const lines = readLines(body.items);
  if (typeof body.requestId !== "string" || !ID.test(body.requestId)) {
    throw new ApiError(400, "bad_request_id", "İstek okunamadı.");
  }
  const { address, errors, ok } = checkAddress(user.demo ? DEMO_ADDRESS : body.address);
  if (!ok) throw new ApiError(400, "bad_address", "Teslimat bilgilerini kontrol et.", errors);

  const orderRef = db.doc(`${ordersOf(user.uid)}/${user.uid}_${body.requestId}`);
  const userRef = db.doc(`users/${user.uid}`);
  const cartRef = db.doc(`carts/${user.uid}`);
  const productRefs = [...lines.keys()].map((id) => db.doc(`products/${id}`));
  const shopRef = db.doc("demo/shop");
  const day = turkeyDay(now);

  return db.runTransaction(async (tx) => {
    const [order, account, campaignDoc, ...productDocs] = await tx.getAll(
      orderRef, userRef, db.doc("settings/campaign"), ...productRefs,
    );
    if (order.exists) return { id: order.id, total: order.get("total"), repeated: true };

    const sold = user.demo ? soldToday(await tx.get(shopRef), day) : {};
    const products = productDocs.map((snapshot) => {
      if (!snapshot.exists) throw new ApiError(409, "product_gone", "Sepetindeki bir ürün artık satışta değil.", { id: snapshot.id });
      const product = toProduct(snapshot);
      product.stock -= sold[product.id] ?? 0;
      if (product.stock < lines.get(product.id)) {
        throw new ApiError(
          409, "out_of_stock",
          product.stock > 0 ? `${product.name} için ${product.stock} adet kaldı.` : `${product.name} tükendi.`,
          { id: product.id, stock: product.stock },
        );
      }
      return product;
    });

    const placed = account.get("orderDay") === day ? account.get("orderCount") ?? 0 : 0;
    if (placed >= DAILY_ORDER_LIMIT) throw new ApiError(429, "daily_limit", "Bugünlük sipariş sınırına ulaştın.");

    const balance = account.get("walletBalance") ?? 0;
    const result = quote(
      products.map((product) => ({ product, quantity: lines.get(product.id) })),
      { campaign: toCampaign(campaignDoc), balance, useBonus: body.useBonus === true, now },
    );
    if (typeof body.expectedTotal === "number" && Math.abs(body.expectedTotal - result.total) >= 0.01) {
      throw new ApiError(409, "price_changed", "Fiyatlar güncellendi. Yeni tutarı kontrol edip yeniden onayla.", { total: result.total });
    }

    const leftover = await readLeftover(db, tx, cartRef, lines);
    const at = Timestamp.fromMillis(now);
    tx.create(orderRef, {
      userId: user.uid,
      userEmail: user.email,
      items: result.items.map(({ product, quantity, price }) => ({
        id: product.id, name: product.name, image: product.image, category: product.category,
        listPrice: product.price, price, quantity,
      })),
      productIds: products.map((product) => product.id),
      goods: result.goods,
      shipping: result.shipping,
      bonusUsed: result.bonusUsed,
      bonusEarned: result.bonusEarned,
      total: result.total,
      address,
      status: "received",
      history: [{ status: "received", at }],
      createdAt: at,
      updatedAt: at,
    });
    if (user.demo) {
      for (const { id } of products) sold[id] = (sold[id] ?? 0) + lines.get(id);
      tx.set(shopRef, { day, sold });
    } else {
      for (const { id } of products) tx.update(db.doc(`products/${id}`), { stock: FieldValue.increment(-lines.get(id)) });
    }
    tx.set(userRef, {
      email: user.email,
      walletBalance: roundMoney(balance - result.bonusUsed),
      orderDay: day,
      orderCount: placed + 1,
    }, { merge: true });
    if (Object.keys(leftover).length > 0) tx.set(cartRef, { items: leftover });
    else tx.delete(cartRef);
    return { id: orderRef.id, total: result.total, repeated: false };
  });
}

/** Durum değişikliği. Teslimde bonus yatar; iptalde stok ve kullanılan bonus geri döner. */
export async function changeOrderStatus(db, user, body, now = Date.now()) {
  const { orderId, status } = body;
  if (typeof orderId !== "string" || !/^[A-Za-z0-9_-]{8,200}$/.test(orderId)) {
    throw new ApiError(400, "bad_order", "Sipariş okunamadı.");
  }
  const admin = await user.isAdmin();
  const orderRef = db.doc(`${ordersOf(orderId)}/${orderId}`);

  return db.runTransaction(async (tx) => {
    const order = await tx.get(orderRef);
    // Başkasının siparişi ile olmayan sipariş ayırt edilemez.
    if (!order.exists || (!admin && order.get("userId") !== user.uid)) {
      throw new ApiError(404, "order_not_found", "Sipariş bulunamadı.");
    }
    const data = order.data();
    if (data.status === status) return { id: order.id, status };
    if (!nextStatuses(data.status, admin).includes(status)) {
      throw new ApiError(409, "bad_transition", "Bu sipariş artık bu duruma geçirilemez.");
    }

    const accountRef = db.doc(`users/${data.userId}`);
    let restock = [];
    let shop = null;
    if (status === "cancelled" && ordersOf(orderId) === "demoOrders") {
      const day = turkeyDay(now);
      const sold = soldToday(await tx.get(db.doc("demo/shop")), day);
      // Dünkü siparişin stoğu gece yarısı zaten yenilendi.
      if (!isDemoOver(orderId, now)) for (const { id, quantity } of data.items) sold[id] = Math.max(0, (sold[id] ?? 0) - quantity);
      shop = { day, sold };
    } else if (status === "cancelled") {
      const refs = data.items.map((item) => db.doc(`products/${item.id}`));
      const snapshots = await tx.getAll(...refs);
      restock = snapshots.flatMap((snapshot, index) => (snapshot.exists ? [[refs[index], data.items[index].quantity]] : []));
    }

    const at = Timestamp.fromMillis(now);
    tx.update(orderRef, { status, updatedAt: at, history: [...(data.history ?? []), { status, at }] });
    if (shop) tx.set(db.doc("demo/shop"), shop);
    for (const [ref, quantity] of restock) tx.update(ref, { stock: FieldValue.increment(quantity) });
    if (status === "delivered") {
      tx.set(accountRef, {
        walletBalance: FieldValue.increment(data.bonusEarned),
        totalSpent: FieldValue.increment(data.total),
        deliveredCount: FieldValue.increment(1),
      }, { merge: true });
    } else if (status === "cancelled" && data.bonusUsed > 0) {
      tx.set(accountRef, { walletBalance: FieldValue.increment(data.bonusUsed) }, { merge: true });
    }
    return { id: order.id, status };
  });
}
