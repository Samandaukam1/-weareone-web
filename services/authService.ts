import type { AuthError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export interface AuthResult {
  ok: boolean;
  error?: string;
  /**
   * True when sign up succeeded but Supabase requires the user to confirm their
   * email before a session is issued (i.e. "Confirm email" is enabled).
   */
  needsConfirmation?: boolean;
}

/**
 * Auth adapter. Screens only ever talk to this interface, so the underlying
 * provider (Supabase Auth) can change without touching any screen.
 */
export interface AuthService {
  signIn(identifier: string, password: string): Promise<AuthResult>;
  signUp(fullName: string, identifier: string, password: string): Promise<AuthResult>;
  requestPasswordReset(identifier: string): Promise<AuthResult>;
  signOut(): Promise<void>;
}

/** Map Supabase auth errors to short, user-facing Uzbek messages. */
function messageFor(error: AuthError): string {
  const raw = error.message.toLowerCase();
  if (raw.includes('invalid login credentials')) return 'Email yoki parol noto‘g‘ri.';
  if (raw.includes('email not confirmed')) return 'Email hali tasdiqlanmagan. Pochtangizni tekshiring.';
  if (raw.includes('user already registered') || raw.includes('already been registered'))
    return 'Bu email allaqachon ro‘yxatdan o‘tgan.';
  if (raw.includes('password should be at least')) return 'Parol juda qisqa.';
  if (raw.includes('rate limit') || raw.includes('too many')) return 'Juda ko‘p urinish. Birozdan so‘ng qayta urining.';
  if (raw.includes('network')) return 'Tarmoq xatosi. Ulanishingizni tekshiring.';
  return error.message;
}

export const authService: AuthService = {
  async signIn(identifier, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email: identifier.trim().toLowerCase(),
      password,
    });
    return error ? { ok: false, error: messageFor(error) } : { ok: true };
  },

  async signUp(fullName, identifier, password) {
    const { data, error } = await supabase.auth.signUp({
      email: identifier.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });
    if (error) return { ok: false, error: messageFor(error) };
    // No session means email confirmation is required before sign in.
    return { ok: true, needsConfirmation: !data.session };
  },

  async requestPasswordReset(identifier) {
    const { error } = await supabase.auth.resetPasswordForEmail(identifier.trim().toLowerCase());
    return error ? { ok: false, error: messageFor(error) } : { ok: true };
  },

  async signOut() {
    await supabase.auth.signOut();
  },
};
