import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { useTheme, withAlpha } from '@/theme';

type StepIndicatorProps = {
  /** Passo atual, começando em 1 */
  current: number;
  total: number;
};

/** Barrinhas de progresso do onboarding. */
export function StepIndicator({ current, total }: StepIndicatorProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t('onboarding.step', { current, total })}
      accessibilityValue={{ min: 1, max: total, now: current }}
      // A margem à direita deixa o canto livre para a Lua/Sol do tema (Screen com `sky`).
      style={{ flexDirection: 'row', gap: spacing.xs, marginRight: spacing.xxxl }}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height: 4,
            borderRadius: radius.pill,
            backgroundColor: index < current ? colors.buttonStart : withAlpha(colors.text, 0.12),
            backgroundImage:
              index < current
                ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
                : undefined,
          }}
        />
      ))}
    </View>
  );
}
