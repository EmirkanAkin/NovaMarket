import { Navigate, useParams } from "react-router-dom";
import Tabs from "../../components/admin/Tabs";
import { useTitle } from "../../lib/useTitle";
import CampaignForm from "./CampaignForm";
import ChatsPanel from "./ChatsPanel";
import OrdersPanel from "./OrdersPanel";
import ProductsPanel from "./ProductsPanel";
import SummaryPanel from "./SummaryPanel";

const TABS = {
  summary: { label: "Özet", panel: SummaryPanel },
  products: { label: "Ürünler", panel: ProductsPanel },
  orders: { label: "Siparişler", panel: OrdersPanel },
  support: { label: "Destek", panel: ChatsPanel },
  campaign: { label: "Kampanya", panel: CampaignForm },
};

export default function Admin() {
  useTitle("Yönetim paneli");
  const { tab = "summary" } = useParams();
  if (!Object.hasOwn(TABS, tab)) return <Navigate to="/admin" replace />;
  const { panel: Panel } = TABS[tab];
  return (
    <>
      <h1 className="title mb-6">Yönetim paneli</h1>
      <Tabs base="/admin" tabs={TABS} />
      <Panel />
    </>
  );
}
