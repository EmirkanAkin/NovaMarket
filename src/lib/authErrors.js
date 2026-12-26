const MESSAGES = {
  "auth/invalid-credential": "E-posta ya da şifre hatalı.",
  "auth/wrong-password": "E-posta ya da şifre hatalı.",
  "auth/user-not-found": "E-posta ya da şifre hatalı.",
  "auth/email-already-in-use": "Bu e-posta ile bir hesap zaten var.",
  "auth/invalid-email": "E-posta adresi geçerli değil.",
  "auth/weak-password": "Şifre en az 8 karakter olmalı.",
  "auth/password-does-not-meet-requirements": "Şifre en az 8 karakter olmalı.",
  "auth/too-many-requests": "Çok fazla deneme yapıldı. Biraz bekleyip yeniden dene.",
  "auth/network-request-failed": "Sunucuya ulaşılamadı. Bağlantını kontrol et.",
};

export const authMessage = (error) => MESSAGES[error?.code] ?? "İşlem tamamlanamadı. Biraz sonra yeniden dene.";
