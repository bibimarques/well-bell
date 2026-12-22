import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { auraColors, useTheme } from '@/theme';

import { AppText } from './AppText';
import { Card } from './Card';
import { IconCircle, type IconName } from './IconCircle';

type LinkRowProps = {
  icon: IconName;
  title: string;
  subtitle?: string;
  /** Cor de luz atrás do ícone (hex). */
  tint?: string;
  /** Sem card próprio: para listas agrupadas num card só, como no Perfil. */
  plain?: boolean;
  onPress: () => void;
};

/** Linha com ícone de luz, título, resumo e seta, que leva para outra tela. */
export function LinkRow({
  icon,
  title,
  subtitle,
  tint = auraColors.lilac,
  plain = false,
  onPress,
}: LinkRowProps) {
  const { colors, spacing } = useTheme();
  const content = (
    <>
      <IconCircle name={icon} size={40} tint={tint} />
      <View style={{ flex: 1 }}>
        <AppText variant="subtitle" style={{ fontSize: 15, lineHeight: 21 }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {plain ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingVertical: spacing.md,
          }}
        >
          {content}
        </View>
      ) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          {content}
        </Card>
      )}
    </Pressable>
  );
}
