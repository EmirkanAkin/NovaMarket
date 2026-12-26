import { Navigate, NavLink, useParams } from "react-router-dom";
import { useTitle } from "../../hooks/useTitle";
import CampaignForm from "./CampaignForm";
import ChatsPanel from "./ChatsPanel";
import OrdersPanel from "./OrdersPanel";
import ProductsPanel from "./ProductsPanel";

const TABS = {
  products: { label: "Ürünler", panel: ProductsPanel },
  orders: { label: "Siparişler", panel: OrdersPanel },
  support: { label: "Destek", panel: ChatsPanel },
  campaign: { label: "Kampanya", panel: CampaignForm },
};

export default function Admin() {
  useTitle("Yönetim paneli");
  const { tab = "products" } = useParams();
  if (!Object.hasOwn(TABS, tab)) return <Navigate to="/admin" replace />;
  const { panel: Panel } = TABS[tab];
  return (
    <>
      <h1 className="title mb-6">Yönetim paneli</h1>
      <nav aria-label="Yönetim bölümleri" className="no-scrollbar mb-8 flex gap-2 overflow-x-auto py-1">
        {Object.entries(TABS).map(([key, { label }]) => (
          <NavLink
            key={key}
            to={key === "products" ? "/admin" : `/admin/${key}`}
            end
            className={({ isActive }) => `btn shrink-0 ${isActive ? "bg-gray-900 text-white dark:bg-indigo-600" : "btn-quiet"}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Panel />
    </>
  );
}
