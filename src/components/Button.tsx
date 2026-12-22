import { ActivityIndicator, Pressable, Text } from 'react-native';

import { auraColors, useTheme } from '@/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  /** danger: ação que não se desfaz, como excluir a conta. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: ButtonProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const isDisabled = disabled || loading;

  const backgroundColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary' || variant === 'danger'
        ? colors.glassStrong
        : 'transparent';
  const textColor =
    variant === 'primary'
      ? colors.onButton
      : variant === 'secondary'
        ? colors.text
        : variant === 'danger'
          ? colors.error
          : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => ({
        backgroundColor,
        // Principal: degradê pastel do rosa para o lilás, com brilho suave da mesma cor.
        backgroundImage:
          variant === 'primary'
            ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
            : undefined,
        boxShadow:
          variant === 'primary' && !isDisabled ? `0 8px 20px -6px ${auraColors.pink}` : undefined,
        borderWidth: variant === 'secondary' || variant === 'danger' ? 1 : 0,
        borderColor: variant === 'danger' ? colors.error : colors.glassBorder,
        borderRadius: radius.pill,
        minHeight: 52,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[typography.button, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}
