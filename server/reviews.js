import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { REVIEW_MAX } from "../shared/validation.js";
import { ApiError, refuseDemo, requireVerified } from "./errors.js";

const ID = /^[A-Za-z0-9_-]{8,128}$/;

/** Kullanıcı başına ürün başına tek yorum; ortalama puan ürün belgesinde birlikte güncellenir. */
export async function saveReview(db, user, body, now = Date.now()) {
  refuseDemo(user);
  requireVerified(user);
  const { productId, rating } = body;
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (typeof productId !== "string" || !ID.test(productId)) throw new ApiError(400, "bad_product", "Ürün okunamadı.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, "bad_rating", "1 ile 5 arasında bir puan seç.");
  if (comment.length < 3) throw new ApiError(400, "short_comment", "Yorumun çok kısa.");
  if (comment.length > REVIEW_MAX) throw new ApiError(400, "long_comment", `Yorum en fazla ${REVIEW_MAX} karakter olabilir.`);

  const bought = await db.collection("orders")
    .where("userId", "==", user.uid)
    .where("productIds", "array-contains", productId)
    .select("status")
    .get();
  const verified = bought.docs.some((order) => order.get("status") === "delivered");

  const productRef = db.doc(`products/${productId}`);
  const reviewRef = db.doc(`reviews/${productId}_${user.uid}`);
  return db.runTransaction(async (tx) => {
    const [product, previous] = await tx.getAll(productRef, reviewRef);
    if (!product.exists) throw new ApiError(404, "product_not_found", "Ürün bulunamadı.");
    const at = Timestamp.fromMillis(now);
    tx.set(reviewRef, {
      productId,
      userId: user.uid,
      userName: user.name || "NovaMarket üyesi",
      rating,
      comment,
      verified,
      createdAt: previous.exists ? previous.get("createdAt") : at,
      updatedAt: at,
    });
    tx.update(productRef, {
      ratingSum: FieldValue.increment(rating - (previous.get("rating") ?? 0)),
      ratingCount: FieldValue.increment(previous.exists ? 0 : 1),
    });
    return { id: reviewRef.id, verified };
  });
}

export async function deleteReview(db, user, body) {
  if (typeof body.reviewId !== "string" || !/^[A-Za-z0-9_-]{8,260}$/.test(body.reviewId)) {
    throw new ApiError(400, "bad_review", "Yorum okunamadı.");
  }
  const admin = await user.isAdmin();
  const reviewRef = db.doc(`reviews/${body.reviewId}`);
  return db.runTransaction(async (tx) => {
    const review = await tx.get(reviewRef);
    if (!review.exists || (!admin && review.get("userId") !== user.uid)) {
      throw new ApiError(404, "review_not_found", "Yorum bulunamadı.");
    }
    const productRef = db.doc(`products/${review.get("productId")}`);
    const product = await tx.get(productRef);
    tx.delete(reviewRef);
    if (product.exists) {
      tx.update(productRef, {
        ratingSum: FieldValue.increment(-review.get("rating")),
        ratingCount: FieldValue.increment(-1),
      });
    }
    return { id: review.id };
  });
}
