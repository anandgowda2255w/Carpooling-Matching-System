import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // undefined while loading, null when signed out
  const [user, setUser] = useState();

  useEffect(() => {
    api.me().then(data => setUser(data.user), () => setUser(null));
  }, []);

  const login = async details => setUser((await api.login(details)).user);
  const register = async details => setUser((await api.register(details)).user);
  const logout = async () => {
    await api.logout();
    setUser(null);
  };

  return <AuthContext value={{ user, login, register, logout }}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
