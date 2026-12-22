import { View } from 'react-native';

import { useTheme, withAlpha } from '@/theme';

type ProgressDotsProps = { done: number; total: number };

/** Bolinhas de progresso: preenchidas até `done`. */
export function ProgressDots({ done, total }: ProgressDotsProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: done }}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={{
            width: index < done ? 22 : 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: index < done ? colors.buttonStart : withAlpha(colors.text, 0.12),
            backgroundImage:
              index < done
                ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
                : undefined,
          }}
        />
      ))}
    </View>
  );
}
