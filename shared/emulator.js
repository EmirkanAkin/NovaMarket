const OFF = ["", "0", "false", "off", "no", "hayır"];
const ON = ["1", "true", "on", "yes", "evet"];

/** Deneme sunucusu açık mı? Anlaşılmayan değer hata verir; yazım yanlışı deneme kayıtlarını gerçek mağazaya göndermesin. */
export function emulatorsOn(value) {
  const text = String(value ?? "").trim().toLowerCase();
  if (OFF.includes(text)) return false;
  if (ON.includes(text)) return true;
  throw new Error(`VITE_USE_EMULATORS anlaşılamadı: "${value}". 1 yaz ya da gerçek proje için boş bırak.`);
}
