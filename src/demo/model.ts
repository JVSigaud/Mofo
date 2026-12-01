import type { Product } from '../data/products';

export type PaymentStatus = 'aguardando pagamento' | 'pago' | 'expirado' | 'cancelado' | 'falha';
export type Attempt = { id: string; productId: string; product: Product; status: PaymentStatus; expiresAt: number };
export type DemoState = { products: Product[]; attempts: Attempt[] };
export type Action =
  | { type: 'start'; productId: string; id: string; now: number; minutes: number }
  | { type: 'finish'; id: string; status: Exclude<PaymentStatus, 'aguardando pagamento'>; now: number }
  | { type: 'tick'; now: number }
  | { type: 'save'; product: Product }
  | { type: 'remove'; id: string }
  | { type: 'reset'; products: Product[] };

export const isWaiting = (a: Attempt) => a.status === 'aguardando pagamento';
export const hasReservation = (state: DemoState, id: string) => state.attempts.some(a => a.productId === id && isWaiting(a));

function finish(state: DemoState, id: string, status: Attempt['status']): DemoState {
  const attempt = state.attempts.find(a => a.id === id);
  if (!attempt || !isWaiting(attempt)) return state;
  return {
    attempts: state.attempts.map(a => a.id === id ? { ...a, status } : a),
    products: state.products.map(p => p.id === attempt.productId && p.availability === 'reservada'
      ? { ...p, availability: status === 'pago' ? 'vendida' : 'disponivel' } : p),
  };
}

export function demoReducer(state: DemoState, action: Action): DemoState {
  if (action.type === 'reset') return { products: structuredClone(action.products), attempts: [] };
  if (action.type === 'tick') return state.attempts.reduce((s, a) => isWaiting(a) && a.expiresAt <= action.now ? finish(s, a.id, 'expirado') : s, state);
  if (action.type === 'finish') {
    const attempt = state.attempts.find(a => a.id === action.id);
    return finish(state, action.id, attempt && attempt.expiresAt <= action.now ? 'expirado' : action.status);
  }
  if (action.type === 'start') {
    const current = demoReducer(state, { type: 'tick', now: action.now });
    const product = current.products.find(p => p.id === action.productId);
    if (!product || product.availability !== 'disponivel' || hasReservation(current, product.id) || current.attempts.some(a => a.id === action.id)) return current;
    const minutes = Number.isFinite(action.minutes) ? Math.max(1, Math.min(30, action.minutes)) : 10;
    return {
      products: current.products.map(p => p.id === product.id ? { ...p, availability: 'reservada' } : p),
      attempts: [...current.attempts, { id: action.id, productId: product.id, product: structuredClone(product), status: 'aguardando pagamento', expiresAt: action.now + minutes * 60000 }],
    };
  }
  if (action.type === 'remove') return hasReservation(state, action.id) ? state : { ...state, products: state.products.filter(p => p.id !== action.id) };
  if (hasReservation(state, action.product.id)) return state;
  const exists = state.products.some(p => p.id === action.product.id);
  return { ...state, products: exists ? state.products.map(p => p.id === action.product.id ? action.product : p) : [...state.products, action.product] };
}

export function parsePrice(value: string): number | null {
  if (!/^\d{1,6}([,.]\d{1,2})?$/.test(value.trim())) return null;
  const cents = Math.round(Number(value.replace(',', '.')) * 100);
  return cents > 0 && cents <= 99999999 ? cents : null;
}
