import type { Product } from '../data/products';

export type PaymentStatus = 'aguardando pagamento' | 'pago' | 'expirado' | 'cancelado' | 'falha';
export type Attempt = { id: string; productId: string; product: Product; status: PaymentStatus; expiresAt: number;
  orderId: string; reservationId: string; createdAt: number; endedAt?: number; cancelledBy?: 'reserva' | 'pedido' | 'tentativa' };
export const isPublished = (product: Product) => product.published !== false && !product.archived;
export type DemoState = { products: Product[]; attempts: Attempt[]; reservationMinutes?: number };
export type Action =
  | { type: 'start'; productId: string; id: string; now: number; minutes: number }
  | { type: 'finish'; id: string; status: Exclude<PaymentStatus, 'aguardando pagamento'>; now: number; cancelledBy?: Attempt['cancelledBy'] }
  | { type: 'publish'; id: string; published: boolean }
  | { type: 'reservation-duration'; minutes: number }
  | { type: 'tick'; now: number }
  | { type: 'save'; product: Product }
  | { type: 'remove'; id: string }
  | { type: 'reset'; products: Product[] };

export const isWaiting = (a: Attempt) => a.status === 'aguardando pagamento';
export const hasReservation = (state: DemoState, id: string) => state.attempts.some(a => a.productId === id && isWaiting(a));

function finish(state: DemoState, id: string, status: Attempt['status'], now: number, cancelledBy?: Attempt['cancelledBy']): DemoState {
  const attempt = state.attempts.find(a => a.id === id);
  if (!attempt || !isWaiting(attempt)) return state;
  return {
    ...state,
    attempts: state.attempts.map(a => a.id === id ? { ...a, status, endedAt: now, cancelledBy: status === 'cancelado' ? cancelledBy || 'tentativa' : undefined } : a),
    products: state.products.map(p => p.id === attempt.productId && p.availability === 'reservada'
      ? { ...p, availability: status === 'pago' ? 'vendida' : 'disponivel' } : p),
  };
}

export function demoReducer(state: DemoState, action: Action): DemoState {
  if (action.type === 'reset') return { products: structuredClone(action.products), attempts: [] };
  if (action.type === 'reservation-duration') return { ...state, reservationMinutes: [1, 5, 10, 30].includes(action.minutes) ? action.minutes : 10 };
  if (action.type === 'publish') return { ...state, products: state.products.map(p => p.id === action.id && !p.archived ? { ...p, published: action.published } : p) };
  if (action.type === 'tick') return state.attempts.reduce((s, a) => isWaiting(a) && a.expiresAt <= action.now ? finish(s, a.id, 'expirado', a.expiresAt) : s, state);
  if (action.type === 'finish') {
    const attempt = state.attempts.find(a => a.id === action.id);
    return finish(state, action.id, attempt && attempt.expiresAt <= action.now ? 'expirado' : action.status, action.now, action.cancelledBy);
  }
  if (action.type === 'start') {
    const current = demoReducer(state, { type: 'tick', now: action.now });
    const product = current.products.find(p => p.id === action.productId);
    if (!product || !isPublished(product) || product.availability !== 'disponivel' || hasReservation(current, product.id) || current.attempts.some(a => a.id === action.id)) return current;
    const minutes = Number.isFinite(action.minutes) ? Math.max(1, Math.min(30, action.minutes)) : 10;
    return {
      ...current,
      products: current.products.map(p => p.id === product.id ? { ...p, availability: 'reservada' } : p),
      attempts: [...current.attempts, { id: action.id, productId: product.id, product: structuredClone(product), status: 'aguardando pagamento', expiresAt: action.now + minutes * 60000, createdAt: action.now, orderId: `PED-${action.id}`, reservationId: `RES-${action.id}` }],
    };
  }
  if (action.type === 'remove') {
    if (hasReservation(state, action.id)) return state;
    const history = state.attempts.some(a => a.productId === action.id);
    return { ...state, products: history ? state.products.map(p => p.id === action.id ? { ...p, archived: true, published: false } : p) : state.products.filter(p => p.id !== action.id) };
  }
  if (hasReservation(state, action.product.id)) return state;
  const existing = state.products.find(p => p.id === action.product.id);
  if (existing?.archived) return state;
  const saved = { ...existing, ...action.product, published: existing ? existing.published ?? true : false };
  if (state.attempts.some(a => a.productId === saved.id && a.status === 'pago')) saved.availability = 'vendida';
  return { ...state, products: existing ? state.products.map(p => p.id === saved.id ? saved : p) : [...state.products, saved] };
}

export function parsePrice(value: string): number | null {
  if (!/^\d{1,6}([,.]\d{1,2})?$/.test(value.trim())) return null;
  const cents = Math.round(Number(value.replace(',', '.')) * 100);
  return cents > 0 && cents <= 99999999 ? cents : null;
}
