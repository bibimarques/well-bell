import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, Card, IconCircle } from '@/components';
import { useNotificationsStore } from '@/store/notifications';
import { auraColors, useTheme } from '@/theme';

import { useNotificationPermission, useTogglePhrases } from './usePhraseNotifications';

/** Convite da Início para ligar as frases positivas. Some depois que a pessoa decide. */
export function PhrasesPrompt() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const preference = useNotificationsStore((store) => store.phrases);
  const setPhrases = useNotificationsStore((store) => store.setPhrases);
  const permission = useNotificationPermission().state;
  const toggle = useTogglePhrases();
  const [busy, setBusy] = useState(false);

  if (preference !== null || permission === null || permission === 'unavailable') return null;

  const enable = async () => {
    setBusy(true);
    await toggle(true).finally(() => setBusy(false));
  };

  return (
    <Card tint={auraColors.sky} style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <IconCircle name="bell" tint={auraColors.sky} size={44} />
        <AppText variant="heading" style={{ flex: 1 }}>
          {t('notifications.prompt.title')}
        </AppText>
      </View>
      <AppText variant="bodySmall" color="textMuted">
        {t('notifications.prompt.body')}
      </AppText>
      <Button title={t('notifications.prompt.enable')} onPress={enable} loading={busy} />
      <Button
        title={t('notifications.prompt.later')}
        variant="ghost"
        onPress={() => setPhrases('off')}
      />
    </Card>
  );
}
