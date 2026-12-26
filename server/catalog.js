export function toCampaign(snapshot) {
  if (!snapshot.exists) return null;
  const data = snapshot.data();
  return {
    active: data.active === true,
    title: data.title ?? "",
    description: data.description ?? "",
    percent: Number(data.percent) || 0,
    category: data.category || null,
    endsAt: data.endsAt?.toMillis?.() ?? 0,
  };
}

export function toProduct(snapshot) {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: data.name,
    category: data.category,
    price: data.price,
    stock: data.stock ?? 0,
    image: data.image,
    description: data.description ?? "",
    ratingSum: data.ratingSum ?? 0,
    ratingCount: data.ratingCount ?? 0,
  };
}

export async function readCatalog(db) {
  const [products, campaign] = await Promise.all([
    db.collection("products").orderBy("name").get(),
    db.doc("settings/campaign").get(),
  ]);
  return { products: products.docs.map(toProduct), campaign: toCampaign(campaign) };
}
