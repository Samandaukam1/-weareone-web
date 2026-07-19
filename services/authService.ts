import { simulateNetwork } from './delay';

export interface AuthResult {
  ok: boolean;
  error?: string;
}

/**
 * Auth adapter. The app only talks to this interface, so swapping the mock
 * for Supabase Auth (signInWithPassword, signUp, resetPasswordForEmail)
 * requires no screen changes.
 */
export interface AuthService {
  signIn(identifier: string, password: string): Promise<AuthResult>;
  signUp(fullName: string, identifier: string, password: string): Promise<AuthResult>;
  requestPasswordReset(identifier: string): Promise<AuthResult>;
  signOut(): Promise<void>;
}

export const authService: AuthService = {
  async signIn(_identifier, _password) {
    await simulateNetwork(600);
    return { ok: true };
  },
  async signUp(_fullName, _identifier, _password) {
    await simulateNetwork(700);
    return { ok: true };
  },
  async requestPasswordReset(_identifier) {
    await simulateNetwork(500);
    return { ok: true };
  },
  async signOut() {
    await simulateNetwork(200);
  },
};
