import { useSegments } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUndoStore } from '@/store/undo';
import { fontFamilies, useTheme } from '@/theme';

import { AppText } from './AppText';
import { TAB_BAR_SPACE } from './TabBar';

/** Aviso flutuante "Hábito apagado · Desfazer", acima do menu nas abas. */
export function UndoToast() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const pending = useUndoStore((state) => state.pending);
  const undo = useUndoStore((state) => state.undo);
  if (!pending) return null;

  const inTabs = (segments as string[]).includes('(tabs)');
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: (inTabs ? TAB_BAR_SPACE : insets.bottom) + spacing.md,
        alignItems: 'center',
      }}
    >
      <View
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingLeft: spacing.lg,
          paddingRight: spacing.xs,
          minHeight: 52,
          borderRadius: radius.pill,
          backgroundColor: colors.text,
          boxShadow: `0 10px 30px 0 ${colors.glassShadow}`,
        }}
      >
        <AppText variant="bodySmall" style={{ color: colors.background }}>
          {pending.message}
        </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={undo}
          hitSlop={8}
          style={({ pressed }) => ({
            minHeight: 44,
            justifyContent: 'center',
            paddingHorizontal: spacing.md,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <AppText
            variant="bodySmall"
            style={{ color: colors.buttonStart, fontFamily: fontFamilies.sansBold }}
          >
            {t('undo.action')}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}
