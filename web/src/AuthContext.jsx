import { createContext, useContext, useEffect, useState } from 'react';
import { watchUser, logIn, signUp, logOut } from './firebase.js';

const AuthCtx = createContext({ user: null, ready: false });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => watchUser((u) => { setUser(u); setReady(true); }), []);

  const value = {
    user,
    ready,
    logIn: async (email, password) => setUser(await logIn(email, password)),
    signUp: async (email, password, name) => setUser(await signUp(email, password, name)),
    logOut: async () => { await logOut(); setUser(null); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
