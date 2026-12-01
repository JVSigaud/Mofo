import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import { products } from '../data/products';
import { demoReducer, type Action, type DemoState } from './model';

const Context = createContext<{ state: DemoState; dispatch: Dispatch<Action> } | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, { products: structuredClone(products), attempts: [] });
  useEffect(() => {
    const tick = () => dispatch({ type: 'tick', now: Date.now() });
    const timer = window.setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick); };
  }, []);
  return <Context.Provider value={{ state, dispatch }}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error('DemoProvider ausente');
  return value;
}
