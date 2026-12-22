import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

const authErrorKeys = {
  invalid_credentials: 'auth.errors.invalidCredentials',
  email_not_confirmed: 'auth.errors.emailNotConfirmed',
  user_already_exists: 'auth.errors.userAlreadyExists',
  email_exists: 'auth.errors.userAlreadyExists',
  weak_password: 'auth.errors.weakPassword',
  email_address_invalid: 'auth.errors.invalidEmail',
  validation_failed: 'auth.errors.invalidEmail',
  over_email_send_rate_limit: 'auth.errors.emailRateLimited',
  over_request_rate_limit: 'auth.errors.rateLimited',
  otp_expired: 'auth.errors.invalidCode',
} as const;

type AuthErrorKey =
  | (typeof authErrorKeys)[keyof typeof authErrorKeys]
  | 'auth.errors.network'
  | 'auth.errors.server'
  | 'common.errorGeneric';

/** Converte um erro do Supabase Auth em uma chave de tradução. */
export function getAuthErrorKey(error: unknown): AuthErrorKey {
  if (isAuthRetryableFetchError(error)) {
    // Status 0: o pedido nem chegou (sem internet). Outros: o servidor respondeu com erro.
    return error.status === 0 ? 'auth.errors.network' : 'auth.errors.server';
  }
  if (isAuthError(error) && error.code && error.code in authErrorKeys) {
    return authErrorKeys[error.code as keyof typeof authErrorKeys];
  }
  return 'common.errorGeneric';
}

export function isEmailNotConfirmed(error: unknown) {
  return isAuthError(error) && error.code === 'email_not_confirmed';
}
