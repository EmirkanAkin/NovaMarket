import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import { notFoundPage } from "./server/page.js";
import { emulatorsOn } from "./shared/emulator.js";

/** `npm run dev` sırasında /api isteklerini Vercel'deki aynı dosyalarla karşılar. */
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api", async (req, res, next) => {
        const name = req.url.split("?")[0].slice(1);
        if (!/^[a-z-]+$/.test(name)) return next();
        try {
          const module = await server.ssrLoadModule(`/api/${name}.js`);
          await module.default(req, res);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

/** Vercel tanımadığı adreste 404.html dosyasını 404 koduyla verir; site içinde yine "Bu sayfa yok" ekranı açılır. */
function notFound() {
  return {
    name: "not-found",
    apply: "build",
    async writeBundle({ dir }) {
      await writeFile(`${dir}/404.html`, notFoundPage(await readFile(`${dir}/index.html`, "utf8")));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const emulated = emulatorsOn(env.VITE_USE_EMULATORS);
  if (mode === "development") {
    console.info(emulated ? "Veritabanı: deneme sunucusu" : "Veritabanı: GERÇEK. Denemek için .env içinde VITE_USE_EMULATORS=1 yap.");
  }
  if (emulated) {
    process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
    process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
  }
  process.env.FIREBASE_SERVICE_ACCOUNT ??= env.FIREBASE_SERVICE_ACCOUNT;
  return {
    plugins: [react(), tailwindcss(), localApi(), notFound()],
  };
});
