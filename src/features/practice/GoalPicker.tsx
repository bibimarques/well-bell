import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Chip } from '@/components';
import type { Wish } from '@/features/wishes/api';
import { useTheme } from '@/theme';

type GoalPickerProps = {
  goals: readonly Wish[];
  selectedId: string | null;
  onSelect: (goal: Wish) => void;
};

/** Escolha de um dos objetivos ativos para usar no exercício. */
export function GoalPicker({ goals, selectedId, onSelect }: GoalPickerProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  if (goals.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" color="primary">
        {t('practice.pickGoal')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {goals.map((goal) => (
          <Chip
            key={goal.id}
            label={goal.text}
            selected={goal.id === selectedId}
            onPress={() => onSelect(goal)}
          />
        ))}
      </View>
    </View>
  );
}
