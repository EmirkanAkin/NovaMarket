import { FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../../../shared/validation";
import EmptyState from "../../components/ui/EmptyState";
import DemoStrip from "../../components/product/DemoStrip";
import HeroBanner from "../../components/product/HeroBanner";
import ProductCard, { ProductCardSkeleton } from "../../components/product/ProductCard";
import { useCatalog } from "../../contexts/CatalogContext";
import { useTitle } from "../../lib/useTitle";
import { filterProducts, pageList, PAGE_SIZE, readFilters } from "../../lib/filters";

const GRID = "grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4";

export default function Home() {
  useTitle();
  const { products, status, priceOf, reload } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [showPrice, setShowPrice] = useState(() => params.has("min") || params.has("max"));
  const filters = readFilters(params);
  // Arama kutusu kendi değerini tutar; adres çubuğu gecikmeli gelse de imleç yerinde kalır.
  const [search, setSearch] = useState(filters.search);
  const [seenSearch, setSeenSearch] = useState(filters.search);
  if (filters.search !== seenSearch) {
    setSeenSearch(filters.search);
    if (filters.search !== search.trim()) setSearch(filters.search);
  }

  const query = useDeferredValue(params.toString());
  const found = useMemo(() => filterProducts(products, readFilters(new URLSearchParams(query)), priceOf), [products, query, priceOf]);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const visible = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const update = (changes, options) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("sayfa");
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true, preventScrollReset: true, ...options },
    );
  };
  const scrollToProducts = () => document.getElementById("urunler")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const goTo = (target) => {
    update({ sayfa: target > 1 ? String(target) : "" }, { replace: false });
    scrollToProducts();
  };
  const clear = () => {
    setSearch("");
    setParams({}, { replace: true });
  };

  const chip = (active) =>
    `btn shrink-0 whitespace-nowrap ${active ? "bg-gray-900 text-white dark:bg-indigo-600" : "btn-quiet"}`;

  return (
    <div className="space-y-10">
      <HeroBanner
        onBrowse={(category) => {
          update({ kategori: category });
          scrollToProducts();
        }}
      />

      <DemoStrip />

      <section id="urunler" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="title">{filters.category || "Tüm ürünler"}</h2>
          {status === "ready" && <p className="muted text-sm" aria-live="polite">{found.length} ürün</p>}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <label className="relative w-full sm:w-auto sm:grow">
              <span className="sr-only">Ürün ara</span>
              <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={search}
                placeholder="Ürün ara"
                onChange={(event) => {
                  setSearch(event.target.value);
                  update({ ara: event.target.value.trim() });
                }}
                className="field pl-12"
              />
            </label>
            <select aria-label="Sıralama" value={filters.sort} onChange={(event) => update({ sirala: event.target.value })} className="field w-auto grow sm:grow-0">
              <option value="">Ada göre</option>
              <option value="ucuz">En düşük fiyat</option>
              <option value="pahali">En yüksek fiyat</option>
              <option value="puan">En yüksek puan</option>
            </select>
            <button type="button" onClick={() => setShowPrice(!showPrice)} aria-expanded={showPrice} aria-label="Fiyat aralığı" className="icon-btn h-auto">
              <FunnelIcon className="size-5" />
            </button>
          </div>

          {showPrice && (
            <div className="card flex flex-wrap items-center gap-3 p-4">
              <span className="text-sm font-bold">Fiyat aralığı</span>
              {[["min", "En az"], ["max", "En çok"]].map(([key, label]) => (
                <input
                  key={key}
                  type="number"
                  min="0"
                  inputMode="numeric"
                  aria-label={`${label} (TL)`}
                  placeholder={`${label} TL`}
                  value={params.get(key) ?? ""}
                  onChange={(event) => update({ [key]: event.target.value })}
                  className="field w-32"
                />
              ))}
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={filters.inStock} onChange={(event) => update({ stok: event.target.checked ? "1" : "" })} className="size-5 accent-indigo-600" />
                Yalnız stoktakiler
              </label>
            </div>
          )}

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
            <button type="button" className={chip(!filters.category)} aria-pressed={!filters.category} onClick={() => update({ kategori: "" })}>
              Tümü
            </button>
            {CATEGORIES.map((category) => (
              <button key={category} type="button" className={chip(filters.category === category)} aria-pressed={filters.category === category} onClick={() => update({ kategori: category })}>
                {category}
              </button>
            ))}
          </div>
        </div>

        {status === "loading" && (
          <div className={GRID}>{Array.from({ length: 8 }, (_, index) => <ProductCardSkeleton key={index} />)}</div>
        )}
        {status === "error" && (
          <EmptyState title="Ürünler yüklenemedi" text="Bağlantını kontrol edip yeniden dene.">
            <button type="button" onClick={reload} className="btn btn-primary">Yeniden dene</button>
          </EmptyState>
        )}
        {status === "ready" && found.length === 0 && (
          <EmptyState icon={MagnifyingGlassIcon} title="Bu filtrelerle ürün yok" text="Aramayı kısaltmayı ya da filtreleri kaldırmayı dene.">
            <button type="button" onClick={clear} className="btn btn-primary">Filtreleri temizle</button>
          </EmptyState>
        )}
        {status === "ready" && found.length > 0 && (
          <div className={GRID}>
            {visible.map((product, index) => <ProductCard key={product.id} product={product} eager={index < 4} />)}
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Sayfalar" className="flex flex-wrap justify-center gap-2 pt-4">
            <button type="button" className="icon-btn disabled:opacity-40" disabled={page === 1} onClick={() => goTo(page - 1)} aria-label="Önceki sayfa">←</button>
            {pageList(page, pages).map((item, index) =>
              item === null ? (
                <span key={`bosluk-${index}`} className="muted self-center px-1">…</span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => goTo(item)}
                  aria-current={item === page ? "page" : undefined}
                  className={`icon-btn text-sm font-bold ${item === page ? "border-indigo-600 bg-indigo-600 text-white hover:text-white dark:border-indigo-600 dark:bg-indigo-600 dark:text-white" : ""}`}
                >
                  {item}
                </button>
              ),
            )}
            <button type="button" className="icon-btn disabled:opacity-40" disabled={page === pages} onClick={() => goTo(page + 1)} aria-label="Sonraki sayfa">→</button>
          </nav>
        )}
      </section>
    </div>
  );
}
