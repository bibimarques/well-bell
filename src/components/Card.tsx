import { View, type ViewProps } from 'react-native';

import { auraColors, useTheme, withAlpha, type ThemeColors } from '@/theme';

type CardProps = ViewProps & {
  /** glass (padrão): vidro translúcido. Os outros tons também são vidro, alguns com uma luz colorida no canto. */
  tone?:
    | 'glass'
    | keyof Pick<
        ThemeColors,
        'surface' | 'surfaceMuted' | 'accent' | 'primarySoft' | 'secondarySoft'
      >;
  /** Cor de luz (hex) que tinge o vidro por dentro, como nos blocos de cada método. */
  tint?: string;
};

/** Os tons antigos (chapados) agora são vidro, alguns com uma luz da cor do tom. */
const toneTint: Partial<Record<NonNullable<CardProps['tone']>, string>> = {
  primarySoft: auraColors.pink,
  accent: auraColors.peach,
  secondarySoft: auraColors.lilac,
};

export function Card({ tone = 'glass', tint, style, ...rest }: CardProps) {
  const { colors, spacing, radius, scheme } = useTheme();
  const light = tint ?? toneTint[tone];
  return (
    <View
      style={[
        {
          backgroundColor: colors.glass,
          backgroundImage: light
            ? `radial-gradient(circle at 100% 0%, ${withAlpha(light, scheme === 'dark' ? 0.25 : 0.45)} 0%, ${withAlpha(light, 0)} 70%)`
            : undefined,
          borderRadius: radius.xl,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          boxShadow: `0 8px 24px 0 ${colors.glassShadow}`,
          padding: spacing.lg,
          gap: spacing.sm,
        },
        style,
      ]}
      {...rest}
    />
  );
}
