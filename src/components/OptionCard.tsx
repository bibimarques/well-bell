import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { auraColors, useTheme, withAlpha } from '@/theme';

import { AppText } from './AppText';
import { IconCircle, type IconName } from './IconCircle';

type OptionCardProps = {
  title: string;
  description?: string;
  icon?: IconName;
  /** Cor de luz atrás do ícone e no vidro quando marcado (hex). */
  tint?: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
};

/** Card de vidro que pode ser marcado: usado nas escolhas do onboarding. */
export function OptionCard({
  title,
  description,
  icon,
  tint = auraColors.pink,
  selected,
  onPress,
  disabled = false,
}: OptionCardProps) {
  const { colors, spacing, radius, scheme } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: selected ? withAlpha(colors.primary, 0.5) : colors.glassBorder,
        backgroundColor: colors.glass,
        backgroundImage: selected
          ? `radial-gradient(circle at 0% 50%, ${withAlpha(tint, scheme === 'dark' ? 0.3 : 0.5)} 0%, ${withAlpha(tint, 0)} 70%)`
          : undefined,
        boxShadow: `0 6px 18px 0 ${colors.glassShadow}`,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
      })}
    >
      {icon ? <IconCircle name={icon} size={40} tint={tint} /> : null}
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <AppText variant="subtitle" style={{ fontSize: 15, lineHeight: 21 }}>
          {title}
        </AppText>
        {description ? (
          <AppText variant="bodySmall" color="textMuted">
            {description}
          </AppText>
        ) : null}
      </View>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: selected ? 0 : 1.5,
          borderColor: withAlpha(colors.text, 0.25),
          backgroundImage: selected
            ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
            : undefined,
        }}
      >
        {selected ? <Ionicons name="checkmark" size={15} color={colors.onButton} /> : null}
      </View>
    </Pressable>
  );
}
