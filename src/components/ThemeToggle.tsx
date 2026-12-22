import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { useThemeStore } from '@/store/theme';
import { auraColors, useTheme, withAlpha } from '@/theme';

const SIZE = 26;

/** A Lua crescente (modo noite) ou o Sol (modo dia), como aparecem no céu. */
export function CelestialBody({ size = SIZE }: { size?: number }) {
  const { colors, scheme } = useTheme();

  if (scheme === 'light') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundImage: `radial-gradient(circle at 38% 34%, ${colors.moon} 0%, ${auraColors.gold} 45%, ${auraColors.peach} 100%)`,
          boxShadow: `0 0 22px 8px ${withAlpha(auraColors.gold, 0.55)}`,
        }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.moon,
        overflow: 'hidden',
        boxShadow: `0 0 22px 6px ${withAlpha(colors.moon, 0.35)}`,
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -size * 0.15,
          left: size * 0.3,
          width: size - 2,
          height: size - 2,
          borderRadius: size / 2,
          backgroundColor: colors.backdropTop,
        }}
      />
    </View>
  );
}

/** Toque na Lua para o dia, no Sol para a noite. A escolha fica guardada no aparelho. */
export function ThemeToggle() {
  const { t } = useTranslation();
  const { scheme } = useTheme();
  const setPreference = useThemeStore((state) => state.setPreference);
  const toLight = scheme === 'dark';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(toLight ? 'theme.toLight' : 'theme.toDark')}
      hitSlop={14}
      onPress={() => setPreference(toLight ? 'light' : 'dark')}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: pressed ? 0.88 : 1 }],
      })}
    >
      <CelestialBody />
    </Pressable>
  );
}
