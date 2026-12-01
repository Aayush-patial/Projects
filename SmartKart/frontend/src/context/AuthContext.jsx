import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);
const TOKEN_KEY = 'shopzone_token';
const USER_KEY = 'shopzone_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => storage.get(USER_KEY));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    authApi.me(token).then(({ user: currentUser }) => { setUser(currentUser); storage.set(USER_KEY, currentUser); }).catch(logout).finally(() => setLoading(false));
  }, [token]);

  async function login(data) { const result = await authApi.login(data); persist(result); return result; }
  async function signup(data) { const result = await authApi.signup(data); persist(result); return result; }
  async function updateProfile(data) { const result = await authApi.updateProfile(token, data); setUser(result.user); storage.set(USER_KEY, result.user); if (result.token) { localStorage.setItem(TOKEN_KEY, result.token); setToken(result.token); } return result; }
  function persist(result) { localStorage.setItem(TOKEN_KEY, result.token); storage.set(USER_KEY, result.user); setToken(result.token); setUser(result.user); }
  function logout() { localStorage.removeItem(TOKEN_KEY); storage.remove(USER_KEY); setToken(''); setUser(null); }

  return <AuthContext.Provider value={{ user, token, loading, login, signup, updateProfile, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
