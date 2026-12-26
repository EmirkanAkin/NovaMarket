import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (env.VITE_USE_EMULATORS === "1") {
    process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
    process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
  }
  process.env.FIREBASE_SERVICE_ACCOUNT ??= env.FIREBASE_SERVICE_ACCOUNT;
  return {
    plugins: [react(), tailwindcss(), localApi()],
  };
});
