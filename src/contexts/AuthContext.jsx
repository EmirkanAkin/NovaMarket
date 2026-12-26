import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "../firebase/app";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const signedOut = { user: null, name: "", isAdmin: false, adminKnown: true, account: null };

async function confirmPassword(password) {
  const { currentUser } = auth;
  await reauthenticateWithCredential(currentUser, EmailAuthProvider.credential(currentUser.email, password));
}

const actions = {
  async signup(name, email, password) {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
    await user.getIdToken(true);
  },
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
      setSession({ user, name: user.displayName ?? "", isAdmin: false, adminKnown: false, account: null, loading: false });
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

  const value = useMemo(
    () => ({
      ...session,
      balance: session.account?.walletBalance ?? 0,
      ...actions,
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
    [session],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
