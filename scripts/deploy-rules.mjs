// firestore.rules ve firestore.indexes.json dosyalarını canlı projeye yükler (npm run deploy:rules).
import { readFile } from "node:fs/promises";
import { applicationDefault, getApp } from "firebase-admin/app";
import { getSecurityRules } from "firebase-admin/security-rules";
import { firebase } from "../server/firebase.js";

firebase();
const app = getApp();
const root = new URL("../", import.meta.url);

await getSecurityRules(app).releaseFirestoreRulesetFromSource(await readFile(new URL("firestore.rules", root), "utf8"));
console.log("Kurallar yüklendi.");

const { access_token: token } = await (app.options.credential ?? applicationDefault()).getAccessToken();
const { indexes } = JSON.parse(await readFile(new URL("firestore.indexes.json", root), "utf8"));
for (const { collectionGroup, ...index } of indexes) {
  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${app.options.projectId}/databases/(default)/collectionGroups/${collectionGroup}/indexes`,
    { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(index) },
  );
  if (response.ok) console.log(`${collectionGroup} dizini oluşturuluyor.`);
  else if (response.status === 409) console.log(`${collectionGroup} dizini zaten var.`);
  else console.error(`${collectionGroup} dizini kurulamadı: ${(await response.json()).error.message}`);
}
