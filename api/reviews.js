import { endpoint } from "../server/http.js";
import { deleteReview, saveReview } from "../server/reviews.js";

export default endpoint({
  POST: { run: async ({ db, user, body }) => ({ status: 201, data: await saveReview(db, user, body) }) },
  DELETE: { run: async ({ db, user, body }) => ({ data: await deleteReview(db, user, body) }) },
});
