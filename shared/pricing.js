// Fiyat hesabının tek yeri. Sepet ekranı da sipariş sunucusu da bunu kullanır;
// ekranda görünen tutar ile siparişe yazılan tutar bu yüzden ayrışamaz.

export const MAX_QUANTITY = 10;
export const MAX_LINES = 30;
export const BONUS_RATE = 0.02;
export const SHIPPING_FEE = 50;
export const FREE_SHIPPING_FROM = 500;

export const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function isCampaignActive(campaign, now = Date.now()) {
  return Boolean(campaign?.active) && campaign.percent > 0 && campaign.endsAt > now;
}

/** Kampanya uygulanmış birim fiyat (TL). */
export function unitPrice(product, campaign, now = Date.now()) {
  const list = Number(product?.price) || 0;
  if (!isCampaignActive(campaign, now)) return list;
  if (campaign.category && campaign.category !== product.category) return list;
  return roundMoney(list * (1 - campaign.percent / 100));
}

/**
 * @param {{product: object, quantity: number}[]} lines
 * @param {{campaign?: object, balance?: number, useBonus?: boolean, now?: number}} options
 */
export function quote(lines, { campaign = null, balance = 0, useBonus = false, now = Date.now() } = {}) {
  const items = lines.map(({ product, quantity }) => {
    const price = unitPrice(product, campaign, now);
    return { product, quantity, price, lineTotal: roundMoney(price * quantity) };
  });

  const goods = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const shipping = goods === 0 || goods >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const bonusUsed = useBonus ? roundMoney(Math.min(Math.max(balance, 0), goods)) : 0;

  return {
    items,
    goods,
    shipping,
    bonusUsed,
    bonusEarned: roundMoney((goods - bonusUsed) * BONUS_RATE),
    total: roundMoney(goods + shipping - bonusUsed),
  };
}
