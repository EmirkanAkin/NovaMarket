import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isCampaignActive, unitPrice } from "../../shared/pricing";
import { request } from "../lib/api";

const CatalogContext = createContext(null);
export const useCatalog = () => useContext(CatalogContext);

/** Ürünleri ve kampanyayı bir kez indirir; vitrin, sepet ve favoriler aynı kopyayı kullanır. */
export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: "loading", products: [], campaign: null });
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const { products, campaign } = await request("catalog");
      setNow(Date.now());
      setState({ status: "ready", products, campaign });
    } catch {
      setState((previous) => (previous.status === "ready" ? previous : { ...previous, status: "error" }));
    }
  }, []);

  useEffect(() => {
    // Durum yalnız ağ yanıtı gelince değişir.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const campaign = isCampaignActive(state.campaign, now) ? state.campaign : null;

  // Kampanya bittiği an fiyatlar sayfa yenilenmeden normale döner.
  useEffect(() => {
    if (!campaign) return undefined;
    const wait = Math.min(campaign.endsAt - Date.now() + 50, 2 ** 31 - 1);
    const timer = setTimeout(() => setNow(Date.now()), Math.max(wait, 0));
    return () => clearTimeout(timer);
  }, [campaign, now]);

  const value = useMemo(() => {
    const byId = new Map(state.products.map((product) => [product.id, product]));
    return {
      ...state,
      campaign,
      byId,
      reload: load,
      priceOf: (product) => unitPrice(product, campaign, now),
    };
  }, [state, campaign, now, load]);

  return <CatalogContext value={value}>{children}</CatalogContext>;
}
