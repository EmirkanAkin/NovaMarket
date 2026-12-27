import { firebase } from "../server/firebase.js";
import { productPage } from "../server/page.js";

let html;

/** Yayındaki index.html. Vercel işlevleri siteden önce paketlediği için dosya yanında gelmez; aynı adresten bir kez okunur. */
async function readTemplate({ headers }) {
  const response = await fetch(`${headers["x-forwarded-proto"] ?? "http"}://${headers.host}/index.html`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`index.html okunamadı: ${response.status}`);
  return response.text();
}

/** /product/… sayfası: aynı site, ama bağlantı önizlemesi için ürünün adı, fiyatı ve resmi içinde gelir. */
export default async function page(req, res) {
  html ??= await readTemplate(req);
  const id = new URL(req.url, "http://site").searchParams.get("id") ?? new URL(req.url, "http://site").pathname.split("/").pop();
  const { status, body, cache } = await productPage(() => firebase().db, html, id);
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(req.method === "HEAD" ? undefined : body);
}
