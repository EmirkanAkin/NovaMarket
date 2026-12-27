import { PencilSquareIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, runTransaction } from "firebase/firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { CATEGORIES } from "../../../shared/validation";
import FormError from "../../components/ui/FormError";
import FormField from "../../components/ui/FormField";
import ProductImage from "../../components/product/ProductImage";
import Spinner from "../../components/ui/Spinner";
import { db } from "../../firebase/firestore";
import { formatMoney, searchKey } from "../../lib/format";
import { productChanges } from "../../lib/productForm";

/** Kaydı sunucudaki son hâlin üstüne işler: form açıkken satılan ürünün stoğu geri gelmez. */
const updateProduct = (opened, form) =>
  runTransaction(db, async (tx) => {
    const ref = doc(db, "products", opened.id);
    const current = await tx.get(ref);
    if (!current.exists()) throw new Error("Ürün bu sırada silinmiş.");
    const changes = productChanges(opened, form, current.data());
    if (Object.keys(changes).length) tx.update(ref, changes);
  });

const EMPTY = { name: "", category: CATEGORIES[0], price: "", stock: "", image: "", description: "" };

function ProductForm({ product, onDone }) {
  const [form, setForm] = useState(product ? { ...EMPTY, ...product } : EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const input = (key) => ({ value: form[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }) });

  const submit = async (event) => {
    event.preventDefault();
    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim(),
      description: form.description.trim(),
    };
    setError("");
    setSaving(true);
    try {
      if (product) await updateProduct(product, data);
      else await addDoc(collection(db, "products"), data);
      toast.success(product ? "Ürün güncellendi." : "Ürün eklendi.");
      setSaving(false);
      onDone();
      if (!product) setForm(EMPTY);
    } catch (failure) {
      console.error(failure);
      setError("Kaydedilemedi. Alanları kontrol et; görsel adresi https:// ya da /products/ ile başlamalı.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="text-lg font-bold">{product ? "Ürünü düzenle" : "Yeni ürün"}</h2>
      <FormError>{error}</FormError>
      <FormField label="Ad" required minLength={2} maxLength={120} {...input("name")} />
      <FormField as="select" label="Kategori" {...input("category")}>
        {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Fiyat (TL)" type="number" required min="0.01" step="0.01" max="10000000" {...input("price")} />
        <FormField label="Stok" type="number" required min="0" step="1" max="100000" {...input("stock")} />
      </div>
      <FormField label="Görsel adresi" required pattern="https://.+|/products/[a-z0-9\-]+\.webp|/placeholder\.svg" placeholder="https://" {...input("image")} />
      <FormField as="textarea" label="Açıklama" rows={4} maxLength={2000} {...input("description")} />
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn btn-primary grow">{saving ? "Kaydediliyor…" : "Kaydet"}</button>
        {product && <button type="button" onClick={onDone} className="btn btn-quiet">Vazgeç</button>}
      </div>
    </form>
  );
}

export default function ProductsPanel() {
  const [products, setProducts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const formTop = useRef(null);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "products"), orderBy("name")),
        (snapshot) => setProducts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
        () => setFailed(true),
      ),
    [],
  );

  const visible = useMemo(() => {
    const key = searchKey(search.trim());
    return (products ?? []).filter((product) => searchKey(`${product.name} ${product.category}`).includes(key));
  }, [products, search]);

  if (failed) return <FormError>Ürünler yüklenemedi. Sayfayı yenile.</FormError>;
  if (!products) return <Spinner />;

  const open = (product) => {
    setEditing(product);
    formTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const remove = async (product) => {
    if (!window.confirm(`"${product.name}" silinsin mi?`)) return;
    try {
      await deleteDoc(doc(db, "products", product.id));
      if (editing?.id === product.id) setEditing(null);
      toast.success("Ürün silindi.");
    } catch {
      toast.error("Ürün silinemedi.");
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
      <div ref={formTop} className="scroll-mt-28 lg:sticky lg:top-28">
        <ProductForm key={editing?.id ?? "yeni"} product={editing} onDone={() => setEditing(null)} />
      </div>
      <div>
        <div className="mb-4 flex items-center gap-3">
          <input type="search" aria-label="Ürün ara" placeholder={`${products.length} üründe ara`} value={search} onChange={(event) => setSearch(event.target.value)} className="field" />
          {editing && (
            <button type="button" onClick={() => open(null)} className="btn btn-quiet shrink-0"><PlusIcon className="size-5" /> Yeni</button>
          )}
        </div>
        <ul className="card divide-y divide-gray-200 dark:divide-gray-800">
          {visible.map((product) => (
            <li key={product.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
              <ProductImage src={product.image} alt="" width={56} className="size-14 shrink-0 rounded-xl" />
              <div className="min-w-0 grow">
                <p className="truncate font-bold">{product.name}</p>
                <p className="muted text-sm">
                  {formatMoney(product.price)} · <span className={product.stock > 0 ? "" : "font-bold text-red-600 dark:text-red-400"}>{product.stock} adet</span>
                </p>
              </div>
              <button type="button" onClick={() => open(product)} aria-label={`${product.name} düzenle`} className="icon-btn"><PencilSquareIcon className="size-5" /></button>
              <button type="button" onClick={() => remove(product)} aria-label={`${product.name} sil`} className="icon-btn hover:text-red-600"><TrashIcon className="size-5" /></button>
            </li>
          ))}
          {visible.length === 0 && <li className="muted p-6 text-center text-sm">Ürün yok.</li>}
        </ul>
        <p className="muted mt-3 text-xs">Değişiklikler vitrinde en geç birkaç dakika içinde görünür.</p>
      </div>
    </div>
  );
}
