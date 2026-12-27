import { useEffect } from "react";
import { stepsLeft } from "../../shared/demo";
import { request } from "./api";

const RETRY = 10_000;

/** Ekrandaki deneme siparişinin sıradaki adımının vakti gelince sunucuya haber verir; durumu yine sunucu yazar. */
export function useDemoClock(orders) {
  const next = Math.min(...orders.flatMap(({ status, createdAt }) => stepsLeft(status).slice(0, 1).map((step) => createdAt.toMillis() + step.after)));
  useEffect(() => {
    if (!Number.isFinite(next)) return undefined;
    let timer;
    const ask = async () => {
      // Yanıt gelmezse ya da sıradaki adım değişmezse biraz sonra yeniden sorulur.
      timer = setTimeout(ask, RETRY);
      await request("demo", { method: "PATCH", body: {} }).catch(() => {});
    };
    timer = setTimeout(ask, Math.max(next - Date.now(), 0) + 300);
    return () => clearTimeout(timer);
  }, [next]);
}
