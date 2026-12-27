import { createHmac, randomBytes } from "node:crypto";
import { FieldPath, FieldValue, Timestamp } from "firebase-admin/firestore";
import { turkeyDay } from "../shared/day.js";
import { DEMO_BONUS, DEMO_PREFIX, stepsLeft } from "../shared/demo.js";
import { ApiError } from "./errors.js";

export const STARTS_PER_VISITOR = 10;
export const STARTS_PER_DAY = 1000;
const OPEN = ["received", "preparing", "shipped"];
const COLLECTIONS = ["demoOrders", "demoVisits", "carts", "wishlists", "users"];
const BATCH = 400;

/** Deneme mağazasında bugün satılanlar: ürün → adet. Dünden kalan kayıt boş sayılır; stok gece yarısı böyle yenilenir. */
export const soldToday = (shop, day) => (shop.get("day") === day ? shop.get("sold") ?? {} : {});

/** Ziyaretçinin IP adresi saklanmaz; o güne özel, geri çevrilemeyen bir özeti sayılır. */
function visitorKey(ip, day) {
  const secret = process.env.FIREBASE_SERVICE_ACCOUNT || "deneme-sunucusu";
  return createHmac("sha256", secret).update(`${day} ${ip}`).digest("hex").slice(0, 24);
}

/** Yeni bir deneme hesabı açar ve tarayıcının giriş yapacağı belirteci verir. */
export async function startDemo(db, auth, ip, now = Date.now()) {
  const day = turkeyDay(now);
  const uid = `${DEMO_PREFIX}${day}-${randomBytes(9).toString("hex")}`;
  const mine = db.doc(`demoVisits/${DEMO_PREFIX}${day}-${visitorKey(ip, day)}`);
  const everyone = db.doc(`demoVisits/${DEMO_PREFIX}${day}-hepsi`);
  await db.runTransaction(async (tx) => {
    const [own, total] = await tx.getAll(mine, everyone);
    if ((own.get("count") ?? 0) >= STARTS_PER_VISITOR || (total.get("count") ?? 0) >= STARTS_PER_DAY) {
      throw new ApiError(429, "demo_limit", "Bugünlük deneme hakkı doldu. Yarın yeniden dene ya da ücretsiz hesap aç.");
    }
    for (const visit of [mine, everyone]) tx.set(visit, { count: FieldValue.increment(1) }, { merge: true });
    tx.create(db.doc(`users/${uid}`), { walletBalance: DEMO_BONUS });
  });
  return { token: await auth.createCustomToken(uid) };
}

/** Vakti gelen deneme siparişlerini ilerletir. Kim çağırırsa çağırsın sonuç aynıdır: adımların saati siparişte bellidir. */
export async function advanceDemoOrders(db, now = Date.now()) {
  const open = await db.collection("demoOrders").where("status", "in", OPEN).limit(50).get();
  const due = (order) => stepsLeft(order.get("status")).filter((step) => order.get("createdAt").toMillis() + step.after <= now);
  const moved = await Promise.all(
    open.docs.filter((order) => due(order).length > 0).map(({ ref }) =>
      db.runTransaction(async (tx) => {
        const order = await tx.get(ref);
        const steps = order.exists ? due(order) : [];
        if (steps.length === 0) return 0;
        const history = steps.map(({ status, after }) => ({ status, at: Timestamp.fromMillis(order.get("createdAt").toMillis() + after) }));
        const last = history.at(-1);
        tx.update(ref, { status: last.status, updatedAt: last.at, history: [...order.get("history"), ...history] });
        if (last.status === "delivered") {
          tx.set(db.doc(`users/${order.get("userId")}`), {
            walletBalance: FieldValue.increment(order.get("bonusEarned")),
            totalSpent: FieldValue.increment(order.get("total")),
            deliveredCount: FieldValue.increment(1),
          }, { merge: true });
        }
        return 1;
      })),
  );
  return { moved: moved.reduce((sum, count) => sum + count, 0) };
}

/** Bugünden önceki deneme hesaplarını ve kayıtlarını siler. Bugünkülere dokunmaz, bu yüzden kim çağırsa zararsızdır. */
export async function cleanDemo(db, auth, now = Date.now()) {
  const today = `${DEMO_PREFIX}${turkeyDay(now)}`;
  let deleted = 0;
  for (const name of COLLECTIONS) {
    for (;;) {
      const old = await db.collection(name)
        .where(FieldPath.documentId(), ">=", DEMO_PREFIX)
        .where(FieldPath.documentId(), "<", today)
        .limit(BATCH)
        .get();
      if (old.empty) break;
      // Hesabın kendisi önce silinir: yarıda kalırsa kaydı durduğu için ertesi gece yeniden bulunur.
      if (name === "users") {
        const { failureCount, errors } = await auth.deleteUsers(old.docs.map((item) => item.id));
        if (failureCount > 0) throw errors[0].error;
      }
      const batch = db.batch();
      for (const item of old.docs) batch.delete(item.ref);
      await batch.commit();
      deleted += old.size;
    }
  }
  return { deleted };
}
