// data/products.json içindeki ürünleri Firestore'a yazar. Var olan ürünün stok ve puanına dokunmaz.
//   npm run seed                 ürünleri ekler / günceller
//   npm run seed -- --campaign   ayrıca örnek kampanyayı kurar
import { readFile } from "node:fs/promises";
import { Timestamp } from "firebase-admin/firestore";
import { firebase } from "../server/firebase.js";

const { db } = firebase();
const products = JSON.parse(await readFile(new URL("../data/products.json", import.meta.url), "utf8"));
const refs = products.map(({ id }) => db.doc(`products/${id}`));
const existing = await db.getAll(...refs);

const batch = db.batch();
products.forEach(({ id: _id, stock, ...product }, index) => {
  if (existing[index].exists) batch.update(refs[index], product);
  else batch.create(refs[index], { ...product, stock, ratingSum: 0, ratingCount: 0 });
});
if (process.argv.includes("--campaign")) {
  batch.set(db.doc("settings/campaign"), {
    active: true,
    title: "Yeni yıl oyuncu haftaları",
    description: "Fare, klavye ve oyuncu kulaklıklarında sepette %10 indirim.",
    percent: 10,
    category: "Oyuncu Ekipmanı",
    endsAt: Timestamp.fromDate(new Date(Date.now() + 30 * 86_400_000)),
  });
}
await batch.commit();
console.log(`${products.length} ürün yazıldı (${existing.filter((item) => !item.exists).length} yeni).`);
