import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, Card, Chip, CloseButton, Screen, TextField } from '@/components';
import {
  isHabitLimitError,
  MAX_HABIT_LENGTH,
  MAX_HABITS,
  useCreateHabit,
  useDeleteHabit,
  useHabitChecks,
  useHabits,
} from '@/features/habits/api';
import { HabitCard } from '@/features/habits/HabitCard';
import { useActiveWishes } from '@/features/wishes/api';
import { useTheme } from '@/theme';
import { useUndoableDelete } from '@/store/undo';

const noDays: ReadonlySet<string> = new Set();

/** Troca de hábitos: um hábito para deixar, outro para colocar no lugar, marcado dia a dia. */
export default function Habits() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const habits = useHabits();
  const checks = useHabitChecks().data;
  const goals = useActiveWishes().data ?? [];
  const create = useCreateHabit();
  const remove = useDeleteHabit();
  const [leave, setLeave] = useState('');
  const [adopt, setAdopt] = useState('');
  const [wishId, setWishId] = useState<string | null>(null);

  const { hidden, scheduleDelete } = useUndoableDelete();
  const list = (habits.data ?? []).filter((habit) => !hidden.has(habit.id));
  const isFull = list.length >= MAX_HABITS;
  const error = create.error ?? remove.error ?? habits.error;

  const addHabit = () =>
    create.mutate(
      { leave, adopt, wishId },
      {
        onSuccess: () => {
          setLeave('');
          setAdopt('');
          setWishId(null);
        },
      },
    );

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <CloseButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('habits.title')}</AppText>
        <AppText color="textMuted">{t('habits.subtitle')}</AppText>
      </View>

      {list.length === 0 && !habits.isLoading ? (
        <Card tone="primarySoft" style={{ gap: spacing.xs }}>
          <AppText variant="subtitle">{t('habits.emptyTitle')}</AppText>
          <AppText variant="bodySmall">{t('habits.emptyBody')}</AppText>
        </Card>
      ) : null}

      <View style={{ gap: spacing.sm }}>
        {list.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            checkedDays={checks?.get(habit.id) ?? noDays}
            onDelete={(id) =>
              scheduleDelete({ id, message: t('undo.habit'), commit: () => remove.mutate(id) })
            }
          />
        ))}
      </View>

      {!isFull ? (
        <Card style={{ gap: spacing.md }}>
          <AppText variant="subtitle">{t('habits.addTitle')}</AppText>
          <TextField
            label={t('habits.leaveLabel')}
            placeholder={t('habits.leavePlaceholder')}
            value={leave}
            onChangeText={setLeave}
            maxLength={MAX_HABIT_LENGTH}
          />
          <TextField
            label={t('habits.adoptLabel')}
            placeholder={t('habits.adoptPlaceholder')}
            value={adopt}
            onChangeText={setAdopt}
            maxLength={MAX_HABIT_LENGTH}
          />
          {goals.length > 0 ? (
            <>
              <AppText variant="label" color="textMuted">
                {t('habits.goalLabel')}
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                {goals.map((goal) => (
                  <Chip
                    key={goal.id}
                    label={goal.text}
                    selected={wishId === goal.id}
                    onPress={() => setWishId(wishId === goal.id ? null : goal.id)}
                  />
                ))}
              </View>
            </>
          ) : null}
          <Button
            title={t('habits.add')}
            disabled={!adopt.trim()}
            loading={create.isPending}
            onPress={addHabit}
          />
        </Card>
      ) : (
        <AppText variant="caption" color="textMuted">
          {t('habits.full', { max: MAX_HABITS })}
        </AppText>
      )}

      {error ? (
        <AppText color="error">
          {isHabitLimitError(error)
            ? t('habits.full', { max: MAX_HABITS })
            : t('common.errorGeneric')}
        </AppText>
      ) : null}

      <Card style={{ gap: spacing.xs }}>
        <AppText variant="label" color="primary">
          {t('methods.tipTitle')}
        </AppText>
        <AppText variant="bodySmall">{t('habits.tip')}</AppText>
      </Card>
    </Screen>
  );
}
