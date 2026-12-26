import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { initializeFirestore } from "firebase-admin/firestore";

let services;

function credentials() {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return { projectId: process.env.GCLOUD_PROJECT || "demo-novamarket" };
  }
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT tanımlı değil.");
  const json = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  const account = JSON.parse(json);
  return { credential: cert(account), projectId: account.project_id };
}

export function firebase() {
  if (!services) {
    const app = getApps()[0] ?? initializeApp(credentials());
    // REST, soğuk açılışta gRPC'den belirgin biçimde hızlı.
    const db = initializeFirestore(app, { preferRest: !process.env.FIRESTORE_EMULATOR_HOST });
    services = { auth: getAuth(app), db };
  }
  return services;
}
