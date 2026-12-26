/** Kullanıcıya gösterilebilir hata. Diğer her hata dışarıya "beklenmeyen hata" olarak çıkar. */
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
