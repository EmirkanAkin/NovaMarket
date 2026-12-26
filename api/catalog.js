import { readCatalog } from "../server/catalog.js";
import { endpoint } from "../server/http.js";

// Bütün ziyaretçiler aynı kopyayı alır: Firestore'dan dakikada en fazla bir kez okunur.
const CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=600";

export default endpoint({
  GET: {
    public: true,
    run: async ({ db }) => ({ data: await readCatalog(db), headers: { "Cache-Control": CACHE } }),
  },
});
