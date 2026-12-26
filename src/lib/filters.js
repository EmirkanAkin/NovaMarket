import { CATEGORIES } from "../../shared/validation";
import { searchKey } from "./format";

export const PAGE_SIZE = 20;

/** Filtreler adres çubuğundadır: geri tuşu ve paylaşılan bağlantı aynı listeyi açar. */
export function readFilters(params) {
  const number = (key) => {
    const value = Number.parseFloat(params.get(key));
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const category = params.get("kategori");
  return {
    search: params.get("ara") ?? "",
    category: CATEGORIES.includes(category) ? category : "",
    sort: params.get("sirala") ?? "",
    min: number("min"),
    max: number("max"),
    inStock: params.get("stok") === "1",
    page: Math.max(1, Number.parseInt(params.get("sayfa"), 10) || 1),
  };
}

const average = (product) => (product.ratingCount ? product.ratingSum / product.ratingCount : 0);

export function filterProducts(products, filters, priceOf) {
  const words = searchKey(filters.search).split(/\s+/).filter(Boolean);
  const found = products.filter((product) => {
    const price = priceOf(product);
    const text = words.length ? searchKey(`${product.name} ${product.category}`) : "";
    return (
      (!filters.category || product.category === filters.category) &&
      (filters.min === null || price >= filters.min) &&
      (filters.max === null || price <= filters.max) &&
      (!filters.inStock || product.stock > 0) &&
      words.every((word) => text.includes(word))
    );
  });
  const order = {
    ucuz: (a, b) => priceOf(a) - priceOf(b),
    pahali: (a, b) => priceOf(b) - priceOf(a),
    puan: (a, b) => average(b) - average(a) || b.ratingCount - a.ratingCount,
  }[filters.sort];
  return order ? found.sort(order) : found;
}

/** 1 … 4 5 6 … 12 — `null` boşluk demektir. */
export function pageList(current, total) {
  const pages = [];
  for (let page = 1; page <= total; page += 1) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) pages.push(page);
    else if (pages.at(-1) !== null) pages.push(null);
  }
  return pages;
}
