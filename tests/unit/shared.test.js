import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import catalog from "../../data/products.json";
import photoCredits from "../../src/data/photoCredits.json";
import { nextStatuses } from "../../shared/orders.js";
import { CATEGORIES, checkAddress } from "../../shared/validation.js";

const address = { fullName: "Ada Yılmaz", phone: "0555 000 00 00", city: "İzmir", line: "Örnek Mah. 1. Sok. No: 2" };

describe("adres", () => {
  it("geçerli adresi boşluklarını temizleyerek kabul eder", () => {
    const result = checkAddress({ ...address, fullName: "  Ada   Yılmaz ", extra: "x" });
    expect(result).toEqual({ address, errors: {}, ok: true });
  });
  it("eksik ve hatalı alanı ayrı ayrı söyler", () => {
    const { errors } = checkAddress({ ...address, phone: "telefonum yok", city: "" });
    expect(Object.keys(errors)).toEqual(["phone", "city"]);
    expect(checkAddress(null).ok).toBe(false);
  });
});

describe("sipariş durumu", () => {
  it("müşteri yalnız hazırlanmadan önce iptal edebilir", () => {
    expect(nextStatuses("received", false)).toEqual(["cancelled"]);
    expect(nextStatuses("preparing", false)).toEqual([]);
  });
  it("teslim ve iptal son durumdur", () => {
    expect(nextStatuses("delivered", true)).toEqual([]);
    expect(nextStatuses("cancelled", true)).toEqual([]);
  });
});

describe("ürün verisi", () => {
  it("benzersiz kimlik ve ad, bilinen kategori, geçerli fiyat ve görsel içerir", () => {
    expect(new Set(catalog.map((product) => product.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map((product) => product.name)).size).toBe(catalog.length);
    for (const product of catalog) {
      expect(CATEGORIES).toContain(product.category);
      expect(product.price).toBeGreaterThan(0);
      if (product.image.startsWith("/products/")) {
        expect(existsSync(`public${product.image}`)).toBe(true);
        expect(photoCredits[product.image]?.license).toBeTruthy();
      } else expect(product.image).toMatch(/^(https:\/\/images\.unsplash\.com\/|\/placeholder\.svg$)/);
      expect(product.id).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
      expect(product.description.length).toBeGreaterThan(20);
    }
  });
});
