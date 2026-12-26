import { initializeApp } from "firebase/app";
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth } from "firebase/auth";

export const emulated = import.meta.env.VITE_USE_EMULATORS === "1";

export const app = initializeApp(
  emulated
    ? { apiKey: "demo", projectId: "demo-novamarket" }
    : {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      },
);

// getAuth() açılır pencereyle giriş kodunu da yükler; yalnız e-posta kullanıldığı için gerekmez.
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
if (emulated) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
