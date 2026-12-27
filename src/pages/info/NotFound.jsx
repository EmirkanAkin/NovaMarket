import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import { useTitle } from "../../lib/useTitle";

export default function NotFound() {
  useTitle("Sayfa bulunamadı");
  return (
    <EmptyState title="Bu sayfa yok" text="Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.">
      <Link to="/" className="btn btn-primary">Mağazaya dön</Link>
    </EmptyState>
  );
}
