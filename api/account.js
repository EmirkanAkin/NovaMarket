import { deleteAccount } from "../server/account.js";
import { firebase } from "../server/firebase.js";
import { endpoint } from "../server/http.js";

export default endpoint({
  DELETE: { run: async ({ db, user }) => ({ data: await deleteAccount(db, firebase().auth, user) }) },
});
