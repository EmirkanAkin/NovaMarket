// Kayıtlı bir kullanıcıya yönetici yetkisi verir ya da geri alır.
//   npm run make-admin -- eposta@ornek.com
//   npm run make-admin -- eposta@ornek.com --remove
import { FieldValue } from "firebase-admin/firestore";
import { firebase } from "../server/firebase.js";

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("Kullanım: npm run make-admin -- eposta@ornek.com [--remove]");
  process.exit(1);
}
const { auth, db } = firebase();
const { uid } = await auth.getUserByEmail(email);
if (flag === "--remove") await db.doc(`admins/${uid}`).delete();
else await db.doc(`admins/${uid}`).set({ grantedAt: FieldValue.serverTimestamp() });
console.log(flag === "--remove" ? "Yetki kaldırıldı." : "Yönetici yetkisi verildi.");
