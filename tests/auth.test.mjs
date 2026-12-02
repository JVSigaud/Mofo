import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoAuthService, DEMO_LOGIN } from '../src/auth/service.ts';

test('somente o exemplo público abre sessão; senha não integra a sessão', async () => {
  const auth = createDemoAuthService(0);
  assert.equal(auth.getSession(), null);
  for (const input of [{ identification: '', password: '' }, { identification: DEMO_LOGIN.identification, password: 'exemplo-incorreto' }]) {
    await assert.rejects(auth.signIn(input), /não correspondem/);
    assert.equal(auth.getSession(), null);
  }
  const session = await auth.signIn(DEMO_LOGIN);
  assert.equal(session.simulated, true);
  assert.equal(session.administratorId, 'admin-demo');
  assert.ok(session.startedAt > 0);
  assert.equal('password' in session, false);
  session.displayName = 'alterado externamente';
  assert.equal(auth.getSession().displayName, 'Administração Mofo');
});
test('logout encerra a sessão e uma instância nova começa sem acesso', async () => {
  const auth = createDemoAuthService(0);
  await auth.signIn(DEMO_LOGIN);
  assert.equal(createDemoAuthService(0).getSession(), null);
  auth.signOut();
  assert.equal(auth.getSession(), null);
});
test('sair ou abandonar um login pendente impede sessão tardia', async () => {
  const auth = createDemoAuthService(0);
  const pending = auth.signIn(DEMO_LOGIN);
  auth.signOut();
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(auth.getSession(), null);
  const controller = new AbortController();
  const cancelled = auth.signIn(DEMO_LOGIN, controller.signal);
  controller.abort();
  await assert.rejects(cancelled, { name: 'AbortError' });
  assert.equal(auth.getSession(), null);
});
test('tentativas concorrentes não substituem a sessão da tentativa mais recente', async () => {
  const auth = createDemoAuthService(0);
  const first = auth.signIn(DEMO_LOGIN);
  const latest = auth.signIn(DEMO_LOGIN);
  await assert.rejects(first, { name: 'AbortError' });
  assert.deepEqual(await latest, auth.getSession());
});
