import { Ionicons } from '@expo/vector-icons';
import { TurboModuleRegistry, View } from 'react-native';

import { useTheme } from '@/theme';

const svgReady = TurboModuleRegistry.get('RNSVGSvgViewModule') != null;

// Mesmo cuidado do Glyph: o react-native-svg só é importado se o módulo nativo existir.
const LogoSvg: typeof import('./GlyphSvg').LogoSvg | null = svgReady
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('./GlyphSvg') as typeof import('./GlyphSvg')).LogoSvg
  : null;

/** Cores da marca: tons pastel no céu da noite, tons mais fundos no céu do dia. */
const logoColors = {
  dark: ['#F59CC4', '#C9B0F5', '#FFBE98'],
  light: ['#B4508A', '#7E5BC2', '#C77A55'],
} as const;

type LogoProps = { size?: number };

/** A marca do Well Bell, a Lua-sino. É decorativa: o nome vem sempre escrito ao lado. */
export function Logo({ size = 32 }: LogoProps) {
  const { scheme, colors } = useTheme();
  if (!LogoSvg) {
    return <Ionicons name="moon" size={size * 0.7} color={colors.primary} />;
  }
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LogoSvg size={size} colors={logoColors[scheme]} />
    </View>
  );
}
