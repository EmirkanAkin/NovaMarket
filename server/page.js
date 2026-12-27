import { unitPrice } from "../shared/pricing.js";
import { toCampaign, toProduct } from "./catalog.js";

const ID = /^[A-Za-z0-9_-]{2,128}$/;
const CACHED = "public, max-age=0, s-maxage=300, stale-while-revalidate=3600";
const NOT_FOUND_CACHE = "public, max-age=0, s-maxage=60";
const money = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

const escape = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const meta = (key, content) => `<meta ${key.startsWith("og:") || key.startsWith("product:") ? "property" : "name"}="${key}" content="${escape(content)}" />`;

/** Bulunamayan sayfa da siteyi açar ama arama motoru listesine girmez. */
export const notFoundPage = (html) => html.replace("</head>", `  ${meta("robots", "noindex")}\n  </head>`);

function shareImage(image, site) {
  const url = new URL(image, site);
  if (url.hostname === "images.unsplash.com") {
    url.search = new URLSearchParams({ w: "1200", h: "630", fit: "crop", q: "75", fm: "jpg" });
  }
  return url.href;
}

/** index.html içindeki genel başlık ve önizleme etiketlerini ürününkilerle değiştirir. */
export function fillProduct(html, product, price) {
  const site = /property="og:url" content="([^"]+)"/.exec(html)[1];
  const url = new URL(`/product/${product.id}`, site).href;
  const title = `${product.name} | NovaMarket`;
  const summary = `${money.format(price)} TL${product.stock > 0 ? "" : ", tükendi"}. ${product.description}`.trim();
  const tags = [
    meta("description", summary),
    meta("og:site_name", "NovaMarket"),
    meta("og:locale", "tr_TR"),
    meta("og:type", "product"),
    meta("og:title", `${product.name}, ${money.format(price)} TL`),
    meta("og:description", product.description || "NovaMarket örnek mağazasında."),
    meta("og:url", url),
    meta("og:image", shareImage(product.image, site)),
    meta("og:image:alt", product.name),
    meta("product:price:amount", price),
    meta("product:price:currency", "TRY"),
    meta("twitter:card", "summary_large_image"),
    `<link rel="canonical" href="${escape(url)}" />`,
  ];
  return html
    .replace(/\s*<meta (?:name="(?:description|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/g, "")
    // İşlevle değiştirilir; metindeki "$&" gibi parçalar özel sayılmaz.
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`);
}

export async function productPage(connect, html, id) {
  const missing = { status: 404, body: notFoundPage(html), cache: NOT_FOUND_CACHE };
  if (!ID.test(id ?? "")) return missing;
  try {
    const db = connect();
    const [product, campaign] = await db.getAll(db.doc(`products/${id}`), db.doc("settings/campaign"));
    if (!product.exists) return missing;
    const data = toProduct(product);
    return { status: 200, body: fillProduct(html, data, unitPrice(data, toCampaign(campaign))), cache: CACHED };
  } catch (error) {
    // Veritabanına ulaşılamadıysa ziyaretçi yine siteyi görür; yalnız önizleme genel kalır.
    console.error(error);
    return { status: 200, body: html, cache: "no-store" };
  }
}
