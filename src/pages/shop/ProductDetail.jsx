import { ArrowLeftIcon, HeartIcon as HeartOutline, ShoppingBagIcon } from "@heroicons/react/24/outline";
import { CheckBadgeIcon, HeartIcon as HeartSolid, StarIcon } from "@heroicons/react/24/solid";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useParams } from "react-router-dom";
import { BONUS_RATE, FREE_SHIPPING_FROM } from "../../../shared/pricing";
import { REVIEW_MAX } from "../../../shared/validation";
import photoCredits from "../../../data/photoCredits.json";
import EmptyState from "../../components/ui/EmptyState";
import FormField from "../../components/ui/FormField";
import Price from "../../components/product/Price";
import ProductImage from "../../components/product/ProductImage";
import Spinner from "../../components/ui/Spinner";
import Stars from "../../components/product/Stars";
import VerifyEmail from "../../components/auth/VerifyEmail";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useCatalog } from "../../contexts/CatalogContext";
import { useWishlist } from "../../contexts/WishlistContext";
import { db } from "../../firebase/firestore";
import { useTitle } from "../../lib/useTitle";
import { request } from "../../lib/api";
import { formatDate, formatMoney } from "../../lib/format";

const REVIEW_LIMIT = 20;

function PhotoCredit({ author, license, page, note }) {
  return (
    <p className="muted px-4 py-2 text-xs">
      Fotoğraf:{" "}
      <a href={page} target="_blank" rel="noreferrer" className="underline">{author}</a>, {license}{note && `, ${note}`}
    </p>
  );
}

function ReviewForm({ productId, own, onSaved }) {
  const [rating, setRating] = useState(own?.rating ?? 0);
  const [comment, setComment] = useState(own?.comment ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!rating) {
      setError("Önce bir puan seç.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await request("reviews", { method: "POST", body: { productId, rating, comment } });
      toast.success(own ? "Yorumun güncellendi." : "Yorumun yayınlandı.");
      await onSaved();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h3 className="font-bold">{own ? "Yorumunu düzenle" : "Ürünü değerlendir"}</h3>
      <fieldset className="flex gap-1">
        <legend className="sr-only">Puanın</legend>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer rounded-lg p-1 has-focus-visible:outline-2 has-focus-visible:outline-indigo-500">
            <input type="radio" name="rating" value={star} checked={rating === star} onChange={() => setRating(star)} className="sr-only" />
            <span className="sr-only">{star} yıldız</span>
            <StarIcon className={`size-8 ${star <= rating ? "text-amber-400" : "text-gray-200 dark:text-gray-700"}`} />
          </label>
        ))}
      </fieldset>
      <FormField
        as="textarea" label="Yorumun" rows={4} required minLength={3} maxLength={REVIEW_MAX}
        value={comment} onChange={(event) => setComment(event.target.value)} error={error}
      />
      <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "Gönderiliyor…" : own ? "Güncelle" : "Yorumu gönder"}</button>
    </form>
  );
}

function Reviews({ product }) {
  const { user, verified, isAdmin, isDemo } = useAuth();
  const uid = user?.uid;
  const { pathname } = useLocation();
  const [state, setState] = useState({ status: "loading", uid, items: [], own: null });
  const latest = useRef(0);

  const load = useCallback(async () => {
    const turn = ++latest.current;
    const show = (next) => turn === latest.current && setState({ uid, ...next });
    const toReview = (item) => ({ id: item.id, ...item.data() });
    try {
      // Kendi yorumu ilk sayfaya sığmayacak kadar eski olabilir; ayrıca okunur ve en üstte durur.
      const [snapshot, mine] = await Promise.all([
        getDocs(query(collection(db, "reviews"), where("productId", "==", product.id), orderBy("createdAt", "desc"), limit(REVIEW_LIMIT))),
        uid ? getDoc(doc(db, "reviews", `${product.id}_${uid}`)) : null,
      ]);
      const own = mine?.exists() ? toReview(mine) : null;
      const others = snapshot.docs.map(toReview).filter((review) => review.id !== own?.id);
      show({ status: "ready", items: own ? [own, ...others] : others, own });
    } catch (error) {
      console.error(error);
      show({ status: "error", items: [], own: null });
    }
  }, [product.id, uid]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (review) => {
    if (!window.confirm("Yorum silinsin mi?")) return;
    try {
      await request("reviews", { method: "DELETE", body: { reviewId: review.id } });
      await load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const { own } = state;
  return (
    <section className="mt-16 grid gap-8 lg:grid-cols-[2fr_3fr]">
      <div className="space-y-4">
        <h2 className="title text-2xl md:text-3xl">Yorumlar</h2>
        {isDemo ? (
          <p className="muted text-sm">
            Deneme hesabıyla yorum yazılamaz. Bunun için <Link to="/register" className="font-bold text-indigo-600 underline dark:text-indigo-400">kendi hesabını aç</Link>.
          </p>
        ) : user && !verified ? (
          <VerifyEmail>Yorum yazmak için gerekir.</VerifyEmail>
        ) : user ? (
          state.status !== "loading" && state.uid === uid && <ReviewForm key={own?.id ?? "yeni"} productId={product.id} own={own} onSaved={load} />
        ) : (
          <p className="muted text-sm">
            Yorum yazmak için <Link to={`/login?next=${encodeURIComponent(pathname)}`} className="font-bold text-indigo-600 underline dark:text-indigo-400">giriş yap</Link>.
          </p>
        )}
      </div>
      <div>
        {state.status === "error" && <p className="muted text-sm">Yorumlar yüklenemedi.</p>}
        {state.status === "ready" && state.items.length === 0 && <p className="muted text-sm">Bu ürüne henüz yorum yazılmamış.</p>}
        <ul className="space-y-4">
          {state.items.map((review) => (
            <li key={review.id} className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 font-bold">
                    {review.userName}
                    {review.verified && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-green-700 dark:text-green-400">
                        <CheckBadgeIcon className="size-4" /> Satın aldı
                      </span>
                    )}
                  </p>
                  <p className="muted text-xs">{formatDate(review.createdAt)}</p>
                </div>
                <Stars value={review.rating} />
              </div>
              <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-wrap text-gray-700 dark:text-gray-300">{review.comment}</p>
              {(isAdmin || review.userId === uid) && (
                <button type="button" onClick={() => remove(review)} className="mt-3 text-sm font-semibold text-red-600 hover:underline dark:text-red-400">Sil</button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { byId, status, priceOf, reload } = useCatalog();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const product = byId.get(id);
  useTitle(product?.name);

  if (status === "loading") return <Spinner />;
  if (!product) {
    return status === "error" ? (
      <EmptyState title="Ürün yüklenemedi" text="Bağlantını kontrol edip yeniden dene.">
        <button type="button" onClick={reload} className="btn btn-primary">Yeniden dene</button>
      </EmptyState>
    ) : (
      <EmptyState title="Ürün bulunamadı" text="Satıştan kaldırılmış ya da bağlantı hatalı olabilir.">
        <Link to="/" className="btn btn-primary">Mağazaya dön</Link>
      </EmptyState>
    );
  }

  const favorite = has(product.id);
  const soldOut = product.stock <= 0;
  return (
    <>
      <Link to={`/?kategori=${encodeURIComponent(product.category)}#urunler`} className="muted mb-6 inline-flex items-center gap-2 py-2 text-sm font-bold hover:text-indigo-600 dark:hover:text-indigo-400">
        <ArrowLeftIcon className="size-4" /> {product.category}
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="card overflow-hidden">
          <ProductImage src={product.image} alt={product.name} width={800} eager className="aspect-[4/3] w-full" />
          {photoCredits[product.image] && <PhotoCredit {...photoCredits[product.image]} />}
        </div>
        <div>
          <p className="eyebrow">{product.category}</p>
          <h1 className="title mt-1">{product.name}</h1>
          {product.ratingCount > 0 && (
            <p className="muted mt-3 flex items-center gap-2 text-sm">
              <Stars value={product.ratingSum / product.ratingCount} />
              {(product.ratingSum / product.ratingCount).toFixed(1)} · {product.ratingCount} yorum
            </p>
          )}
          <p className="mt-5 leading-relaxed text-gray-600 dark:text-gray-300">{product.description}</p>
          <div className="card mt-8 p-6">
            <Price product={product} large />
            <p className="muted mt-2 text-sm">
              {formatMoney(priceOf(product) * BONUS_RATE)} bonus kazandırır · {formatMoney(FREE_SHIPPING_FROM)} üzeri kargo ücretsiz
            </p>
            <p className={`mt-4 text-sm font-bold ${soldOut ? "text-red-600 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}>
              {soldOut ? "Tükendi" : product.stock <= 5 ? `Son ${product.stock} ürün` : "Stokta"}
            </p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => add(product)} disabled={soldOut} className="btn btn-primary grow">
                <ShoppingBagIcon className="size-5" /> Sepete ekle
              </button>
              <button type="button" onClick={() => toggle(product.id)} aria-pressed={favorite} aria-label={favorite ? "Favorilerden çıkar" : "Favorilere ekle"} className="icon-btn">
                {favorite ? <HeartSolid className="size-5 text-red-500" /> : <HeartOutline className="size-5" />}
              </button>
            </div>
          </div>
          <p className="muted mt-3 text-xs">Görsel temsilîdir.</p>
        </div>
      </div>
      <Reviews key={product.id} product={product} />
    </>
  );
}
