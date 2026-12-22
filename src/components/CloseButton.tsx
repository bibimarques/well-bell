import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { ThemeToggle } from './ThemeToggle';

type CloseButtonProps = { onPress: () => void };

/** X no canto superior direito das telas que abrem por cima das abas, com a Lua/Sol do tema ao lado. */
export function CloseButton({ onPress }: CloseButtonProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: spacing.sm,
      }}
    >
      <ThemeToggle />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
        onPress={onPress}
        hitSlop={12}
      >
        <Ionicons name="close" size={24} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}
