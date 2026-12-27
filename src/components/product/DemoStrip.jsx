import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import DemoButton from "../auth/DemoButton";

/** Ana sayfada mağazanın nasıl deneneceğini söyler; kendi hesabıyla girene görünmez. */
export default function DemoStrip() {
  const { user, isDemo, loading } = useAuth();
  if (loading || (user && !isDemo)) return null;
  return (
    <section className="card flex flex-wrap items-center justify-between gap-x-8 gap-y-4 p-6">
      <div className="min-w-64 flex-1">
        <h2 className="text-lg font-bold">{isDemo ? "Deneme hesabındasın" : "Üye olmadan dene"}</h2>
        <p className="muted mt-1 text-sm leading-relaxed">
          {isDemo
            ? "Sepetine bir ürün ekle ve siparişi onayla; adres hazır. Siparişin yönetim panelinde anında görünür."
            : "Deneme hesabıyla sipariş ver, siparişinin mağaza tarafına nasıl düştüğünü yönetim panelinde izle."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {!isDemo && <DemoButton next="/" className="btn-primary" />}
        <Link to="/panel" className="btn btn-quiet">Yönetim panelini gez</Link>
      </div>
    </section>
  );
}
