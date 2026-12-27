import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { authMessage } from "../../lib/authErrors";
import FormError from "../ui/FormError";

/** E-postası doğrulanmamış üyeye bağlantıyı hatırlatır; doğrulayıp sayfaya dönünce kendiliğinden kaybolur. */
export default function VerifyEmail({ children, className = "" }) {
  const { user, verified, sendVerification, checkVerified } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (verified) return undefined;
    const check = () => document.visibilityState === "visible" && checkVerified().catch(() => {});
    addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [verified, checkVerified]);

  if (verified) return null;
  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(authMessage(failure));
    }
    setBusy(false);
  };
  const send = () => run(async () => {
    await sendVerification();
    toast.success("Bağlantı gönderildi. Gelmediyse istenmeyenlere bak.");
  });
  const check = () => run(async () => {
    if (await checkVerified()) toast.success("E-postan doğrulandı.");
    else setError("Henüz doğrulanmamış. E-postandaki bağlantıya dokun, sonra yeniden dene.");
  });

  return (
    <section aria-label="E-posta doğrulama" className={`card space-y-4 p-6 ${className}`}>
      <div className="flex gap-3">
        <EnvelopeIcon className="mt-0.5 size-6 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <div className="min-w-0">
          <h2 className="text-lg font-bold">E-postanı doğrula</h2>
          <p className="muted mt-1 text-sm leading-relaxed">
            <span className="font-semibold break-all">{user.email}</span> adresine gelen bağlantıya dokun. {children}
          </p>
        </div>
      </div>
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={check} className="btn btn-primary">Doğruladım</button>
        <button type="button" disabled={busy} onClick={send} className="btn btn-quiet">Bağlantıyı yeniden gönder</button>
      </div>
    </section>
  );
}
