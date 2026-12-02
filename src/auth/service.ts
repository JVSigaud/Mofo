export type AdminSession = { administratorId: 'admin-demo'; displayName: string; startedAt: number; simulated: true };
export type LoginInput = { identification: string; password: string };
export interface AdminAuthService {
  getSession(): AdminSession | null;
  signIn(input: LoginInput, signal?: AbortSignal): Promise<AdminSession>;
  signOut(): void;
}

// Public examples, not credentials or secrets. This service provides no security.
export const DEMO_LOGIN = { identification: 'admin.mofo', password: 'mofo-demo' } as const;

export function createDemoAuthService(delayMs = 650): AdminAuthService {
  let session: AdminSession | null = null;
  let revision = 0;
  return {
    getSession: () => session ? { ...session } : null,
    async signIn(input, signal) {
      const request = ++revision;
      await new Promise<void>(resolve => setTimeout(resolve, delayMs));
      if (signal?.aborted || request !== revision) throw new DOMException('Tentativa interrompida.', 'AbortError');
      if (input.identification.trim() !== DEMO_LOGIN.identification || input.password !== DEMO_LOGIN.password) {
        throw new Error('Os dados não correspondem ao exemplo. Use a identificação e a senha de demonstração indicadas abaixo.');
      }
      session = { administratorId: 'admin-demo', displayName: 'Administração Mofo', startedAt: Date.now(), simulated: true };
      return { ...session };
    },
    signOut() { ++revision; session = null; },
  };
}
