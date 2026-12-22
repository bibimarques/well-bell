import '@/i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';

import { useAuthListener } from '@/features/auth/useAuthListener';
import { isOnboardingStatus, useAuthState } from '@/features/auth/useAuthState';
import { useSyncLanguage } from '@/features/profile/useSyncLanguage';
import { queryClient } from '@/lib/queryClient';
import { fontAssets, useTheme } from '@/theme';

// A tela de abertura (com a logo) fica até as fontes e a sessão carregarem, e some num fade.
void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 400, fade: true });

// Se uma tela fica bloqueada (ex.: depois de sair da conta), o app volta para o index, que redireciona.
export const unstable_settings = { anchor: 'index' };

function RootNavigator() {
  const { colors, scheme } = useTheme();
  const { status } = useAuthState();
  useAuthListener();
  useSyncLanguage();

  const isOnboarding = isOnboardingStatus(status);

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide();
  }, [status]);

  return (
    <>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="index" />
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="(public)" />
        </Stack.Protected>
        <Stack.Protected guard={isOnboarding}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'ready'}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Screen name="auth/callback" />
        {/* Privacidade, termos e aviso de bem-estar: abrem com ou sem conta. */}
        <Stack.Screen name="legal/[doc]" />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  // Se as fontes falharem, o app segue com a fonte do sistema.
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <RootNavigator />
    </QueryClientProvider>
  );
}
