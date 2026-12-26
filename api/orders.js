import { endpoint } from "../server/http.js";
import { changeOrderStatus, createOrder } from "../server/orders.js";

export default endpoint({
  POST: { run: async ({ db, user, body }) => ({ status: 201, data: await createOrder(db, user, body) }) },
  PATCH: { run: async ({ db, user, body }) => ({ data: await changeOrderStatus(db, user, body) }) },
});
