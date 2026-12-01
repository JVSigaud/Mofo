import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'vite';
// Load through Vite so the test respects the user's /Mofo/ asset base.
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const { products } = await server.ssrLoadModule('/src/data/products.ts');
const { filterProducts, readFilters, catalogHref, emptyFilters, purchaseMessage } = await server.ssrLoadModule('/src/catalog.ts');
await server.close();

test('a vitrine contém peças unitárias fictícias, identificadores únicos e imagens locais existentes',()=>{
  assert.ok(products.length>=8 && products.length<=12);
  assert.equal(new Set(products.map(p=>p.id)).size,products.length);
  for(const p of products){
    assert.equal(p.stock,1); assert.equal(p.fictional,true);
    assert.ok(Number.isInteger(p.priceCents)&&p.priceCents>0);
    assert.ok(p.description&&p.condition&&p.measurements.length&&p.images.length>=2);
    for(const img of p.images) assert.ok(existsSync(new URL(`../public/${img.src.slice(img.src.indexOf('images/'))}`,import.meta.url)),img.src);
  }
  assert.deepEqual(new Set(products.map(p=>p.availability)),new Set(['disponivel','reservada','vendida']));
});
test('filtros combinados selecionam a peça certa sem alterar os dados',()=>{
  const snapshot=JSON.stringify(products);
  assert.deepEqual(filterProducts(products,{category:'Vestidos',size:'M',availability:'disponivel'}).map(p=>p.id),['MOFO-001']);
  assert.equal(filterProducts(products,{category:'Calças',size:'P',availability:'vendida'}).length,0);
  assert.equal(filterProducts(products,emptyFilters).length,products.length);
  assert.equal(JSON.stringify(products),snapshot);
});
test('filtros permanecem em links compartilháveis e valores desconhecidos não contaminam a seleção',()=>{
  const filters={category:'Acessórios',size:'Único',availability:'disponivel'};
  assert.deepEqual(readFilters(catalogHref(filters).split('?')[1]),filters);
  assert.deepEqual(readFilters('categoria=<script>&tamanho=GG&estado=toString'),emptyFilters);
});
test('estados de reserva e venda deixam explícito o bloqueio, sem criar pagamento',()=>{
  for(const p of products){
    const message=purchaseMessage(p);
    if(p.availability==='disponivel') assert.match(message,/nenhuma cobrança será realizada/);
    else assert.match(message,/não pode ser comprada/);
  }
});
