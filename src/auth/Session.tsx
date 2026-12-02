import { createContext, useContext, useState, type ReactNode } from 'react';
import { createDemoAuthService, type AdminSession, type LoginInput } from './service';

type SessionContext = {
  session: AdminSession | null;
  signIn: (input: LoginInput, signal?: AbortSignal) => Promise<void>;
  signOut: () => void;
};
const Context = createContext<SessionContext | null>(null);
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [service] = useState(createDemoAuthService);
  const [session, setSession] = useState<AdminSession | null>(() => service.getSession());
  async function signIn(input: LoginInput, signal?: AbortSignal) {
    const next = await service.signIn(input, signal);
    setSession(next);
  }
  function signOut() { service.signOut(); setSession(null); }
  return <Context.Provider value={{ session, signIn, signOut }}>{children}</Context.Provider>;
}
export function useAdminSession() {
  const value = useContext(Context);
  if (!value) throw new Error('AdminSessionProvider ausente');
  return value;
}
