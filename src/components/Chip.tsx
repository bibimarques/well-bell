import { Pressable } from 'react-native';

import { useTheme } from '@/theme';

import { AppText } from './AppText';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: colors.glassBorder,
        backgroundColor: selected ? colors.buttonStart : colors.glass,
        backgroundImage: selected
          ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
          : undefined,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.lg,
        minHeight: 40,
        justifyContent: 'center',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <AppText
        variant="bodySmall"
        style={{
          color: selected ? colors.onButton : colors.textMuted,
          fontFamily: selected ? typography.button.fontFamily : typography.bodySmall.fontFamily,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
