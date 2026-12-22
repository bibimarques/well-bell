import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, Card, TextField } from '@/components';
import { dayPeriod, type DayPeriod } from '@/features/home/dailyAffirmation';
import { useActiveWishes } from '@/features/wishes/api';
import { useTheme } from '@/theme';

import { GoalPicker } from '../GoalPicker';
import { ProgressDots } from '../ProgressDots';
import type { ExerciseProps } from '../types';

const repetitions: Record<DayPeriod, number> = { morning: 3, afternoon: 6, evening: 9 };

/** 369: escrever a mesma frase 3, 6 ou 9 vezes, conforme a hora do dia. */
export function Method369({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const goals = useActiveWishes().data ?? [];
  const period = dayPeriod();
  const total = repetitions[period];
  const [goalId, setGoalId] = useState<string | null>(null);
  const [phrase, setPhrase] = useState('');
  const [draft, setDraft] = useState('');
  const [written, setWritten] = useState<string[]>([]);
  const done = written.length >= total;

  const addRepetition = () => {
    setWritten((current) => [...current, draft.trim()]);
    setDraft('');
  };

  return (
    <>
      <Card tone="primarySoft">
        <AppText variant="subtitle">
          {t(`practice.method369.period.${period}`, { count: total })}
        </AppText>
        <AppText variant="bodySmall">{t('practice.method369.intro')}</AppText>
      </Card>

      {written.length === 0 ? (
        <>
          <GoalPicker
            goals={goals}
            selectedId={goalId}
            onSelect={(goal) => {
              setGoalId(goal.id);
              setPhrase(goal.text);
            }}
          />
          <TextField
            label={t('practice.method369.phraseLabel')}
            value={phrase}
            onChangeText={setPhrase}
            maxLength={200}
          />
        </>
      ) : (
        <Card>
          <AppText variant="label" color="primary">
            {t('practice.method369.phraseLabel')}
          </AppText>
          <AppText variant="quote">{phrase}</AppText>
        </Card>
      )}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="bodySmall" color="textMuted">
          {t('practice.method369.progress', { done: written.length, total })}
        </AppText>
        <ProgressDots done={written.length} total={total} />
      </View>

      {done ? (
        <Button
          title={t('practice.finish')}
          loading={saving}
          onPress={() => onFinish({ entries: written, wishId: goalId })}
        />
      ) : (
        <>
          <TextField
            label={t('practice.method369.writeLabel')}
            value={draft}
            onChangeText={setDraft}
            maxLength={200}
            editable={phrase.trim().length > 0}
            onSubmitEditing={() => (draft.trim() ? addRepetition() : undefined)}
            returnKeyType="done"
          />
          <Button
            title={t('practice.method369.add')}
            variant="secondary"
            disabled={!phrase.trim() || !draft.trim()}
            onPress={addRepetition}
          />
        </>
      )}
    </>
  );
}
