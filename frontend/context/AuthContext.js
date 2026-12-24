'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import api, { setToken } from '../services/api';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const logout = () => { localStorage.removeItem('session'); setToken(null); setUser(null); };
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('session'));
      if (s) { setToken(s.token); setUser(s.user); }
    } catch { localStorage.removeItem('session'); }
    const id = api.interceptors.response.use(undefined, (e) => {
      if (e.response?.status === 401 && e.config.headers.Authorization) logout();
      return Promise.reject(e);
    });
    return () => api.interceptors.response.eject(id);
  }, []);
  const authenticate = async (mode, body) => {
    const { data } = await api.post(`/auth/${mode}`, body);
    localStorage.setItem('session', JSON.stringify(data));
    setToken(data.token); setUser(data.user);
  };
  return <Ctx.Provider value={{ user, authenticate, logout }}>{children}</Ctx.Provider>;
}
