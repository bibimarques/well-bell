import { router } from 'expo-router';
import { getCalendars } from 'expo-localization';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  OptionCard,
  Screen,
  CloseButton,
  StepIndicator,
  type IconName,
} from '@/components';
import { ONBOARDING_STEPS } from './steps';
import { useProfile, useUpdateProfile } from '@/features/profile/api';
import {
  parseTimeWindows,
  timeWindowPresets,
  type TimeWindowPresetId,
} from '@/features/profile/timeWindows';
import { auraColors, useTheme } from '@/theme';

const windowIcons = {
  morning: 'sunrise',
  midday: 'sun',
  afternoon: 'sunCloud',
  evening: 'moonHorizon',
} as const satisfies Record<TimeWindowPresetId, IconName>;

const windowTints = {
  morning: auraColors.peach,
  midday: auraColors.gold,
  afternoon: auraColors.coral,
  evening: auraColors.lilac,
} as const satisfies Record<TimeWindowPresetId, string>;

type ScheduleFormProps = { mode: 'onboarding' | 'edit' };

/** Horários dos lembretes (passo 4 do onboarding ou Perfil). Só salva; as notificações vêm depois. */
export function ScheduleForm({ mode }: ScheduleFormProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const profile = useProfile().data;
  const updateProfile = useUpdateProfile();

  const [selected, setSelected] = useState<Set<string>>(() => {
    const saved = parseTimeWindows(profile?.time_windows ?? []).map((window) => window.id);
    return new Set(saved.length > 0 ? saved : ['morning']);
  });
  const [error, setError] = useState<string | null>(null);
  const editing = mode === 'edit';

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const save = () => {
    const timeWindows = timeWindowPresets.filter((preset) => selected.has(preset.id));
    if (timeWindows.length === 0) {
      setError(t('schedule.errors.noWindow'));
      return;
    }
    setError(null);
    updateProfile.mutate(
      {
        time_windows: timeWindows,
        timezone: getCalendars()[0]?.timeZone ?? profile?.timezone ?? 'UTC',
      },
      {
        onSuccess: () => (editing ? router.back() : router.replace('/')),
        onError: () => setError(t('common.errorGeneric')),
      },
    );
  };

  return (
    <Screen
      scroll
      // Editando pelo Perfil, o X já traz a Lua/Sol do tema.
      sky={!editing}
      edges={editing ? ['top', 'bottom', 'left', 'right'] : undefined}
      footer={
        <>
          {error ? (
            <AppText color="error" align="center">
              {error}
            </AppText>
          ) : null}
          <Button
            title={editing ? t('common.save') : t('schedule.save')}
            onPress={save}
            loading={updateProfile.isPending}
            disabled={selected.size === 0}
          />
        </>
      }
    >
      {editing ? (
        <CloseButton onPress={() => router.back()} />
      ) : (
        <StepIndicator current={4} total={ONBOARDING_STEPS} />
      )}
      <View style={{ gap: spacing.xs, marginTop: editing ? 0 : spacing.xl }}>
        <AppText variant="title">{t('schedule.title')}</AppText>
        <AppText color="textMuted">{t('schedule.subtitle')}</AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        {timeWindowPresets.map((preset) => (
          <OptionCard
            key={preset.id}
            title={t(`schedule.windows.${preset.id}`)}
            description={t('schedule.windowRange', { start: preset.start, end: preset.end })}
            icon={windowIcons[preset.id]}
            tint={windowTints[preset.id]}
            selected={selected.has(preset.id)}
            onPress={() => toggle(preset.id)}
          />
        ))}
      </View>

      <Card tone="secondarySoft">
        <AppText variant="bodySmall">{t('schedule.note')}</AppText>
      </Card>
    </Screen>
  );
}
