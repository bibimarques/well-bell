import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components';
import { methodSteps } from '@/features/methods/catalog';
import { useActiveWishes } from '@/features/wishes/api';
import { useTheme } from '@/theme';

import type { PracticeMethod } from './api';
import { GoalPicker } from './GoalPicker';
import type { ExerciseProps } from './types';

/** Métodos de escrita que a pessoa pode fazer no caderno. */
export const paperMethods = ['method369', 'scripting', 'gratitude', 'review'] as const;
export type PaperMethod = (typeof paperMethods)[number];

export function isPaperMethod(id: PracticeMethod): id is PaperMethod {
  return (paperMethods as readonly string[]).includes(id);
}

type PaperPracticeProps = ExerciseProps & { method: PaperMethod };

/** Versão no papel: mostra o passo a passo e só registra que a prática foi feita. */
export function PaperPractice({ method, onFinish, saving }: PaperPracticeProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const goals = useActiveWishes().data ?? [];
  const [goalId, setGoalId] = useState<string | null>(null);
  const usesGoal = method === 'method369' || method === 'scripting';

  return (
    <>
      <Card tone="primarySoft">
        <AppText variant="subtitle">{t('practice.paper.title')}</AppText>
        <AppText variant="bodySmall">{t('practice.paper.intro')}</AppText>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        {methodSteps.map((step) => (
          <View key={step} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <AppText variant="label" color="primary">
              {step}
            </AppText>
            <AppText variant="bodySmall" style={{ flex: 1 }}>
              {t(`methods.items.${method}.steps.${step}`)}
            </AppText>
          </View>
        ))}
      </Card>

      {usesGoal ? (
        <GoalPicker goals={goals} selectedId={goalId} onSelect={(goal) => setGoalId(goal.id)} />
      ) : null}

      <Button
        title={t('practice.paper.done')}
        loading={saving}
        onPress={() => onFinish({ entries: [], wishId: goalId, onPaper: true })}
      />
    </>
  );
}
