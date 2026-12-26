import { auth } from "../firebase/app";

export class RequestError extends Error {
  constructor({ code = "network", message, details } = {}) {
    super(message ?? "Sunucuya ulaşılamadı. Bağlantını kontrol et.");
    this.code = code;
    this.details = details;
  }
}

/** /api isteği. Oturum açıksa kimlik belirteci eklenir; hata her zaman RequestError olur. */
export async function request(path, { method = "GET", body, retried = false } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (method !== "GET" && auth.currentUser) headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;

  let response;
  let data;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    data = await response.json();
  } catch {
    throw new RequestError();
  }
  if (response.status === 403 && data?.error?.code === "unverified" && !retried) {
    // E-posta doğrulanmış ama eldeki kimlik belirteci eski olabilir.
    await auth.currentUser.reload().catch(() => {});
    if (auth.currentUser.emailVerified) {
      await auth.currentUser.getIdToken(true);
      return request(path, { method, body, retried: true });
    }
  }
  if (!response.ok) throw new RequestError(data?.error);
  return data;
}
