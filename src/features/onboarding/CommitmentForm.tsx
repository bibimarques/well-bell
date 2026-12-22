import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  CloseButton,
  OptionCard,
  Screen,
  StepIndicator,
} from '@/components';
import { commitmentOptions, todayLocalDate, type CommitmentDays } from './commitment';
import { ONBOARDING_STEPS } from './steps';
import { useProfile, useUpdateProfile } from '@/features/profile/api';
import { auraColors, useTheme } from '@/theme';

type CommitmentFormProps = { mode: 'onboarding' | 'edit' };

/**
 * Por quantos dias a pessoa quer se comprometer com a prática. No onboarding é o passo 3;
 * no Perfil, salvar recomeça a contagem hoje.
 */
export function CommitmentForm({ mode }: CommitmentFormProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const profile = useProfile().data;
  const [days, setDays] = useState<CommitmentDays>(
    () => commitmentOptions.find((option) => option === profile?.commitment_days) ?? 21,
  );
  const editing = mode === 'edit';
  const done = () => (editing ? router.back() : router.replace('/'));
  const [error, setError] = useState<string | null>(null);
  const updateProfile = useUpdateProfile();

  const save = () => {
    setError(null);
    updateProfile.mutate(
      { commitment_days: days, commitment_started_on: todayLocalDate() },
      {
        onSuccess: done,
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
            title={
              editing
                ? t('commitment.restart', { count: days })
                : t('commitment.save', { count: days })
            }
            onPress={save}
            loading={updateProfile.isPending}
          />
        </>
      }
    >
      {editing ? (
        <CloseButton onPress={() => router.back()} />
      ) : (
        <StepIndicator current={3} total={ONBOARDING_STEPS} />
      )}
      <View style={{ gap: spacing.xs, marginTop: editing ? 0 : spacing.xl }}>
        <AppText variant="title">{t('commitment.title')}</AppText>
        <AppText color="textMuted">{t('commitment.subtitle')}</AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        {commitmentOptions.map((option) => (
          <OptionCard
            key={option}
            title={t('commitment.days', { count: option })}
            description={t(`commitment.descriptions.${option}`)}
            icon="moonPhases"
            tint={auraColors.lilac}
            selected={days === option}
            onPress={() => setDays(option)}
          />
        ))}
      </View>

      <Card tone="secondarySoft">
        <AppText variant="bodySmall">
          {editing ? t('commitment.restartNote') : t('commitment.note')}
        </AppText>
      </Card>
    </Screen>
  );
}
