import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fillProduct, notFoundPage, productPage } from "../../server/page.js";
import { DAY, dayStart, turkeyDay } from "../../shared/day.js";
import { isDemoId, isDemoOver, ordersOf, stepsLeft } from "../../shared/demo.js";
import { checkAddress } from "../../shared/validation.js";
import { DEMO_ADDRESS } from "../../shared/demo.js";
import { sampleChats, sampleOrders } from "../../src/lib/sampleShop.js";
import { axisTicks, summarize } from "../../src/lib/summary.js";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const products = JSON.parse(read("data/products.json"));
const now = Date.parse("2026-01-05T17:30:00+03:00");

describe("deneme hesabı", () => {
  it("gün gece yarısı Türkiye saatiyle değişir", () => {
    expect(turkeyDay(Date.parse("2026-01-05T23:59:59+03:00"))).toBe("2026-01-05");
    expect(turkeyDay(dayStart("2026-01-06"))).toBe("2026-01-06");
    expect(isDemoOver("demo-2026-01-05-abc", now)).toBe(false);
    expect(isDemoOver("demo-2026-01-05-abc", now + DAY)).toBe(true);
  });
  it("gerçek kimlikle karışmaz", () => {
    expect(isDemoId("demo-2026-01-05-abc")).toBe(true);
    for (const id of ["demolisyon1234567890", "ada_demo-2026-01-05-abc", "", undefined]) expect(isDemoId(id)).toBe(false);
    expect(ordersOf("ada_demo-2026-01-05-x")).toBe("orders");
  });
  it("adımlar sırayla biter, iptal edilen ilerlemez; sabit adres geçerlidir", () => {
    expect(stepsLeft("received").map((step) => step.status)).toEqual(["preparing", "shipped", "delivered"]);
    expect(stepsLeft("shipped").map((step) => step.status)).toEqual(["delivered"]);
    expect([stepsLeft("delivered"), stepsLeft("cancelled")]).toEqual([[], []]);
    expect(checkAddress(DEMO_ADDRESS).ok).toBe(true);
  });
});

describe("örnek mağaza", () => {
  it("aynı gün hep aynı siparişleri üretir; gelecekte sipariş yoktur", () => {
    const orders = sampleOrders(products, now);
    expect(sampleOrders([...products].reverse(), now)).toEqual(orders);
    expect(orders.length).toBeGreaterThan(40);
    expect(new Set(orders.map((order) => order.id)).size).toBe(orders.length);
    expect(orders.every((order) => order.createdAt <= now && order.total > 0)).toBe(true);
    expect(new Set(orders.map((order) => order.status))).toEqual(new Set(["received", "preparing", "shipped", "delivered", "cancelled"]));
    expect(sampleOrders([], now)).toEqual([]);
  });
  it("sohbetler sıralıdır ve son mesajı gösterir", () => {
    for (const chat of sampleChats(now)) {
      expect(chat.messages.at(-1)).toMatchObject({ text: chat.lastText, createdAt: chat.lastAt });
      expect(chat.lastAt).toBeLessThan(now);
    }
  });
  it("özet iptal edileni saymaz, eski siparişi almaz", () => {
    const item = { id: "a", name: "Kablo", quantity: 2 };
    const orders = [
      { status: "received", total: 100.1, createdAt: now, items: [item] },
      { status: "delivered", total: 200.2, createdAt: { toMillis: () => now - DAY }, items: [{ ...item, quantity: 1 }] },
      { status: "cancelled", total: 900, createdAt: now, items: [item] },
      { status: "delivered", total: 900, createdAt: now - 20 * DAY, items: [item] },
    ];
    const summary = summarize(orders, [{ name: "B", stock: 5 }, { name: "A", stock: 0 }, { name: "C", stock: 6 }], now);
    expect(summary).toMatchObject({ revenue: 300.3, count: 2, average: 150.15, statuses: { received: 1, delivered: 1, cancelled: 1 }, best: [{ id: "a", units: 3 }] });
    expect(summary.days).toHaveLength(14);
    expect(summary.days.at(-1)).toMatchObject({ day: "2026-01-05", revenue: 100.1 });
    expect(summary.low.map((product) => product.name)).toEqual(["A", "B"]);
    expect(summarize([], [], now)).toMatchObject({ revenue: 0, average: 0, best: [] });
  });
  it("grafik çizgileri yuvarlak sayılardır ve en yüksek değeri kapsar", () => {
    expect(axisTicks(0)).toEqual([0]);
    expect(axisTicks(187_000)).toEqual([0, 50_000, 100_000, 150_000, 200_000]);
    expect(axisTicks(3)).toEqual([0, 1, 2, 3]);
  });
});

describe("ürün önizlemesi", () => {
  const html = read("index.html");
  const product = { id: "kablo-001", name: 'Kablo "$&" <b>', description: "Uzun & sağlam", price: 1250.5, stock: 1, image: "/products/kablo.webp" };
  it("ad, fiyat ve resim gelir; genel etiketler kalmaz, metin sayfaya kod olarak giremez", () => {
    const page = fillProduct(html, product, 1250.5);
    expect(page).toContain("<title>Kablo &#34;$&#38;&#34; &#60;b&#62; | NovaMarket</title>");
    expect(page).toContain('content="Kablo &#34;$&#38;&#34; &#60;b&#62;, 1.250,5 TL"');
    expect(page).toContain('property="og:image" content="https://nova-market-jet.vercel.app/products/kablo.webp"');
    expect(page).toContain('rel="canonical" href="https://nova-market-jet.vercel.app/product/kablo-001"');
    for (const key of ['property="og:title"', 'property="og:url"', 'property="og:type"', 'name="description"', "<title>"]) expect(page.split(key)).toHaveLength(2);
    expect(page).not.toContain("<b>");
    expect(page).toContain('<script type="module"');
  });
  it("Unsplash fotoğrafı paylaşım boyutunda istenir", () => {
    expect(fillProduct(html, { ...product, image: "https://images.unsplash.com/photo-1?q=80&w=800" }, 1)).toContain("photo-1?w=1200&#38;h=630");
  });
  it("bozuk adres 404 döner; veritabanı yoksa site yine açılır", async () => {
    const down = () => { throw new Error("bağlantı yok"); };
    expect(await productPage(down, html, "../users/ada")).toMatchObject({ status: 404, body: notFoundPage(html) });
    const error = console.error;
    console.error = () => {};
    expect(await productPage(down, html, "kablo-001")).toMatchObject({ status: 200, body: html, cache: "no-store" });
    console.error = error;
  });
});

describe("adresler", () => {
  it("uygulamadaki her sayfa yayında da açılır, olmayan sayfa 404'e düşer", () => {
    const { rewrites } = JSON.parse(read("vercel.json"));
    const known = rewrites[1].source.match(/\((.*)\)/)[1].split("|");
    const pages = [...read("src/App.jsx").matchAll(/<Route path="([a-z-]+)/g)].map((match) => match[1]).filter((path) => path !== "product");
    expect([...known].sort()).toEqual(pages.sort());
  });
});
