import { useEffect, useState } from 'react';
import { availabilityLabels, formatPrice } from '../data/products';
import { useDemo } from './Store';
import { isWaiting, isPublished, type PaymentStatus } from './model';

const messages: Record<PaymentStatus, string> = {
  'aguardando pagamento': 'A peça está reservada somente nesta demonstração. Acompanhe aqui o estado desta tentativa.',
  pago: 'Pagamento simulado recebido. A peça foi marcada como vendida apenas nesta aba. Nenhum dinheiro foi movimentado.',
  expirado: 'A reserva simulada expirou e foi liberada. Você pode iniciar outra tentativa se a peça ainda estiver disponível.',
  cancelado: 'A tentativa foi cancelada e sua reserva simulada foi liberada.',
  falha: 'Simulamos uma falha no pagamento. Nenhuma cobrança aconteceu; a reserva foi liberada para tentar novamente.',
};

export function Checkout({ productId }: { productId: string }) {
  const { state, dispatch } = useDemo();
  const minutes = state.reservationMinutes ?? 10;
  const [now, setNow] = useState(Date.now);
  const [copyMessage, setCopyMessage] = useState('');
  const attempt = state.attempts.filter(a => a.productId === productId).at(-1);
  const current = state.products.find(p => p.id === productId);
  const product = attempt?.product || (current && isPublished(current) ? current : undefined);
  const canStart = !!current && isPublished(current) && current.availability === 'disponivel';
  const waiting = !!attempt && isWaiting(attempt);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => setCopyMessage(''), [attempt?.id, attempt?.status]);
  if (!product) return <section className="shell section demo-workspace"><h1>Peça não encontrada</h1><p>Esta demonstração pode ter sido restaurada ou a peça removida.</p><a className="text-link" href="#/catalogo">Voltar ao catálogo</a></section>;
  const seconds = Math.max(0, Math.ceil(((attempt?.expiresAt || now) - now) / 1000));
  const time = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  function start() { dispatch({ type: 'start', productId, id: `SIM-${crypto.randomUUID()}`, minutes, now: Date.now() }); }
  return <section className="shell section demo-workspace checkout">
    <nav className="breadcrumbs" aria-label="Caminho da página"><a href="#/catalogo">Catálogo</a><span aria-hidden="true">/</span><span>Checkout demonstrativo</span></nav>
    <div className="demo-heading"><p className="eyebrow">Seu garimpo, em uma prévia</p><h1>Checkout demonstrativo</h1></div>
    <p className="purchase-notice"><strong>Pagamento simulado — nenhuma cobrança será realizada.</strong></p>
    <div className="checkout-layout">
      <article className="demo-panel checkout-summary"><img src={product.images[0].src} alt={product.images[0].alt} width="300" height="400" />
        <div><p className="eyebrow">Uma única peça fictícia</p><h2>{product.name}</h2><p>{product.description}</p><p>Tamanho {product.size}</p>
          <p><strong>Disponibilidade atual:</strong> {current ? availabilityLabels[current.availability] : 'Removida da vitrine'}</p>
          <p className="checkout-price">{formatPrice(product.priceCents)}</p><p className="demo-help">Valor fictício {attempt ? 'registrado nesta tentativa' : 'da peça'}. Entrega e retirada não são definidas nesta demonstração.</p></div>
      </article>
      <div className="checkout-flow">
        <div className="demo-panel">
          <div role="status" aria-live="polite"><h2>{attempt?.status || 'Revise seu achado'}</h2><p>{attempt ? messages[attempt.status] : 'Confira o resumo antes de iniciar uma tentativa de compra simulada.'}</p></div>
          {attempt && <p className="attempt-id">Tentativa: {attempt.id}</p>}
          {waiting && <>
            <p className="demo-countdown">Reserva local: <strong>{time}</strong></p>
            <div className="qr-demo" role="img" aria-label="Ilustração de QR fictício, sem dados de pagamento, não escaneável"><span>SEM VALOR</span><strong>QR fictício</strong><span>Não escaneável</span></div>
            <p className="demo-help">Ilustração apenas. O texto abaixo é um marcador inválido para pagamento.</p>
            <code className="demo-code">PIX-DEMONSTRACAO-SEM-VALOR</code>
            <button className="button demo-secondary" onClick={async () => {
              try { await navigator.clipboard.writeText('PIX-DEMONSTRACAO-SEM-VALOR'); setCopyMessage('Marcador fictício copiado. Ele não realiza pagamentos.'); }
              catch { setCopyMessage('A cópia automática não está disponível. Você pode selecionar o marcador acima.'); }
            }}>Copiar código de demonstração</button>
            <p role="status" className="demo-help">{copyMessage}</p>
          </>}
          {!waiting && canStart && <button className="button" onClick={start}>{attempt ? 'Iniciar nova tentativa simulada' : 'Iniciar tentativa simulada'}</button>}
          {!waiting && !canStart && <p className="demo-notice">{current?.availability === 'vendida' ? 'Peça vendida: novas tentativas estão bloqueadas.' : 'Peça indisponível: novas tentativas estão bloqueadas.'}</p>}
          <div className="demo-actions">{current && isPublished(current) && <a className="text-link" href={`#/peca/${productId}`}>Voltar à peça</a>}<a className="text-link" href="#/catalogo">Continuar garimpando</a></div>
        </div>

      </div>
    </div>
    <p className="demo-notice">A reserva existe somente nesta aba e não protege estoque entre pessoas ou dispositivos. Navegar por este site mantém a tentativa; recarregar ou fechar a página apaga todos os dados da demonstração.</p>
  </section>;
}
