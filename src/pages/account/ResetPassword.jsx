import { useState } from "react";
import { Link } from "react-router-dom";
import AuthPage from "../../components/auth/AuthPage";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import { useAuth } from "../../contexts/AuthContext";
import { useTitle } from "../../lib/useTitle";
import { authMessage } from "../../lib/authErrors";

export default function ResetPassword() {
  useTitle("Şifre sıfırlama");
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await resetPassword(email.trim());
      setState("sent");
    } catch (failure) {
      if (failure.code === "auth/user-not-found") {
        setState("sent");
        return;
      }
      setError(authMessage(failure));
      setState("idle");
    }
  };

  return (
    <AuthPage title="Şifre sıfırlama" text={state === "sent" ? undefined : "E-postana yeni şifre belirleme bağlantısı göndeririz."}>
      {state === "sent" ? (
        <p className="text-center text-sm leading-relaxed">
          Bu adresle bir hesap varsa bağlantı gönderildi. Gelmediyse istenmeyen e-posta klasörüne bak.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <FormError>{error}</FormError>
          <FormField label="E-posta" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full">Bağlantı gönder</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-bold text-indigo-600 hover:underline dark:text-indigo-400">Girişe dön</Link>
      </p>
    </AuthPage>
  );
}
