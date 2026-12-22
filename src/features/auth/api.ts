import { getCalendars } from 'expo-localization';
import * as Linking from 'expo-linking';

import { getCurrentLanguage } from '@/i18n';
import { supabase } from '@/lib/supabase';

import type { SocialProviderId } from './providers';

/** Para onde o link de confirmação do e-mail volta. Precisa estar em Authentication → URL Configuration → Redirect URLs. */
export const AUTH_CALLBACK_URL = Linking.createURL('auth/callback');

function getDeviceTimezone() {
  return getCalendars()[0]?.timeZone ?? 'UTC';
}

export async function signUpWithEmail(input: { name: string; email: string; password: string }) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: AUTH_CALLBACK_URL,
      // Lidos pelo trigger handle_new_user para preencher o profile.
      data: { name: input.name, language: getCurrentLanguage(), timezone: getDeviceTimezone() },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(input: { email: string; password: string }) {
  const { data, error } = await supabase.auth.signInWithPassword(input);
  if (error) throw error;
  return data;
}

export async function resendConfirmationEmail(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: AUTH_CALLBACK_URL },
  });
  if (error) throw error;
}

/**
 * Entra (ou cria a conta) com Google ou Apple pela página de login do provedor, aberta no navegador do sistema.
 * O provedor volta para AUTH_CALLBACK_URL com os tokens no fragmento.
 * Retorna false se a pessoa fechou a página sem entrar.
 */
export async function signInWithProvider(provider: SocialProviderId): Promise<boolean> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: AUTH_CALLBACK_URL, skipBrowserRedirect: true },
  });
  if (error) throw error;

  // Import sob demanda: o módulo nativo só é carregado quando alguém toca no botão.
  const WebBrowser = await import('expo-web-browser');
  const result = await WebBrowser.openAuthSessionAsync(data.url, AUTH_CALLBACK_URL);
  if (result.type !== 'success') return false;
  return createSessionFromUrl(result.url);
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/** Junta os parâmetros da query (?a=1) e do fragmento (#b=2) de uma URL. */
function getUrlParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const [beforeHash, hash = ''] = url.split('#');
  const query = beforeHash.includes('?') ? beforeHash.slice(beforeHash.indexOf('?') + 1) : '';
  for (const part of [query, hash].join('&').split('&')) {
    if (!part) continue;
    const [key, value = ''] = part.split('=');
    params[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, ' '));
  }
  return params;
}

export class AuthCallbackError extends Error {}

/**
 * Lê o link de confirmação do e-mail (tokens no fragmento) e abre a sessão.
 * Retorna false se a URL não tiver tokens.
 */
export async function createSessionFromUrl(url: string): Promise<boolean> {
  const params = getUrlParams(url);
  if (params.error || params.error_code) {
    throw new AuthCallbackError(params.error_description ?? params.error_code ?? params.error);
  }
  const { access_token, refresh_token } = params;
  if (!access_token || !refresh_token) return false;

  const { error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw error;
  return true;
}
