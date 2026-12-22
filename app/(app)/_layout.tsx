import { Stack } from 'expo-router';

import { UndoToast } from '@/components';
import { usePhraseNotifications } from '@/features/notifications/usePhraseNotifications';
import { useTheme } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** As abas ficam embaixo; telas de detalhe (como um método) abrem por cima delas, sem o menu. */
export default function AppLayout() {
  const { colors } = useTheme();
  // Frases positivas agendadas de acordo com os horários e as afirmações da pessoa.
  usePhraseNotifications();
  return (
    <>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="method/[id]" />
        <Stack.Screen name="practice/[id]" />
        <Stack.Screen name="routine" />
        <Stack.Screen name="affirmations" />
        <Stack.Screen name="habits" />
        <Stack.Screen name="journal-entry" />
        <Stack.Screen name="vision-board" />
        <Stack.Screen name="settings/goals" />
        <Stack.Screen name="settings/commitment" />
        <Stack.Screen name="settings/schedule" />
        <Stack.Screen name="settings/delete-account" />
      </Stack>
      {/* "Apagado · Desfazer", por cima de qualquer tela da área logada. */}
      <UndoToast />
    </>
  );
}
