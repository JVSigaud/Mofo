import test from 'node:test';
import assert from 'node:assert/strict';
import { demoReducer, parsePrice, isPublished } from '../src/demo/model.ts';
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


test('publicação não altera disponibilidade e peças ocultas bloqueiam novas tentativas',()=>{
  for(const availability of ['disponivel','reservada','vendida']) {
    let state=initial(); state.products[0].availability=availability;
    state=demoReducer(state,{type:'publish',id:'p1',published:false});
    assert.equal(isPublished(state.products[0]),false);
    assert.equal(start(state).attempts.length,0);
    state=demoReducer(state,{type:'publish',id:'p1',published:true});
    assert.equal(state.products[0].availability,availability);
  }
  const draft=demoReducer(initial(),{type:'save',product:{...piece,id:'draft'}});
  assert.equal(isPublished(draft.products[1]),false);
});
test('arquivamento e edição preservam identificadores, valor e histórico da venda',()=>{
  const paid=finish(start(initial()),'pago');
  const snapshot=structuredClone(paid.attempts[0]);
  assert.ok(snapshot.orderId && snapshot.reservationId);
  assert.equal(snapshot.createdAt,1000); assert.equal(snapshot.endedAt,2000);
  const edited=demoReducer(paid,{type:'save',product:{...piece,priceCents:9900,name:'Nome novo'}});
  assert.equal(edited.products[0].availability,'vendida');
  assert.deepEqual(edited.attempts[0],snapshot);
  const archived=demoReducer(edited,{type:'remove',id:'p1'});
  assert.equal(archived.products[0].archived,true);
  assert.equal(isPublished(archived.products[0]),false);
  assert.deepEqual(archived.attempts[0],snapshot);
  assert.equal(isPublished(demoReducer(archived,{type:'publish',id:'p1',published:true}).products[0]),false);
});
test('despublicar durante uma reserva mantém a operação e confirmar preserva a despublicação',()=>{
  const hidden=demoReducer(start(initial()),{type:'publish',id:'p1',published:false});
  assert.equal(hidden.products[0].availability,'reservada');
  const paid=finish(hidden,'pago');
  assert.equal(paid.products[0].availability,'vendida');
  assert.equal(isPublished(paid.products[0]),false);
});
test('cancelamento de pedido/reserva registra origem e nunca desfaz venda confirmada',()=>{
  for(const cancelledBy of ['pedido','reserva','tentativa']) {
    const cancelled=demoReducer(start(initial()),{type:'finish',id:'a1',status:'cancelado',cancelledBy,now:2000});
    assert.equal(cancelled.attempts[0].cancelledBy,cancelledBy);
    assert.equal(cancelled.products[0].availability,'disponivel');
  }
  const paid=finish(start(initial()),'pago');
  assert.deepEqual(demoReducer(paid,{type:'finish',id:'a1',status:'cancelado',cancelledBy:'pedido',now:3000}),paid);
});
test('prazo configurado permanece após operações e restauração remove histórico e configuração',()=>{
  const configured=demoReducer(initial(),{type:'reservation-duration',minutes:5});
  assert.equal(finish(start(configured),'falha').reservationMinutes,5);
  const reset=demoReducer(configured,{type:'reset',products:[piece]});
  assert.equal(reset.reservationMinutes ?? 10,10);
  assert.deepEqual(reset.attempts,[]);
});
