// Gizli pencerede ya da dolu depolamada localStorage hata verebilir; uygulama yine açılmalı.
export function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function store(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Kaydedilemezse oturum boyunca bellekte kalır.
  }
}
