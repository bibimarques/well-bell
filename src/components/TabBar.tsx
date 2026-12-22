import type { BottomTabBarProps } from 'expo-router/tabs';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { AppText } from './AppText';
import { Glyph, type GlyphName } from './Glyph';

type TabMeta = {
  label: 'home' | 'methods' | 'meditate' | 'journal' | 'profile';
  icon: GlyphName;
};

const tabs: Record<string, TabMeta> = {
  home: { label: 'home', icon: 'orbit' },
  methods: { label: 'methods', icon: 'constellation' },
  meditate: { label: 'meditate', icon: 'moonBreath' },
  journal: { label: 'journal', icon: 'notebookStar' },
  profile: { label: 'profile', icon: 'personHalo' },
};

const ITEM_HEIGHT = 48;

/** Espaço que as telas das abas deixam embaixo para o conteúdo rolar por trás do menu flutuante. */
export const TAB_BAR_SPACE = 112;

/**
 * Menu de baixo: uma pílula de vidro transparente que flutua sobre o conteúdo.
 * Os itens são só ícones; o ativo vira uma cápsula em degradê pastel com o nome da aba.
 */
export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: Math.max(insets.bottom, spacing.md) + spacing.xs,
        alignItems: 'center',
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xxs,
          padding: spacing.xs + 2,
          borderRadius: radius.pill,
          backgroundColor: colors.glassClear,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          boxShadow: `0 12px 32px -8px ${colors.glassShadow}`,
        }}
      >
        {state.routes.map((route, index) => {
          const meta = tabs[route.name];
          if (!meta) return null;
          const focused = state.index === index;
          const label = t(`tabs.${meta.label}`);
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              hitSlop={4}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={({ pressed }) => ({
                height: ITEM_HEIGHT,
                minWidth: ITEM_HEIGHT,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.xs,
                paddingHorizontal: focused ? spacing.lg : spacing.sm,
                borderRadius: radius.pill,
                backgroundColor: focused ? colors.buttonStart : 'transparent',
                backgroundImage: focused
                  ? `linear-gradient(110deg, ${colors.buttonStart} 0%, ${colors.buttonEnd} 100%)`
                  : undefined,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Glyph name={meta.icon} size={26} color={focused ? colors.onButton : colors.text} />
              {focused ? (
                <AppText variant="bodySmall" numberOfLines={1} style={{ color: colors.onButton }}>
                  {label}
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
