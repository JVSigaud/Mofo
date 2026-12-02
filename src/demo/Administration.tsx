import { useEffect, useRef, useState, type FormEvent } from 'react';
import { products as initialProducts, categories, sizes, availabilityLabels, formatPrice, type Product } from '../data/products';
import { useDemo } from './Store';
import { hasReservation, parsePrice } from './model';
import { MAX_IMAGES, readLocalImage } from './images';

export function Administration() {
  const { state, dispatch } = useDemo();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [notice, setNotice] = useState('');
  const [confirmation, setConfirmation] = useState<{ id?: string; name: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!editing) { title.current?.focus({ preventScroll: true }); title.current?.scrollIntoView({ block: 'start' }); }
  }, [editing]);
  function confirm(id?: string, name = '') {
    setConfirmation({ id, name });
    dialog.current?.showModal();
  }
  return <section className="shell section demo-workspace">
    <div className="demo-heading"><p className="eyebrow">O ateliê da vitrine</p><h1 ref={title} tabIndex={-1}>Administração de demonstração</h1>
      <p>Experimente cadastrar e organizar peças fictícias.</p></div>
    <div className="demo-notice"><strong>Dados apenas na memória desta aba.</strong><p>Ao recarregar ou fechar a página, as alterações e imagens serão perdidas. Nada é enviado a um servidor. O login desta área é simulado e não oferece proteção real. Use somente dados fictícios.</p></div>
    <p role="status" className="demo-feedback">{notice}</p>
    {editing ? <ProductEditor key={editing === 'new' ? 'new' : editing.id} product={editing === 'new' ? null : editing}
      onCancel={() => setEditing(null)} onSave={product => {
        dispatch({ type: 'save', product }); setEditing(null); setNotice('Peça salva nesta aba. A vitrine já foi atualizada.');
      }} /> : <>
      <div className="demo-toolbar"><button className="button" onClick={() => { setNotice(''); setEditing('new'); }}>Cadastrar peça fictícia</button>
        <a className="text-link" href="#/catalogo">Ver vitrine</a>
        <button className="button demo-secondary" onClick={() => confirm()}>Restaurar dados de demonstração</button></div>
      <h2 className="demo-list-title">Peças da demonstração <span>({state.products.length})</span></h2>
      <div className="admin-list">
        {state.products.map(product => {
          const locked = hasReservation(state, product.id);
          return <article key={product.id} className="admin-row">
            <img src={product.images[0].src} alt="" width="72" height="96" />
            <div className="admin-row-copy"><h3>{product.name}</h3><p>{product.id} · {product.size} · {formatPrice(product.priceCents)}</p><span className={`availability ${product.availability}`}>{availabilityLabels[product.availability]}</span>
              {locked && <p className="demo-help">Finalize ou cancele a tentativa para editar ou remover. <a href={`#/checkout/${product.id}`}>Abrir tentativa</a></p>}</div>
            <div className="demo-actions"><button className="button demo-secondary" disabled={locked} aria-label={`Editar ${product.name}`} onClick={() => { setNotice(''); setEditing(product); }}>Editar</button>
              <button className="button demo-secondary" disabled={locked} aria-label={`Remover ${product.name}`} onClick={() => confirm(product.id, product.name)}>Remover</button>
              <a className="text-link" href={`#/peca/${product.id}`}>Ver peça</a></div>
          </article>;
        })}
        {!state.products.length && <p className="demo-notice">A vitrine está vazia. Cadastre uma peça ou restaure os dados de demonstração.</p>}
      </div>
    </>}
    <dialog ref={dialog} className="purchase-dialog" aria-labelledby="admin-confirm-title"><div className="dialog-content">
      <h2 id="admin-confirm-title">{confirmation?.id ? 'Remover esta peça?' : 'Restaurar a demonstração?'}</h2>
      <p>{confirmation?.id ? `${confirmation.name} será removida da vitrine nesta aba.` : 'As alterações, imagens selecionadas e tentativas simuladas serão apagadas desta aba. Os dez exemplos iniciais voltarão.'}</p>
      <div className="demo-actions"><button className="button demo-secondary" autoFocus onClick={() => dialog.current?.close()}>Manter dados</button>
        <button className="button" onClick={() => {
          if (confirmation?.id) dispatch({ type: 'remove', id: confirmation.id });
          else dispatch({ type: 'reset', products: initialProducts });
          setNotice(confirmation?.id ? 'Peça removida da demonstração.' : 'Dados de demonstração restaurados.');
          dialog.current?.close();
        }}>Confirmar {confirmation?.id ? 'remoção' : 'restauração'}</button></div>
    </div></dialog>
  </section>;
}

function ProductEditor({ product, onCancel, onSave }: { product: Product | null; onCancel: () => void; onSave: (p: Product) => void }) {
  const [images, setImages] = useState<Product['images']>(product?.images || []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: 'start' }); }, []);
  function fail(message: string) { setError(message); requestAnimationFrame(() => errorRef.current?.focus()); }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity() || busy) return;
    const fields = new FormData(form);
    const text = (key: string) => String(fields.get(key) || '').trim();
    const priceCents = parsePrice(text('price'));
    if (priceCents === null) return fail('Informe um preço de R$ 0,01 a R$ 999.999,99, sem separador de milhar.');
    if (!images.length) return fail('Adicione ao menos uma imagem para apresentar a peça.');
    if (images.some(img => !img.alt.trim())) return fail('Descreva cada imagem para quem usa leitor de tela.');
    if (['name', 'description', 'condition', 'conditionDetails'].some(k => !text(k))) return fail('Preencha os campos de texto, sem deixar apenas espaços.');
    const lines = text('measurements').split('\n').filter(line => line.trim());
    if (!lines.length || lines.length > 10 || lines.some(line => !/^[^:]+:\s*\S.*$/.test(line))) return fail('Informe até dez medidas, uma por linha, no formato Busto: 92 cm.');
    const measurements: [string, string][] = lines.map(line => [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1).trim()]);
    if (measurements.some(([label]) => !label) || new Set(measurements.map(([label]) => label.toLowerCase())).size !== measurements.length) return fail('Use nomes preenchidos e diferentes para cada medida.');
    onSave({ id: product?.id || `MOFO-DEMO-${crypto.randomUUID().slice(0, 8)}`, name: text('name'), description: text('description'),
      category: text('category'), size: text('size'), priceCents, condition: text('condition'), conditionDetails: text('conditionDetails'),
      availability: text('availability') as Product['availability'], measurements, images, stock: 1, fictional: true });
  }
  function move(index: number, direction: number) {
    setImages(current => { const next = [...current]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; return next; });
  }
  return <form className="demo-panel product-editor" onSubmit={submit}>
    <h2 ref={heading} tabIndex={-1}>{product ? 'Editar peça fictícia' : 'Nova peça fictícia'}</h2><p>Campos obrigatórios. Cada peça representa uma unidade de exemplo.</p>
    <p role="alert" tabIndex={-1} ref={errorRef} className="demo-error">{error}</p>
    <div className="demo-form-grid">
      <label>Nome da peça<input name="name" defaultValue={product?.name} required maxLength={100} /></label>
      <label>Preço em reais<input name="price" defaultValue={product ? (product.priceCents / 100).toFixed(2).replace('.', ',') : ''} placeholder="48,00" inputMode="decimal" required maxLength={9} /></label>
      <label>Categoria<select name="category" defaultValue={product?.category || categories[0]}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Tamanho<select name="size" defaultValue={product?.size || 'M'}>{sizes.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Condição de uso<input name="condition" defaultValue={product?.condition} placeholder="Muito bom" required maxLength={80} /></label>
      <label>Disponibilidade<select name="availability" defaultValue={product?.availability || 'disponivel'}>{Object.entries(availabilityLabels).map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></label>
      <label className="demo-wide">Descrição<textarea name="description" defaultValue={product?.description} required maxLength={1500} rows={3} /></label>
      <label>Detalhes da condição<textarea name="conditionDetails" defaultValue={product?.conditionDetails} required maxLength={1000} rows={4} /></label>
      <label>Medidas<textarea name="measurements" defaultValue={product?.measurements.map(m => m.join(': ')).join('\n')} placeholder={'Busto: 92 cm\nComprimento: 112 cm'} required maxLength={800} rows={4} /><span className="demo-help">Uma medida por linha: nome: valor.</span></label>
    </div>
    <fieldset className="demo-images"><legend>Imagens da peça</legend>
      <p id="image-help">De 1 a 4 imagens JPEG, PNG ou WebP, até 5 MB e 24 megapixels cada. Apenas prévia local: não há upload para servidor. A primeira imagem será a capa.</p>
      <label className="demo-file-label">Selecionar imagens locais<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || images.length >= MAX_IMAGES} aria-describedby="image-help" onChange={async e => {
        const files = Array.from(e.target.files || []); e.target.value = '';
        if (!files.length) return;
        if (images.length + files.length > MAX_IMAGES) return fail('São permitidas no máximo quatro imagens por peça.');
        setBusy(true); setError('');
        try {
          const loaded = await Promise.all(files.map(async (file, i) => ({ src: await readLocalImage(file), alt: product ? `Imagem local de ${product.name}` : 'Imagem local da peça fictícia', label: `Imagem local ${images.length + i + 1}` })));
          setImages(current => [...current, ...loaded]);
        } catch (err) { fail(err instanceof Error ? err.message : 'Não foi possível ler as imagens.'); }
        finally { setBusy(false); }
      }} /></label>
      <p role="status" className="demo-help">{busy ? 'Preparando prévia local…' : `${images.length} de ${MAX_IMAGES} imagens selecionadas.`}</p>
      <div className="image-editor-grid">{images.map((img, i) => <div className="image-editor" key={i}>
        <img src={img.src} alt={img.alt} width="150" height="180" /><strong>{i === 0 ? 'Capa da peça' : `Imagem ${i + 1}`}</strong>
        <label>Descrição da imagem {i + 1}<input value={img.alt} required maxLength={180} onChange={e => setImages(current => current.map((image, index) => index === i ? { ...image, alt: e.target.value } : image))} /></label>
        <div className="demo-actions"><button className="demo-small-button" type="button" disabled={i === 0 || busy} onClick={() => move(i, -1)} aria-label={`Mover imagem ${i + 1} para antes`}>Antes</button>
          <button className="demo-small-button" type="button" disabled={i === images.length - 1 || busy} onClick={() => move(i, 1)} aria-label={`Mover imagem ${i + 1} para depois`}>Depois</button>
          <button className="demo-small-button" type="button" disabled={busy} onClick={() => setImages(current => current.filter((_, index) => index !== i))} aria-label={`Remover imagem ${i + 1}`}>Remover</button></div>
      </div>)}</div>
    </fieldset>
    <div className="demo-actions"><button className="button" type="submit" disabled={busy}>Salvar peça fictícia</button><button className="button demo-secondary" type="button" disabled={busy} onClick={onCancel}>Descartar edição</button></div>
  </form>;
}
