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

/**
 * Confirma o cadastro com o código que chega por e-mail e já abre a sessão.
 * O código substitui o link: funciona no Expo Go e mesmo se o e-mail for aberto em outro aparelho.
 */
export async function verifySignUpCode(email: string, code: string) {
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (!error) return;
  // Contas criadas antes da troca guardam o código como confirmação de cadastro.
  const retry = await supabase.auth.verifyOtp({ email, token: code, type: 'signup' });
  if (retry.error) throw error;
}

/** Manda o código de redefinição de senha. Não diz se o e-mail existe, para não expor contas. */
export async function sendPasswordResetCode(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

/**
 * Confere o código de redefinição e troca a senha. O código abre a sessão, então a pessoa
 * já entra no app com a senha nova.
 */
export async function resetPasswordWithCode(input: {
  email: string;
  code: string;
  password: string;
}) {
  const { error } = await supabase.auth.verifyOtp({
    email: input.email,
    token: input.code,
    type: 'recovery',
  });
  if (error) throw error;
  const { error: updateError } = await supabase.auth.updateUser({ password: input.password });
  if (updateError) throw updateError;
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

/**
 * Exclui a conta para sempre: primeiro as fotos do Vision Board no Storage, depois o usuário
 * (a função delete_my_account apaga o resto em cascata). No fim, limpa a sessão do aparelho.
 */
export async function deleteAccount(userId: string) {
  const bucket = supabase.storage.from('vision-board');
  const { data: files, error: listError } = await bucket.list(userId, { limit: 1000 });
  if (listError) throw listError;
  if (files.length > 0) {
    const { error } = await bucket.remove(files.map((file) => `${userId}/${file.name}`));
    if (error) throw error;
  }

  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;

  // O usuário já não existe no servidor: basta apagar a sessão guardada no aparelho.
  await supabase.auth.signOut({ scope: 'local' });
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
