import { FieldValue } from "firebase-admin/firestore";
import { ApiError, refuseDemo } from "./errors.js";
import { deleteReview } from "./reviews.js";

const RECENT_LOGIN = 5 * 60;

/** Hesabı ve kişisel verileri siler. Siparişler ciro için kalır, kişisel alanları temizlenir. */
export async function deleteAccount(db, auth, user, now = Date.now()) {
  refuseDemo(user);
  if (now / 1000 - user.authTime > RECENT_LOGIN) throw new ApiError(401, "login_again", "Güvenlik için şifreni yeniden yaz.");
  if (await user.isAdmin()) throw new ApiError(409, "admin_account", "Yönetici hesabı buradan silinemez.");

  const [reviews, orders] = await Promise.all([
    db.collection("reviews").where("userId", "==", user.uid).get(),
    db.collection("orders").where("userId", "==", user.uid).get(),
  ]);
  if (orders.docs.some((order) => ["received", "preparing", "shipped"].includes(order.get("status")))) {
    throw new ApiError(409, "open_orders", "Süren siparişin var. Önce tamamlanmasını bekle ya da iptal et.");
  }
  for (const review of reviews.docs) await deleteReview(db, user, { reviewId: review.id });

  const writer = db.bulkWriter();
  for (const order of orders.docs) {
    writer.update(order.ref, { userId: "silinmis", userEmail: "", address: FieldValue.delete() });
  }
  writer.delete(db.doc(`carts/${user.uid}`));
  writer.delete(db.doc(`wishlists/${user.uid}`));
  writer.delete(db.doc(`users/${user.uid}`));
  await writer.close();
  await db.recursiveDelete(db.doc(`chats/${user.uid}`));
  await auth.deleteUser(user.uid);
  return { deleted: true };
}
