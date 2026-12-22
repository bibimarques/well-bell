/**
 * Login social pela página do provedor (signInWithProvider em api.ts).
 * Para um provedor funcionar, ele precisa estar ligado em Supabase → Authentication → Sign In / Providers,
 * e `wellbell://auth/callback` precisa estar em Authentication → URL Configuration → Redirect URLs.
 * Depois de configurar, liste o provedor em EXPO_PUBLIC_AUTH_PROVIDERS no .env (ex.: `google,apple`)
 * e reinicie o Metro: só então o botão aparece nas boas-vindas, no login e no cadastro.
 * Sem isso o botão fica escondido, porque o Supabase responde com um erro cru no navegador.
 * A Apple pede uma conta paga no Apple Developer para criar o Services ID e a chave do login.
 */
const configured = new Set(
  (process.env.EXPO_PUBLIC_AUTH_PROVIDERS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean),
);

export const socialProviders = [
  { id: 'apple', enabled: configured.has('apple') },
  { id: 'google', enabled: configured.has('google') },
] as const satisfies readonly { id: string; enabled: boolean }[];

export type SocialProviderId = (typeof socialProviders)[number]['id'];

export const enabledSocialProviders = socialProviders.filter((provider) => provider.enabled);
