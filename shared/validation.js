export const CATEGORIES = [
  "Bilgisayar",
  "Akıllı Telefon",
  "Oyuncu Ekipmanı",
  "Monitör & Ekran",
  "Akıllı Saat",
  "Aksesuar",
];

export const REVIEW_MAX = 1000;

const ADDRESS_FIELDS = {
  fullName: { label: "Ad soyad", min: 3, max: 80 },
  phone: { label: "Telefon", min: 10, max: 20, pattern: /^[+\d][\d\s()-]+$/ },
  city: { label: "Şehir", min: 2, max: 40 },
  line: { label: "Açık adres", min: 10, max: 300 },
};

/** Adresi temizler; hatalıysa alan adı → mesaj sözlüğü döner. */
export function checkAddress(input) {
  const address = {};
  const errors = {};
  for (const [key, rule] of Object.entries(ADDRESS_FIELDS)) {
    const value = typeof input?.[key] === "string" ? input[key].trim().replace(/\s+/g, " ") : "";
    address[key] = value;
    if (!value) errors[key] = `${rule.label} gerekli.`;
    else if (value.length < rule.min) errors[key] = `${rule.label} çok kısa.`;
    else if (value.length > rule.max) errors[key] = `${rule.label} en fazla ${rule.max} karakter olabilir.`;
    else if (rule.pattern && !rule.pattern.test(value)) errors[key] = `${rule.label} geçerli görünmüyor.`;
  }
  return { address, errors, ok: Object.keys(errors).length === 0 };
}
