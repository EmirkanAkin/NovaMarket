import { cleanDemo } from "../server/demo.js";
import { firebase } from "../server/firebase.js";
import { endpoint } from "../server/http.js";

// Vercel her gece çağırır (vercel.json, "crons").
export default endpoint({
  GET: { public: true, run: async ({ db }) => ({ data: await cleanDemo(db, firebase().auth) }) },
});
