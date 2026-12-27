import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import VerifyEmail from "../../components/auth/VerifyEmail";
import { useAuth } from "../../contexts/AuthContext";
import { useTitle } from "../../lib/useTitle";
import { request } from "../../lib/api";
import { authMessage } from "../../lib/authErrors";
import { formatMoney } from "../../lib/format";
import { levelFor } from "../../lib/level";

function useAction() {
  const [state, setState] = useState({ busy: false, error: "" });
  const run = async (action) => {
    setState({ busy: true, error: "" });
    try {
      await action();
      setState({ busy: false, error: "" });
      return true;
    } catch (error) {
      setState({ busy: false, error: error.code?.startsWith("auth/") ? authMessage(error) : error.message });
      return false;
    }
  };
  return { ...state, run };
}

function NameForm() {
  const { name, user, rename } = useAuth();
  const [value, setValue] = useState(name);
  const { busy, error, run } = useAction();
  return (
    <form
      className="card space-y-4 p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => rename(value.trim()))) toast.success("Adın güncellendi.");
      }}
    >
      <h2 className="text-lg font-bold">Hesap bilgileri</h2>
      <FormError>{error}</FormError>
      <FormField label="Adın" autoComplete="name" required minLength={2} maxLength={60} value={value} onChange={(event) => setValue(event.target.value)} />
      <FormField label="E-posta" value={user.email} disabled readOnly />
      <button type="submit" disabled={busy || value.trim() === name} className="btn btn-primary">Kaydet</button>
    </form>
  );
}

function PasswordForm() {
  const { user, changePassword } = useAuth();
  const [form, setForm] = useState({ current: "", next: "" });
  const { busy, error, run } = useAction();
  const input = (key) => ({ type: "password", required: true, value: form[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }) });
  return (
    <form
      className="card space-y-4 p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => changePassword(form.current, form.next))) {
          setForm({ current: "", next: "" });
          toast.success("Şifren değiştirildi.");
        }
      }}
    >
      <h2 className="text-lg font-bold">Güvenlik</h2>
      <FormError>{error}</FormError>
      <input type="hidden" autoComplete="username" value={user.email} readOnly />
      <FormField label="Şu anki şifre" autoComplete="current-password" {...input("current")} />
      <FormField label="Yeni şifre" autoComplete="new-password" minLength={8} hint="En az 8 karakter." {...input("next")} />
      <button type="submit" disabled={busy} className="btn btn-primary">Şifreyi değiştir</button>
    </form>
  );
}

function DeleteAccount() {
  const { confirmPassword, logout } = useAuth();
  const [password, setPassword] = useState("");
  const { busy, error, run } = useAction();
  return (
    <details className="card p-6 lg:col-span-2">
      <summary className="font-bold text-red-700 dark:text-red-400">Hesabımı sil</summary>
      <form
        className="mt-4 max-w-md space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!window.confirm("Hesabın kalıcı olarak silinsin mi? Bu işlem geri alınamaz.")) return;
          const done = await run(async () => {
            await confirmPassword(password);
            await request("account", { method: "DELETE", body: {} });
          });
          if (!done) return;
          await logout();
          toast.success("Hesabın silindi.");
        }}
      >
        <p className="muted text-sm leading-relaxed">
          Sepetin, favorilerin, bonusun, yorumların ve destek yazışmaların silinir. Sipariş kayıtlarından adın, e-postan ve adresin çıkarılır.
        </p>
        <FormError>{error}</FormError>
        <FormField label="Şifren" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit" disabled={busy} className="btn btn-danger">{busy ? "Siliniyor…" : "Hesabımı kalıcı olarak sil"}</button>
      </form>
    </details>
  );
}

export default function Profile() {
  useTitle("Profilim");
  const { user, name, balance, account, isDemo } = useAuth();
  const spent = account?.totalSpent ?? 0;
  const { level, next, progress } = levelFor(spent);
  const stats = [
    ["Bonus bakiyesi", formatMoney(balance)],
    ["Teslim edilen sipariş", account?.deliveredCount ?? 0],
    ["Toplam alışveriş", formatMoney(spent)],
  ];
  return (
    <>
      <div className="card mb-6 grid items-center gap-8 p-6 md:p-8 lg:grid-cols-2">
        <div className="flex min-w-0 items-center gap-5">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-3xl bg-indigo-600 text-2xl font-black text-white">
            {(name || user.email).charAt(0).toLocaleUpperCase("tr")}
          </span>
          <div className="min-w-0">
            <h1 className="title truncate text-2xl md:text-3xl">{name || "Profilim"}</h1>
            <p className="muted truncate text-sm">{isDemo ? "Gece silinir" : user.email}</p>
          </div>
        </div>
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-bold">{level} üye</span>
            <span className="muted">{next ? `${next.name} için ${formatMoney(next.from - spent)} kaldı` : "En üst seviyedesin"}</span>
          </div>
          <div role="progressbar" aria-label="Üyelik seviyesi" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <dl className="grid gap-4 border-t border-gray-200 pt-6 sm:grid-cols-3 lg:col-span-2 dark:border-gray-800">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="muted text-sm">{label}</dt>
              <dd className="mt-1 text-xl font-black">{value}</dd>
            </div>
          ))}
        </dl>
        <Link to="/orders" className="btn btn-quiet w-fit">Siparişlerimi gör</Link>
      </div>
      <VerifyEmail className="mb-6">Sipariş ve yorum için gerekir.</VerifyEmail>
      {isDemo ? (
        <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="min-w-60 flex-1 text-sm">Bu hesap ve siparişleri gece silinir. Yorum yazmak ve destek ekibine ulaşmak için kendi hesabını aç.</p>
          <Link to="/register" className="btn btn-primary">Hesap oluştur</Link>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <NameForm key={name} />
          <PasswordForm />
          <DeleteAccount />
        </div>
      )}
    </>
  );
}
