import { describe, expect, it } from "vitest";
import { autoReply } from "../../src/lib/autoReply.js";
import { filterProducts, pageList, readFilters } from "../../src/lib/filters.js";
import { searchKey } from "../../src/lib/format.js";
import { imageUrl } from "../../src/lib/images.js";
import { levelFor } from "../../src/lib/level.js";
import { nextPath } from "../../src/lib/nextPath.js";

const products = [
  { id: "a", name: "iPhone 15", category: "Akıllı Telefon", price: 50, stock: 1, ratingSum: 0, ratingCount: 0 },
  { id: "b", name: "Şarj Aleti", category: "Aksesuar", price: 10, stock: 0, ratingSum: 5, ratingCount: 1 },
  { id: "c", name: "Kılıf", category: "Aksesuar", price: 20, stock: 3, ratingSum: 8, ratingCount: 2 },
];
const ids = (query) => filterProducts(products, readFilters(new URLSearchParams(query)), (product) => product.price).map((product) => product.id);

describe("arama ve filtre", () => {
  it("Türkçe büyük/küçük harfe ve işaretlere takılmaz", () => {
    expect(ids({ ara: "İPHONE" })).toEqual(["a"]);
    expect(ids({ ara: "IPHONE" })).toEqual(["a"]);
    expect(ids({ ara: "sarj" })).toEqual(["b"]);
    expect(ids({ ara: "KILIF" })).toEqual(["c"]);
    expect(ids({ ara: "telefon 15" })).toEqual(["a"]);
    expect(searchKey("ÇĞİÖŞÜ ığ")).toBe("cgiosu ig");
  });
  it("fiyat, stok ve sıralama birlikte çalışır; bozuk değerler yok sayılır", () => {
    expect(ids({ min: "15", max: "40" })).toEqual(["c"]);
    expect(ids({ sirala: "ucuz", stok: "1" })).toEqual(["c", "a"]);
    expect(ids({ sirala: "puan" })).toEqual(["b", "c", "a"]);
    expect(ids({ min: "abc", kategori: "Yok", sirala: "?" })).toEqual(["a", "b", "c"]);
  });
  it("sayfa listesi aradaki boşluğu gösterir", () => {
    expect(pageList(1, 3)).toEqual([1, 2, 3]);
    expect(pageList(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
  });
});

describe("yardımcılar", () => {
  it("giriş sonrası yalnız site içi adrese dönülür", () => {
    const go = (next) => nextPath(new URLSearchParams({ next }));
    expect(go("/checkout?a=1")).toBe("/checkout?a=1");
    for (const bad of ["https://kotu.example", "//kotu.example", "/\\kotu.example", "javascript:alert(1)"]) expect(go(bad)).toBe("/");
  });
  it("yalnız Unsplash görselini boyutlandırır", () => {
    expect(imageUrl("https://images.unsplash.com/photo-1?w=800&q=80", 400)).toContain("w=400");
    expect(imageUrl("https://ornek.com/a.jpg", 400)).toBe("https://ornek.com/a.jpg");
    expect(imageUrl("", 400)).toBe("/placeholder.svg");
  });
  it("seviye eşikleri", () => {
    expect(levelFor(0)).toMatchObject({ level: "Bronz", progress: 0 });
    expect(levelFor(25_000)).toMatchObject({ level: "Gümüş", progress: 0 });
    expect(levelFor(999_999)).toMatchObject({ level: "Platin", next: null, progress: 1 });
  });
  it("otomatik yanıt bilmediği soruda susar", () => {
    expect(autoReply("Kargom nerede?")).toMatch(/Siparişlerim/);
    expect(autoReply("ŞİFREMİ unuttum")).toMatch(/Güvenlik/);
    expect(autoReply("asdf")).toBeNull();
  });
});
