/**
 * Yöneticinin yalnız değiştirdiği alanları döndürür. Stok fark olarak uygulanır: form açıkken gelen siparişin
 * düştüğü adet geri eklenmez.
 * `opened` form açıldığındaki ürün, `form` kaydedilen değerler, `current` sunucudaki son hâl.
 */
export function productChanges(opened, form, current) {
  const changes = {};
  for (const [key, value] of Object.entries(form)) {
    if (key === "stock" || value === (opened[key] ?? "")) continue;
    changes[key] = value;
  }
  const difference = form.stock - opened.stock;
  if (difference) changes.stock = Math.max(0, current.stock + difference);
  return changes;
}
