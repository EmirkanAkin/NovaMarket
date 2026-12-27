// Türkiye yıl boyu UTC+3; mağazanın günü gece yarısı Türkiye saatiyle değişir.
const TURKEY_OFFSET = 3 * 3_600_000;
export const DAY = 86_400_000;

/** Verilen anın Türkiye'deki günü: "2026-01-05". */
export const turkeyDay = (at = Date.now()) => new Date(at + TURKEY_OFFSET).toISOString().slice(0, 10);

/** Günün başladığı an (milisaniye). */
export const dayStart = (day) => Date.parse(`${day}T00:00:00Z`) - TURKEY_OFFSET;
