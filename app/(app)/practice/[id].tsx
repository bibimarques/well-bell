import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Aura, Button, Chip, IconCircle, Screen, ThemeToggle } from '@/components';
import { findMethod, hasExercise, methodCategoryAura } from '@/features/methods/catalog';
import {
  useCreatePracticeSession,
  type PracticeMethod,
  type PracticeResult,
} from '@/features/practice/api';
import { Gratitude } from '@/features/practice/exercises/Gratitude';
import { Method369 } from '@/features/practice/exercises/Method369';
import { Mirror } from '@/features/practice/exercises/Mirror';
import { Review } from '@/features/practice/exercises/Review';
import { Scripting } from '@/features/practice/exercises/Scripting';
import { Visualization } from '@/features/practice/exercises/Visualization';
import { isPaperMethod, PaperPractice } from '@/features/practice/PaperPractice';
import type { ExerciseProps } from '@/features/practice/types';
import { auraColors, useTheme } from '@/theme';

const exercises: Record<PracticeMethod, ComponentType<ExerciseProps>> = {
  method369: Method369,
  scripting: Scripting,
  gratitude: Gratitude,
  visualization: Visualization,
  mirror: Mirror,
  review: Review,
};

export default function Practice() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const method = findMethod(id);
  const createSession = useCreatePracticeSession();
  const [finished, setFinished] = useState(false);
  const [onPaper, setOnPaper] = useState(false);

  if (!method || !hasExercise(method.id)) return <Redirect href="/methods" />;
  const methodId = method.id;
  const Exercise = exercises[methodId];
  const tint = auraColors[methodCategoryAura[method.category]];

  const finish = (result: PracticeResult) => {
    createSession.mutate({ method: methodId, ...result }, { onSuccess: () => setFinished(true) });
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/methods'));

  if (finished) {
    return (
      <Screen sky edges={['top', 'bottom', 'left', 'right']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
          <Aura size={140} colors={[methodCategoryAura[method.category], 'gold']} glow={1} />
          <AppText variant="title" align="center">
            {t('practice.done.title')}
          </AppText>
          <AppText color="textMuted" align="center">
            {t('practice.done.body')}
          </AppText>
        </View>
        <Button title={t('practice.done.back')} onPress={() => router.dismissAll()} />
      </Screen>
    );
  }

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="label" color="primary">
          {t('practice.label')}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <ThemeToggle />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            onPress={close}
            hitSlop={12}
          >
            <Ionicons name="close" size={24} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <IconCircle name={method.icon} size={52} tint={tint} />
        <AppText variant="display" style={{ flex: 1 }}>
          {t(`methods.items.${methodId}.name`)}
        </AppText>
      </View>
      {isPaperMethod(methodId) ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip
            label={t('practice.paper.inApp')}
            selected={!onPaper}
            onPress={() => setOnPaper(false)}
          />
          <Chip
            label={t('practice.paper.onPaper')}
            selected={onPaper}
            onPress={() => setOnPaper(true)}
          />
        </View>
      ) : null}
      {onPaper && isPaperMethod(methodId) ? (
        <PaperPractice method={methodId} onFinish={finish} saving={createSession.isPending} />
      ) : (
        <Exercise onFinish={finish} saving={createSession.isPending} />
      )}
      {createSession.isError ? <AppText color="error">{t('common.errorGeneric')}</AppText> : null}
    </Screen>
  );
}
