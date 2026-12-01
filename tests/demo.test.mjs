import test from 'node:test';
import assert from 'node:assert/strict';
import { demoReducer, parsePrice } from '../src/demo/model.ts';
import { readLocalImage } from '../src/demo/images.ts';

const piece = { id:'p1', name:'Peça fictícia', availability:'disponivel', priceCents:4800, images:[{src:'example.png',alt:'Exemplo'}] };
const initial = () => ({products:structuredClone([piece]),attempts:[]});
const start = (state, id = 'a1', now = 1000) => demoReducer(state,{type:'start',productId:'p1',id,now,minutes:10});
const finish = (state,status,id='a1',now=2000) => demoReducer(state,{type:'finish',id,status,now});

test('reserva unitária e cliques repetidos criam uma só tentativa, com preço congelado',()=>{
  const base = initial(); const state = start(base);
  assert.equal(state.products[0].availability,'reservada');
  assert.equal(start(state,'a2').attempts.length,1);
  assert.equal(state.attempts[0].product.priceCents,4800);
  base.products[0].priceCents=6000;
  assert.equal(state.attempts[0].product.priceCents,4800);
});
test('pagamento vende somente a peça reservada; ação repetida não muda resultado',()=>{
  const state = finish(start(initial()),'pago');
  assert.equal(state.products[0].availability,'vendida');
  assert.equal(state.attempts[0].status,'pago');
  assert.deepEqual(finish(state,'cancelado'),state);
  assert.equal(start(state,'a2').attempts.length,1);
});
for (const status of ['expirado','cancelado','falha']) test(`${status} libera somente sua reserva; tentativa antiga não libera a nova`,()=>{
  const ended = finish(start(initial()),status);
  assert.equal(ended.products[0].availability,'disponivel');
  const next = start(ended,'a2',3000);
  assert.equal(next.attempts.length,2);
  assert.equal(finish(next,'cancelado').products[0].availability,'reservada');
  assert.equal(finish(next,'pago').attempts[1].status,'aguardando pagamento');
});
test('prazo vencido expira automaticamente e impede confirmação tardia',()=>{
  const state=start(initial());
  assert.equal(demoReducer(state,{type:'tick',now:600999}).attempts[0].status,'aguardando pagamento');
  const expired=demoReducer(state,{type:'tick',now:601000});
  assert.equal(expired.attempts[0].status,'expirado');
  assert.equal(expired.products[0].availability,'disponivel');
  assert.equal(finish(state,'pago','a1',601001).attempts[0].status,'expirado');
});
test('peças reservadas ou vendidas bloqueiam compra e reservas ativas bloqueiam edição/remoção',()=>{
  for(const availability of ['vendida','reservada']) {
    const state=initial(); state.products[0].availability=availability;
    assert.equal(start(state).attempts.length,0);
  }
  const state=start(initial());
  assert.deepEqual(demoReducer(state,{type:'remove',id:'p1'}),state);
  assert.deepEqual(demoReducer(state,{type:'save',product:{...piece,priceCents:100}}),state);
});
test('cadastro, edição, remoção e restauração mantêm o estoque local consistente',()=>{
  const added=demoReducer(initial(),{type:'save',product:{...piece,id:'p2'}});
  assert.equal(added.products.length,2);
  const edited=demoReducer(added,{type:'save',product:{...piece,id:'p2',priceCents:1000}});
  assert.equal(edited.products[1].priceCents,1000);
  const removed=demoReducer(edited,{type:'remove',id:'p2'});
  assert.equal(removed.products.length,1);
  const reset=demoReducer(start(removed),{type:'reset',products:[piece]});
  assert.equal(reset.attempts.length,0);
  assert.equal(reset.products[0].availability,'disponivel');
});
test('preço aceita centavos brasileiros e rejeita formatos ambíguos e valores inválidos',()=>{
  assert.equal(parsePrice('48,25'),4825); assert.equal(parsePrice('48.25'),4825);
  for(const value of ['','0','-1','1e3','12,345','1.000,00','abc','1000000']) assert.equal(parsePrice(value),null,value);
});
test('imagens inválidas, disfarçadas, vazias ou acima do limite são rejeitadas antes da prévia',async()=>{
  for(const file of [new File(['<svg/>'],'x.svg',{type:'image/svg+xml'}),new File(['<html/>'],'x.png',{type:'image/png'}),new File([],'empty.png',{type:'image/png'}),new File([new Uint8Array(5242881)],'big.jpg',{type:'image/jpeg'})]) await assert.rejects(readLocalImage(file));
});
