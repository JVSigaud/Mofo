import { useState } from 'react';
import { formatPrice } from '../data/products';
import { useAdminSession } from '../auth/Session';
import { useDemo } from './Store';
import { isWaiting, type Attempt, type PaymentStatus } from './model';

export const reservationState = (a: Attempt) => ({ 'aguardando pagamento': 'Ativa', pago: 'Concluída', expirado: 'Expirada', cancelado: 'Cancelada', falha: 'Liberada após falha' })[a.status];
export const orderState = (a: Attempt) => ({ 'aguardando pagamento': 'Aguardando pagamento', pago: 'Confirmado', expirado: 'Encerrado por expiração', cancelado: 'Cancelado', falha: 'Encerrado por falha' })[a.status];
const date = (value: number) => new Date(value).toLocaleString('pt-BR');

export function PaymentControls({ attempt, scope }: { attempt: Attempt; scope: 'reserva' | 'pedido' | 'tentativa' }) {
  const { session } = useAdminSession();
  const { dispatch } = useDemo();
  if (!session) return null;
  const waiting = isWaiting(attempt);
  function finish(status: Exclude<PaymentStatus, 'aguardando pagamento'>, cancelledBy = scope) {
    dispatch({ type: 'finish', id: attempt.id, status, now: Date.now(), cancelledBy });
  }
  return <details className="simulation-controls operation-controls"><summary>Controles desta operação</summary>
    <p className="demo-help">Somente simulação. Cancelar uma reserva ou pedido pendente encerra a tentativa vinculada e libera sua reserva. Não há devolução de dinheiro. Vendas confirmadas não podem ser canceladas por estes controles.</p>
    <div className="demo-actions">
      <button className="button" disabled={!waiting} onClick={() => finish('pago')}>Simular pagamento recebido</button>
      <button className="button demo-secondary" disabled={!waiting} onClick={() => finish('expirado')}>Simular expiração</button>
      <button className="button demo-secondary" disabled={!waiting} onClick={() => finish('falha')}>Simular falha</button>
      {scope !== 'tentativa' && <button className="button demo-secondary" disabled={!waiting} onClick={() => finish('cancelado')}>Cancelar {scope}</button>}
      <button className="button demo-secondary" disabled={!waiting} onClick={() => finish('cancelado', 'tentativa')}>Cancelar tentativa</button>
    </div>
  </details>;
}

export function Operations({ area }: { area: 'reservas' | 'pedidos' | 'cancelamentos' }) {
  const { state, dispatch } = useDemo();
  const [filter, setFilter] = useState('');
  const list = [...state.attempts].reverse().filter(a => (area !== 'cancelamentos' || a.status === 'cancelado') && (!filter || a.status === filter));
  const manual = state.products.filter(p => !p.archived && p.availability === 'reservada' && !state.attempts.some(a => a.productId === p.id && isWaiting(a)));
  return <div className="operations">
    <h2 className="demo-list-title">{area === 'reservas' ? 'Reservas' : area === 'pedidos' ? 'Pedidos e compras' : 'Cancelamentos'}</h2>
    <p className="demo-help">Cada tentativa possui um pedido e uma reserva vinculados. Os nomes, imagens e valores abaixo são os registrados no início da operação.</p>
    {area !== 'cancelamentos' && <label className="operation-filter">Filtrar por estado<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">Todos os estados</option>{(['aguardando pagamento','pago','expirado','cancelado','falha'] as const).map(status => <option key={status} value={status}>{status}</option>)}</select></label>}
    <p role="status" className="demo-feedback">{list.length} {list.length === 1 ? 'operação encontrada' : 'operações encontradas'}.</p>
    {list.map(attempt => <article key={attempt.id} className="demo-panel operation-card">
      <div className="operation-header"><img src={attempt.product.images[0].src} alt="" width="64" height="85" /><div><h3>{attempt.product.name}</h3><p>{attempt.productId} · {formatPrice(attempt.product.priceCents)}</p></div></div>
      <dl className="operation-facts">
        <div><dt>Pedido {attempt.orderId}</dt><dd>{orderState(attempt)}</dd></div>
        <div><dt>Reserva {attempt.reservationId}</dt><dd>{reservationState(attempt)}</dd></div>
        <div><dt>Tentativa {attempt.id}</dt><dd>{attempt.status}</dd></div>
        <div><dt>Criada em</dt><dd>{date(attempt.createdAt)}</dd></div>
        <div><dt>Prazo da reserva</dt><dd>{date(attempt.expiresAt)}</dd></div>
        {attempt.endedAt && <div><dt>Encerrada em</dt><dd>{date(attempt.endedAt)}</dd></div>}
        {attempt.cancelledBy && <div><dt>Cancelamento solicitado em</dt><dd>{attempt.cancelledBy}</dd></div>}
      </dl>
      {state.products.find(p => p.id === attempt.productId)?.archived && <p className="demo-help">Peça arquivada. Histórico preservado.</p>}
      <PaymentControls attempt={attempt} scope={area === 'reservas' ? 'reserva' : area === 'pedidos' ? 'pedido' : 'tentativa'} />
    </article>)}
    {!list.length && <p className="demo-notice">Nenhuma operação neste filtro. Para experimentar, inicie uma tentativa de compra de uma peça disponível na vitrine.</p>}
    {area === 'reservas' && !filter && manual.length > 0 && <section className="manual-reservations"><h3>Peças marcadas como reservadas</h3><p className="demo-help">Estados de exemplo definidos no catálogo, sem pedido ou tentativa de pagamento vinculados.</p>{manual.map(p => <div className="admin-row" key={p.id}><div className="admin-row-copy"><strong>{p.name}</strong><p>{p.id}</p></div><button className="button demo-secondary" onClick={() => dispatch({ type: 'save', product: { ...p, availability: 'disponivel' } })}>Liberar reserva de exemplo: {p.name}</button></div>)}</section>}
  </div>;
}
