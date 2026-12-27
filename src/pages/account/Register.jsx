import { useState } from "react";
import toast from "react-hot-toast";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import AuthPage from "../../components/auth/AuthPage";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import { useAuth } from "../../contexts/AuthContext";
import { useTitle } from "../../lib/useTitle";
import { authMessage } from "../../lib/authErrors";
import { nextPath } from "../../lib/nextPath";

export default function Register() {
  useTitle("Hesap oluştur");
  const { user, isDemo, signup } = useAuth();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "", repeat: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user && !isDemo && !sending) return <Navigate to={nextPath(params)} replace />;

  const input = (key) => ({ value: form[key], required: true, onChange: (event) => setForm({ ...form, [key]: event.target.value }) });
  const submit = async (event) => {
    event.preventDefault();
    if (form.password !== form.repeat) {
      setError("Şifreler aynı değil.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await signup(form.name.trim(), form.email.trim(), form.password);
      toast.success("Hesabın açıldı. E-postana doğrulama bağlantısı gönderdik.");
    } catch (failure) {
      setError(authMessage(failure));
    }
    setSending(false);
  };

  return (
    <AuthPage title="Hesap oluştur" text="Sipariş vermek, yorum yazmak ve destek ekibine ulaşmak için.">
      <form onSubmit={submit} className="space-y-4">
        <FormError>{error}</FormError>
        <FormField label="Adın" autoComplete="name" minLength={2} maxLength={60} hint="Yorumlarında bu ad görünür." {...input("name")} />
        <FormField label="E-posta" type="email" autoComplete="email" {...input("email")} />
        <FormField label="Şifre" type="password" autoComplete="new-password" minLength={8} hint="En az 8 karakter." {...input("password")} />
        <FormField label="Şifre tekrar" type="password" autoComplete="new-password" minLength={8} {...input("repeat")} />
        <button type="submit" disabled={sending} className="btn btn-primary w-full">{sending ? "Oluşturuluyor…" : "Hesap oluştur"}</button>
      </form>
      <p className="muted mt-6 text-center text-sm">
        Hesabın var mı? <Link to={`/login?${params}`} className="font-bold text-indigo-600 hover:underline dark:text-indigo-400">Giriş yap</Link>
      </p>
    </AuthPage>
  );
}
