import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { authMessage } from "../../lib/authErrors";

/** Üyelik istemeden giriş yapar. Gerçek hesabı açık olana gösterme: yerine geçer. */
export default function DemoButton({ next, className = "btn-dark" }) {
  const { startDemo } = useAuth();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const start = async () => {
    setBusy(true);
    try {
      await startDemo();
      toast.success("Deneme hesabındasın. Sepetine ürün ekleyip sipariş verebilirsin.");
      navigate(next);
    } catch (error) {
      toast.error(error.code?.startsWith("auth/") ? authMessage(error) : error.message);
      setBusy(false);
    }
  };
  return <button type="button" onClick={start} disabled={busy} className={`btn ${className}`}>{busy ? "Hazırlanıyor…" : "Deneme hesabıyla gir"}</button>;
}
