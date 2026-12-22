import { useColorScheme } from 'react-native';

import { useThemeStore } from '@/store/theme';

import { colors, type ColorScheme, type ThemeColors } from './colors';
import { fontAssets, fontFamilies } from './fonts';
import { radius, spacing } from './spacing';
import { typography } from './typography';

export type Theme = {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

function buildTheme(scheme: ColorScheme): Theme {
  return { scheme, colors: colors[scheme], spacing, radius, typography };
}

export const themes: Record<ColorScheme, Theme> = {
  light: buildTheme('light'),
  dark: buildTheme('dark'),
};

/** Tema atual: o que a pessoa escolheu na Início ou, sem escolha, o modo claro/escuro do aparelho. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const scheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  return themes[scheme];
}

export { auraColors, defaultAura, onAura, withAlpha, type AuraColor } from './aura';
export { colors, fontAssets, fontFamilies, radius, spacing, typography };
export type { ColorScheme, ThemeColors };
