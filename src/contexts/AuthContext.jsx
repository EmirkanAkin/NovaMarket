import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "../firebase/app";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const signedOut = { user: null, name: "", verified: false, isAdmin: false, adminKnown: true, account: null };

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
      let active = true;
      let stop = () => {};
      stopAccount = () => {
        active = false;
        stop();
      };
      setSession({ user, name: user.displayName ?? "", verified: user.emailVerified, isAdmin: false, adminKnown: false, account: null, loading: false });
      const update = (changes) => active && setSession((previous) => ({ ...previous, ...changes }));
      import("../firebase/account")
        .then(async ({ readIsAdmin, watchAccount }) => {
          if (!active) return;
          stop = watchAccount(user.uid, (account) => update({ account }), (error) => console.error("Hesap okunamadı", error));
          update({ isAdmin: await readIsAdmin(user.uid), adminKnown: true });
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
