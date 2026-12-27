/** Kullanıcıya gösterilebilir hata. Diğer her hata dışarıya "beklenmeyen hata" olarak çıkar. */
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** Deneme hesabı yalnız alışverişi gösterir; başkalarının göreceği bir şey yazamaz. */
export function refuseDemo(user) {
  if (user.demo) throw new ApiError(403, "demo_account", "Deneme hesabıyla yapılamaz. Bunun için kendi hesabını aç.");
}

/** Sahte adreslerle açılan hesaplar stok tüketemesin, puan şişiremesin. */
export function requireVerified(user) {
  if (!user.verified) throw new ApiError(403, "unverified", "Önce e-postanı doğrula. Bağlantı e-posta adresine gönderildi.");
}
