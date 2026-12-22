/** Mesmo mínimo configurado no Supabase Auth (minimum_password_length). */
export const MIN_PASSWORD_LENGTH = 6;

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
