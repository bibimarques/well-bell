import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, CloseButton, Button, Card, Chip, IconCircle, Screen } from '@/components';
import type { DayPeriod } from '@/features/home/dailyAffirmation';
import { methodCategoryAura } from '@/features/methods/catalog';
import type { PracticeMethod } from '@/features/practice/api';
import { useProfile, useUpdateProfile } from '@/features/profile/api';
import {
  parseRoutine,
  routineMethods,
  routinePeriods,
  sortRoutine,
  type RoutineItem,
} from '@/features/routine/routine';
import { auraColors, useTheme } from '@/theme';

type Choice = DayPeriod | null;

/** Monta a rotina: para cada exercício, em que parte do dia (ou fora da rotina). */
export default function Routine() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const profile = useProfile().data;
  const updateProfile = useUpdateProfile();
  const [choices, setChoices] = useState<Partial<Record<PracticeMethod, Choice>>>(() =>
    Object.fromEntries(parseRoutine(profile?.routine).map((item) => [item.method, item.period])),
  );

  const items: RoutineItem[] = sortRoutine(
    routineMethods.flatMap((method) => {
      const period = choices[method.id];
      return period ? [{ method: method.id, period }] : [];
    }),
  );

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const save = () => updateProfile.mutate({ routine: items }, { onSuccess: close });

  return (
    <Screen
      scroll
      edges={['top', 'bottom', 'left', 'right']}
      footer={
        <>
          {updateProfile.isError ? (
            <AppText color="error">{t('common.errorGeneric')}</AppText>
          ) : null}
          <Button
            title={t('routine.save', { count: items.length })}
            onPress={save}
            loading={updateProfile.isPending}
          />
        </>
      }
    >
      <CloseButton onPress={close} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('routine.title')}</AppText>
        <AppText color="textMuted">{t('routine.subtitle')}</AppText>
      </View>

      {routineMethods.map((method) => {
        const id = method.id;
        const selected = choices[id] ?? null;
        const options: Choice[] = [null, ...routinePeriods];
        return (
          <Card key={id} style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ opacity: selected !== null ? 1 : 0.55 }}>
                <IconCircle
                  name={method.icon}
                  size={40}
                  tint={auraColors[methodCategoryAura[method.category]]}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle">{t(`methods.items.${id}.name`)}</AppText>
                <AppText variant="caption" color="textMuted">
                  {t('methods.minutes', { count: method.minutes })}
                </AppText>
              </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {options.map((option) => (
                <Chip
                  key={option ?? 'none'}
                  label={option ? t(`routine.periods.${option}`) : t('routine.none')}
                  selected={selected === option}
                  onPress={() => setChoices((current) => ({ ...current, [id]: option }))}
                />
              ))}
            </View>
          </Card>
        );
      })}

      <AppText variant="caption" color="textMuted">
        {t('routine.note')}
      </AppText>
    </Screen>
  );
}
