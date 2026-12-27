import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import NotFound from "../../pages/info/NotFound";
import Spinner from "../ui/Spinner";

/** Asıl koruma firestore.rules ve /api tarafındadır; burası yalnız doğru ekranı gösterir. */
export default function RequireAuth({ admin = false }) {
  const { user, isAdmin, adminKnown, loading } = useAuth();
  const { pathname, search } = useLocation();
  if (loading || (user && admin && !adminKnown)) return <Spinner />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (admin && !isAdmin) return <NotFound />;
  return <Outlet />;
}
