import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CATEGORIES } from "../../../shared/validation";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import Spinner from "../../components/ui/Spinner";
import { db } from "../../firebase/firestore";

const EMPTY = { active: false, title: "", description: "", percent: "10", category: "", endsAt: "" };

/** `datetime-local` alanı saat dilimi taşımaz; yerel saate çevrilir. */
const toLocalInput = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export default function CampaignForm() {
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "settings", "campaign")).then(
      (snapshot) => {
        const data = snapshot.data();
        setForm(data ? { ...data, percent: String(data.percent), category: data.category ?? "", endsAt: toLocalInput(data.endsAt.toDate()) } : EMPTY);
      },
      () => {
        setForm(EMPTY);
        setError("Kampanya okunamadı.");
      },
    );
  }, []);

  if (!form) return <Spinner />;
  const input = (key) => ({ value: form[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }) });

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await setDoc(doc(db, "settings", "campaign"), {
        active: form.active,
        title: form.title.trim(),
        description: form.description.trim(),
        percent: Number(form.percent),
        category: form.category || null,
        endsAt: Timestamp.fromDate(new Date(form.endsAt)),
      });
      toast.success("Kampanya kaydedildi.");
    } catch (failure) {
      console.error(failure);
      setError("Kaydedilemedi. Alanları kontrol et.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-2xl space-y-4 p-6">
      <p className="muted text-sm leading-relaxed">Açıkken ana sayfada geri sayımla görünür ve indirim sepette gerçekten uygulanır. Süre dolunca fiyatlar kendiliğinden normale döner.</p>
      <FormError>{error}</FormError>
      <label className="flex items-center gap-3 font-semibold">
        <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} className="size-5 accent-indigo-600" />
        Kampanya açık
      </label>
      <FormField label="Başlık" required minLength={2} maxLength={80} {...input("title")} />
      <FormField label="Açıklama" maxLength={200} {...input("description")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="İndirim (%)" type="number" required min="1" max="90" step="1" {...input("percent")} />
        <FormField as="select" label="Kategori" {...input("category")}>
          <option value="">Bütün ürünler</option>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </FormField>
        <FormField label="Bitiş" type="datetime-local" required {...input("endsAt")} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "Kaydediliyor…" : "Kaydet"}</button>
    </form>
  );
}
