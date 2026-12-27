import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import AuthPage from "../../components/auth/AuthPage";
import DemoButton from "../../components/auth/DemoButton";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import { useAuth } from "../../contexts/AuthContext";
import { useTitle } from "../../lib/useTitle";
import { authMessage } from "../../lib/authErrors";
import { nextPath } from "../../lib/nextPath";

export default function Login() {
  useTitle("Giriş yap");
  const { user, isDemo, login } = useAuth();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user && !isDemo) return <Navigate to={nextPath(params)} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await login(email.trim(), password);
    } catch (failure) {
      setError(authMessage(failure));
      setSending(false);
    }
  };

  return (
    <AuthPage title="Tekrar hoş geldin">
      <form onSubmit={submit} className="space-y-4">
        <FormError>{error}</FormError>
        <FormField label="E-posta" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <FormField label="Şifre" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit" disabled={sending} className="btn btn-primary w-full">{sending ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>
      <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
        <Link to="/reset-password" className="muted py-1 hover:underline">Şifremi unuttum</Link>
        <Link to={`/register?${params}`} className="py-1 font-bold text-indigo-600 hover:underline dark:text-indigo-400">Hesap oluştur</Link>
      </div>
      {!isDemo && (
        <div className="mt-6 border-t border-gray-200 pt-6 text-center dark:border-gray-800">
          <DemoButton next={nextPath(params)} className="btn-dark w-full" />
          <p className="muted mt-3 text-sm">Üyelik ve e-posta istemez. Alışverişi denemen içindir, gece silinir.</p>
        </div>
      )}
    </AuthPage>
  );
}
