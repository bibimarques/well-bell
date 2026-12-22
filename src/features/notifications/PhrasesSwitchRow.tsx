import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, Switch, View } from 'react-native';

import { AppText, IconCircle } from '@/components';
import { useNotificationsStore } from '@/store/notifications';
import { auraColors, fontFamilies, useTheme } from '@/theme';

import { useNotificationPermission, useTogglePhrases } from './usePhraseNotifications';

/** Linha do Perfil para ligar e desligar as frases positivas, com o estado da permissão. */
export function PhrasesSwitchRow() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const preference = useNotificationsStore((store) => store.phrases);
  const { state: permission, refresh } = useNotificationPermission();
  const toggle = useTogglePhrases();
  const [busy, setBusy] = useState(false);

  const unavailable = permission === 'unavailable';
  const blocked = permission === 'denied';
  const on = preference === 'on' && permission === 'granted';
  const subtitle = unavailable
    ? t('notifications.profile.unavailable')
    : blocked
      ? t('notifications.profile.blocked')
      : on
        ? t('notifications.profile.on')
        : t('notifications.profile.off');

  const change = async (value: boolean) => {
    setBusy(true);
    await toggle(value).finally(() => {
      setBusy(false);
      refresh();
    });
  };

  return (
    <View style={{ gap: spacing.xs }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingVertical: spacing.sm,
        }}
      >
        <IconCircle name="bell" tint={auraColors.sky} size={40} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="subtitle">{t('notifications.profile.title')}</AppText>
          <AppText variant="caption" color="textMuted">
            {subtitle}
          </AppText>
        </View>
        <Switch
          accessibilityLabel={t('notifications.profile.toggle')}
          value={on}
          disabled={busy || unavailable || blocked}
          onValueChange={(value) => void change(value)}
          trackColor={{ false: colors.border, true: colors.buttonEnd }}
          thumbColor={on ? colors.buttonStart : colors.glassStrong}
          ios_backgroundColor={colors.border}
        />
      </View>
      {blocked ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => void Linking.openSettings()}
          style={{ alignSelf: 'flex-start' }}
        >
          <AppText
            variant="bodySmall"
            color="primary"
            style={{ fontFamily: fontFamilies.sansSemiBold }}
          >
            {t('notifications.profile.openSettings')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}
