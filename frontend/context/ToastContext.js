'use client';
import { createContext, useCallback, useContext, useState } from 'react';
const Ctx = createContext(() => {});
export const useToast = () => useContext(Ctx);
export const errorText = (e) => e.response?.data?.error || 'Request failed. Please try again.';
export function ToastProvider({ children }) {
  const [text, setText] = useState('');
  const toast = useCallback((t) => { setText(t); setTimeout(() => setText(''), 4000); }, []);
  return (
    <Ctx.Provider value={toast}>{children}
      <div role="status" aria-live="polite" className="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-sm">
        {text && <p className="rounded-lg border border-secondary bg-card p-3 shadow-lg">{text}</p>}
      </div>
    </Ctx.Provider>
  );
}
