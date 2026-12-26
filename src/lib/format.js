const money = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const time = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const toDate = (value) => value?.toDate?.() ?? (value ? new Date(value) : null);

export const formatMoney = (value) => `${money.format(Number(value) || 0)}\u00a0TL`;
export const formatDate = (value) => (toDate(value) ? date.format(toDate(value)) : "");
export const formatTime = (value) => (toDate(value) ? time.format(toDate(value)) : "");

/** "İPHONE" ile "iphone", "Şarj" ile "sarj" eşleşir. */
export const searchKey = (value = "") =>
  value
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export const orderCode = (id) => id.split("_").pop().slice(0, 8).toLocaleUpperCase("en");
