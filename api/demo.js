import { advanceDemoOrders, startDemo } from "../server/demo.js";
import { firebase } from "../server/firebase.js";
import { endpoint, visitorIp } from "../server/http.js";

export default endpoint({
  POST: { public: true, run: async ({ db, req }) => ({ status: 201, data: await startDemo(db, firebase().auth, visitorIp(req)) }) },
  PATCH: { public: true, run: async ({ db }) => ({ data: await advanceDemoOrders(db) }) },
});
