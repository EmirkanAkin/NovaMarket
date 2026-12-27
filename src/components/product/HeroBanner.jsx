import { useEffect, useState } from "react";
import { useCatalog } from "../../contexts/CatalogContext";
import { imageUrl } from "../../lib/images";

const PHOTO = "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&auto=format&fit=crop";

function Countdown({ endsAt }) {
  const [left, setLeft] = useState(() => endsAt - Date.now());
  useEffect(() => {
    const timer = setInterval(() => setLeft(endsAt - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const seconds = Math.max(0, Math.floor(left / 1000));
  const parts = [
    ["gün", Math.floor(seconds / 86_400)],
    ["saat", Math.floor(seconds / 3600) % 24],
    ["dakika", Math.floor(seconds / 60) % 60],
    ["saniye", seconds % 60],
  ];
  return (
    <div role="timer" aria-label="Kampanyanın bitmesine kalan süre" className="mt-6 flex gap-3">
      {parts.map(([label, value]) => (
        <div key={label} className="w-14 text-center md:w-16">
          <span className="block rounded-2xl border border-white/20 bg-white/10 py-2.5 text-xl font-black text-white tabular-nums md:text-2xl">
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-xs text-gray-200">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function HeroBanner({ onBrowse }) {
  const { campaign } = useCatalog();
  return (
    <section className="relative flex min-h-80 items-center overflow-hidden rounded-3xl bg-gray-900 md:min-h-[26rem]">
      <img
        src={imageUrl(PHOTO, 1280)}
        srcSet={[640, 960, 1280, 1920].map((width) => `${imageUrl(PHOTO, width)} ${width}w`).join(", ")}
        sizes="(min-width: 1280px) 1232px, 100vw"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
      <div className="relative px-6 py-10 md:px-14">
        {campaign ? (
          <>
            <p className="w-fit rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
              {campaign.category ?? "Bütün ürünler"} · %{campaign.percent} indirim
            </p>
            <h1 className="mt-4 max-w-xl text-3xl leading-tight font-black tracking-tight text-white italic md:text-5xl">{campaign.title}</h1>
            {campaign.description && <p className="mt-3 max-w-md text-gray-200">{campaign.description}</p>}
            <Countdown endsAt={campaign.endsAt} />
          </>
        ) : (
          <>
            <h1 className="max-w-xl text-3xl leading-tight font-black tracking-tight text-white italic md:text-5xl">
              Yeni kurulumun <span className="text-indigo-300">buradan</span> başlıyor
            </h1>
            <p className="mt-3 max-w-md text-gray-200">Bilgisayar, telefon, monitör ve oyuncu ekipmanı tek mağazada.</p>
          </>
        )}
        <button type="button" onClick={() => onBrowse(campaign?.category ?? "")} className="btn mt-7 bg-white text-gray-900 hover:bg-indigo-100">
          {campaign ? "Kampanyayı gör" : "Ürünlere bak"}
        </button>
      </div>
    </section>
  );
}
