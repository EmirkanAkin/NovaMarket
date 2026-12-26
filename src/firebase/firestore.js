// Vitrini gezen misafir Firestore kodunu hiç indirmez: bu dosya yalnız giriş yapınca
// ya da ihtiyaç duyan sayfa açılınca yüklenir. Bağlamlardan `import()` ile çağır.
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { app, emulated } from "./app";

export const db = getFirestore(app);
if (emulated) connectFirestoreEmulator(db, "127.0.0.1", 8080);
