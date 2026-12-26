/** Kullanıcıya gösterilebilir hata. Diğer her hata dışarıya "beklenmeyen hata" olarak çıkar. */
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** Sahte adreslerle açılan hesaplar stok tüketemesin, puan şişiremesin. */
export function requireVerified(user) {
  if (!user.verified) throw new ApiError(403, "unverified", "Önce e-postanı doğrula. Bağlantı e-posta adresine gönderildi.");
}
