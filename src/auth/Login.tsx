import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { DEMO_LOGIN } from './service';
import { useAdminSession } from './Session';
import './auth.css';

export function AdminAccess({ children }: { children: ReactNode }) {
  const { session, signOut } = useAdminSession();
  useEffect(() => {
    if (!session) window.location.replace('#/login');
  }, [session]);
  if (!session) return <p className="shell section" role="status">Abrindo o login de demonstração…</p>;
  return <>
    <aside className="shell admin-session-bar" aria-label="Sessão administrativa">
      <div><strong>{session.displayName}</strong><p>Sessão simulada nesta aba · sem proteção real</p></div>
      <button className="button demo-secondary" onClick={() => { signOut(); window.location.replace('#/login'); }}>Sair da administração</button>
    </aside>
    {children}
  </>;
}

export function AdminLogin() {
  const { session, signIn } = useAdminSession();
  const [identification, setIdentification] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState({ identification: false, password: false });
  const request = useRef<AbortController | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => window.location.replace('#/administracao'), 900);
    return () => window.clearTimeout(timer);
  }, [session]);
  function showError(message: string) {
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (request.current || loading) return;
    const fields = { identification: !identification.trim(), password: !password.trim() };
    setInvalid(fields); setError('');
    if (fields.identification || fields.password) {
      showError('Preencha a identificação e a senha de demonstração.'); return;
    }
    const controller = new AbortController(); request.current = controller; setLoading(true);
    try {
      await signIn({ identification, password }, controller.signal);
      if (!controller.signal.aborted) setPassword('');
    } catch (err) {
      if (!controller.signal.aborted) showError(err instanceof Error ? err.message : 'Não foi possível iniciar a sessão simulada. Tente novamente.');
    } finally {
      if (!controller.signal.aborted) { request.current = null; setLoading(false); }
    }
  }
  return <section className="shell section admin-login" aria-labelledby="login-title">
    <div className="login-intro">
      <img src={`${import.meta.env.BASE_URL}images/flower.svg`} width="48" height="48" alt="" />
      <p className="eyebrow">O ateliê do Mofo</p>
      <h1 id="login-title">Um cantinho para cuidar dos achados.</h1>
      <p>Acesso à administração do brechó. Para explorar a vitrine, é só entrar e garimpar — sem conta.</p>
      <a className="text-link" href="#/catalogo">Voltar à vitrine</a>
    </div>
    <div className="login-card">
      <h2>Login administrativo</h2>
      <p className="login-notice" id="login-notice"><strong>Acesso simulado, sem segurança real.</strong> Use apenas os exemplos abaixo, nunca sua senha pessoal. Nada é enviado a um servidor.</p>
      {session ? <div role="status" className="login-success"><strong>Entrada simulada concluída.</strong><p>Abrindo o painel administrativo…</p><a className="button" href="#/administracao">Abrir painel</a></div> : <form noValidate onSubmit={submit} aria-describedby="login-notice login-examples" aria-busy={loading}>
        <p ref={errorRef} tabIndex={-1} role="alert" className="demo-error">{error}</p>
        <label htmlFor="admin-identification">Identificação de demonstração</label>
        <input id="admin-identification" name="demo-identification" value={identification} onChange={e => { setIdentification(e.target.value); setInvalid(v => ({ ...v, identification: false })); }} required maxLength={80} autoComplete="off" autoCapitalize="none" spellCheck={false} readOnly={loading} aria-invalid={invalid.identification} aria-describedby={invalid.identification ? 'identification-error' : undefined} />
        {invalid.identification && <p className="login-field-error" id="identification-error">Informe a identificação fictícia.</p>}
        <label htmlFor="admin-password">Senha de demonstração</label>
        <input id="admin-password" name="demo-password" type="password" value={password} onChange={e => { setPassword(e.target.value); setInvalid(v => ({ ...v, password: false })); }} required maxLength={80} autoComplete="off" readOnly={loading} aria-invalid={invalid.password} aria-describedby={invalid.password ? 'password-error' : undefined} />
        {invalid.password && <p className="login-field-error" id="password-error">Informe a senha fictícia.</p>}
        <button type="submit" className="button" disabled={loading}>{loading ? 'Entrando na demonstração…' : 'Entrar na demonstração'}</button>
        <p className="login-progress" role="status">{loading ? 'Verificando os dados de exemplo…' : ''}</p>
        <div className="login-examples" id="login-examples"><strong>Dados públicos para experimentar</strong><p>Identificação: <code>{DEMO_LOGIN.identification}</code><br />Senha: <code>{DEMO_LOGIN.password}</code></p><button className="text-link" type="button" disabled={loading} onClick={() => { setIdentification(DEMO_LOGIN.identification); setPassword(DEMO_LOGIN.password); setError(''); setInvalid({ identification: false, password: false }); }}>Preencher dados de exemplo</button></div>
      </form>}
      <p className="login-lifetime">A sessão existe somente nesta aba. Recarregar ou fechar a página encerra o acesso e restaura os dados da demonstração.</p>
    </div>
  </section>;
}
