import { describe, expect, it } from "vitest";
import { isCampaignActive, quote, unitPrice } from "../../shared/pricing.js";

const laptop = { id: "laptop", category: "Bilgisayar", price: 1000 };
const cable = { id: "cable", category: "Aksesuar", price: 99.9 };
const now = 1_000_000;
const campaign = { active: true, percent: 15, category: "Bilgisayar", endsAt: now + 1 };

describe("kampanya", () => {
  it("yalnız kendi kategorisine ve süresi dolana kadar uygulanır", () => {
    expect(unitPrice(laptop, campaign, now)).toBe(850);
    expect(unitPrice(cable, campaign, now)).toBe(99.9);
    expect(unitPrice(laptop, campaign, now + 1)).toBe(1000);
    expect(unitPrice(laptop, { ...campaign, active: false }, now)).toBe(1000);
    expect(isCampaignActive(null, now)).toBe(false);
  });
  it("kategori seçilmemişse her üründe geçerlidir", () => {
    expect(unitPrice(cable, { ...campaign, category: null }, now)).toBe(84.92);
  });
});

describe("tutar", () => {
  it("500 TL ve üzerinde kargo ücretsizdir", () => {
    expect(quote([{ product: { price: 499.99 }, quantity: 1 }]).shipping).toBe(50);
    expect(quote([{ product: { price: 250 }, quantity: 2 }]).shipping).toBe(0);
    expect(quote([]).total).toBe(0);
  });
  it("bonus ürün tutarını aşamaz, kargoyu ödemez ve kendinden bonus kazandırmaz", () => {
    const result = quote([{ product: { price: 100 }, quantity: 1 }], { balance: 500, useBonus: true });
    expect(result).toMatchObject({ goods: 100, shipping: 50, bonusUsed: 100, bonusEarned: 0, total: 50 });
  });
  it("istenmedikçe bonus kullanılmaz", () => {
    expect(quote([{ product: laptop, quantity: 1 }], { balance: 100 })).toMatchObject({ bonusUsed: 0, bonusEarned: 20, total: 1000 });
  });
  it("kuruşlar kaymaz", () => {
    expect(quote([{ product: { price: 0.1 }, quantity: 3 }]).goods).toBe(0.3);
    expect(quote([{ product: cable, quantity: 3 }]).goods).toBe(299.7);
  });
});
