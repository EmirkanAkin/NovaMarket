import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendEmailVerification, sendPasswordResetEmail, signInWithCustomToken, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isDemoId, isDemoOver } from "../../shared/demo";
import { auth } from "../firebase/app";
import { request } from "../lib/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const signedOut = { user: null, name: "", verified: false, isDemo: false, isAdmin: false, adminKnown: true, account: null };

async function confirmPassword(password) {
  const { currentUser } = auth;
  await reauthenticateWithCredential(currentUser, EmailAuthProvider.credential(currentUser.email, password));
}

const actions = {
  async signup(name, email, password) {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
    await user.getIdToken(true);
    // Gönderilemezse sipariş sayfasından yeniden istenir; kayıt yarıda kalmaz.
    await sendEmailVerification(user).catch((error) => console.error("Doğrulama e-postası gönderilemedi", error));
  },
  sendVerification: () => sendEmailVerification(auth.currentUser),
  login: (email, password) => signInWithEmailAndPassword(auth, email, password),
  /** Üyelik istemeyen, gece silinen hesap. Sipariş verebilir; yorum ve mesaj yazamaz. */
  async startDemo() {
    const { token } = await request("demo", { method: "POST", body: {} });
    await signInWithCustomToken(auth, token);
  },
  logout: () => signOut(auth),
  resetPassword: (email) => sendPasswordResetEmail(auth, email),
  async changePassword(current, next) {
    await confirmPassword(current);
    await updatePassword(auth.currentUser, next);
  },
  confirmPassword,
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ ...signedOut, loading: true });

  useEffect(() => {
    let stopAccount = () => {};
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopAccount();
      if (!user) {
        setSession({ ...signedOut, loading: false });
        return;
      }
      const isDemo = isDemoId(user.uid);
      if (isDemo && isDemoOver(user.uid)) {
        signOut(auth);
        return;
      }
      let active = true;
      let stop = () => {};
      stopAccount = () => {
        active = false;
        stop();
      };
      setSession({ user, isDemo, name: isDemo ? "Deneme hesabı" : user.displayName ?? "", verified: isDemo || user.emailVerified, isAdmin: false, adminKnown: isDemo, account: null, loading: false });
      const update = (changes) => active && setSession((previous) => ({ ...previous, ...changes }));
      import("../firebase/account")
        .then(async ({ readIsAdmin, watchAccount }) => {
          if (!active) return;
          stop = watchAccount(user.uid, (account) => update({ account }), (error) => console.error("Hesap okunamadı", error));
          if (!isDemo) update({ isAdmin: await readIsAdmin(user.uid), adminKnown: true });
        })
        .catch((error) => {
          console.error("Hesap okunamadı", error);
          update({ adminKnown: true });
        });
    });
    return () => {
      stopAuth();
      stopAccount();
    };
  }, []);

  /** Bağlantıya başka sekmede dokunulmuş olabilir: hesabı yeniden okur, sunucunun göreceği belirteci yeniler. */
  const checkVerified = useCallback(async () => {
    const { currentUser } = auth;
    if (!currentUser) return false;
    await currentUser.reload();
    if (!currentUser.emailVerified) return false;
    await currentUser.getIdToken(true);
    setSession((previous) => ({ ...previous, verified: true }));
    return true;
  }, []);

  const value = useMemo(
    () => ({
      ...session,
      balance: session.account?.walletBalance ?? 0,
      ...actions,
      checkVerified,
      async signup(name, email, password) {
        await actions.signup(name, email, password);
        setSession((previous) => ({ ...previous, name }));
      },
      async rename(name) {
        await updateProfile(auth.currentUser, { displayName: name });
        await auth.currentUser.getIdToken(true);
        setSession((previous) => ({ ...previous, name }));
      },
    }),
    [session, checkVerified],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
