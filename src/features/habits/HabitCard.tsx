import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Button, Card } from '@/components';
import { todayLocalDate } from '@/features/onboarding/commitment';
import { useTheme, withAlpha } from '@/theme';

import { lastDays, useToggleHabitToday, type Habit } from './api';

const WEEK = 7;

type HabitCardProps = {
  habit: Habit;
  /** Dias em que a pessoa marcou o hábito. */
  checkedDays: ReadonlySet<string>;
  onDelete?: (id: string) => void;
};

/** Um hábito: o que deixar, o que colocar no lugar, os últimos 7 dias e a marcação de hoje. */
export function HabitCard({ habit, checkedDays, onDelete }: HabitCardProps) {
  const { t, i18n } = useTranslation();
  const { colors, spacing } = useTheme();
  const toggle = useToggleHabitToday();
  const today = todayLocalDate();
  const doneToday = checkedDays.has(today);
  const week = lastDays(WEEK);
  const weekCount = week.filter((day) => checkedDays.has(day)).length;
  // Inicial do dia da semana embaixo de cada bolinha: a linha vai do mais antigo até hoje.
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' });

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <View style={{ flex: 1, gap: spacing.xs }}>
          {habit.leave ? (
            <AppText variant="bodySmall" color="textMuted">
              {t('habits.leaveShort', { text: habit.leave })}
            </AppText>
          ) : null}
          <AppText variant="subtitle" style={{ fontSize: 16, lineHeight: 22 }}>
            {habit.adopt}
          </AppText>
        </View>
        {onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('habits.delete')}
            hitSlop={12}
            onPress={() => onDelete(habit.id)}
          >
            <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ gap: spacing.xs }}>
        <View
          accessibilityLabel={t('habits.week', { count: weekCount })}
          style={{ flexDirection: 'row', gap: spacing.xs }}
        >
          {week.map((day) => {
            const isToday = day === today;
            return (
              <View key={day} style={{ alignItems: 'center', gap: 4, width: 20 }}>
                <View
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: checkedDays.has(day)
                      ? colors.buttonStart
                      : withAlpha(colors.text, 0.12),
                    backgroundImage: checkedDays.has(day)
                      ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
                      : undefined,
                    borderWidth: isToday ? 1.5 : 0,
                    borderColor: colors.primary,
                  }}
                />
                <AppText
                  variant="caption"
                  color={isToday ? 'primary' : 'textMuted'}
                  style={{ fontSize: 11, lineHeight: 14 }}
                >
                  {weekday.format(new Date(`${day}T12:00:00`)).toUpperCase()}
                </AppText>
              </View>
            );
          })}
        </View>
        <AppText variant="caption" color="textMuted">
          {t('habits.week', { count: weekCount })}
        </AppText>
      </View>

      <Button
        title={doneToday ? t('habits.doneToday') : t('habits.markToday')}
        variant={doneToday ? 'secondary' : 'primary'}
        loading={toggle.isPending}
        onPress={() => toggle.mutate({ habitId: habit.id, checked: !doneToday })}
      />
    </Card>
  );
}
