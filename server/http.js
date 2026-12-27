import { isDemoId, isDemoOver } from "../shared/demo.js";
import { ApiError } from "./errors.js";
import { firebase } from "./firebase.js";

const MAX_BODY = 32 * 1024;

export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (!headers["Cache-Control"]) res.setHeader("Cache-Control", "no-store");
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(JSON.stringify(body));
}

/** Vercel bu başlığı kendisi yazar; ziyaretçinin gönderdiği değer buraya ulaşmaz. */
export const visitorIp = (req) => req.headers["x-real-ip"] ?? req.socket?.remoteAddress ?? "";

async function readBody(req) {
  if (req.body !== undefined) {
    // Vercel gövdeyi kendisi çözer.
    return typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new ApiError(413, "too_large", "İstek çok büyük.");
    chunks.push(chunk);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
}

async function authenticate(req) {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
  if (!token) throw new ApiError(401, "signed_out", "Bu işlem için giriş yapmalısın.");
  const { auth, db } = firebase();
  let claims;
  try {
    claims = await auth.verifyIdToken(token);
  } catch {
    throw new ApiError(401, "bad_token", "Oturumun sona ermiş. Yeniden giriş yap.");
  }
  const demo = isDemoId(claims.uid);
  if (demo && isDemoOver(claims.uid)) throw new ApiError(401, "demo_over", "Deneme hesabının süresi doldu. Yeniden dene.");
  return {
    uid: claims.uid,
    demo,
    email: claims.email ?? "",
    verified: claims.email_verified === true,
    authTime: claims.auth_time ?? 0,
    name: typeof claims.name === "string" ? claims.name.slice(0, 60) : "",
    isAdmin: async () => (await db.doc(`admins/${claims.uid}`).get()).exists,
  };
}

/** Metoda göre işleyici seçer, kimliği doğrular ve hataları tek biçimde döndürür. */
export function endpoint(handlers) {
  return async (req, res) => {
    try {
      const handler = handlers[req.method];
      if (!handler) {
        res.setHeader("Allow", Object.keys(handlers).join(", "));
        throw new ApiError(405, "method", "Bu istek türü desteklenmiyor.");
      }
      const user = handler.public ? null : await authenticate(req);
      let body = {};
      if (req.method !== "GET") {
        try {
          body = await readBody(req);
        } catch (error) {
          if (error instanceof ApiError) throw error;
          throw new ApiError(400, "bad_json", "İstek okunamadı.");
        }
        if (typeof body !== "object" || body === null || Array.isArray(body)) {
          throw new ApiError(400, "bad_json", "İstek okunamadı.");
        }
      }
      const { status = 200, data, headers } = await handler.run({ db: firebase().db, user, body, req });
      send(res, status, data, headers);
    } catch (error) {
      if (error instanceof ApiError) {
        send(res, error.status, { error: { code: error.code, message: error.message, details: error.details } });
        return;
      }
      console.error(error);
      send(res, 500, { error: { code: "internal", message: "Beklenmeyen bir hata oluştu. Biraz sonra yeniden dene." } });
    }
  };
}
