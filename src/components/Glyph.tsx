import { Ionicons } from '@expo/vector-icons';
import { TurboModuleRegistry, View } from 'react-native';

import { fontFamilies } from '@/theme';

import { AppText } from './AppText';
import type { SvgGlyphName } from './GlyphSvg';

/** O módulo nativo do SVG só existe depois do rebuild; até lá, os ícones caem para os equivalentes do Ionicons. */
const svgReady = TurboModuleRegistry.get('RNSVGSvgViewModule') != null;

// Import só se o módulo existir: o react-native-svg quebra já ao ser importado sem ele.
const GlyphSvg: typeof import('./GlyphSvg').GlyphSvg | null = svgReady
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('./GlyphSvg') as typeof import('./GlyphSvg')).GlyphSvg
  : null;

const fallback = {
  orbit: 'planet-outline',
  constellation: 'sparkles-outline',
  moonBreath: 'moon-outline',
  notebookStar: 'book-outline',
  personHalo: 'person-outline',
  quill: 'document-text-outline',
  heartStar: 'heart-outline',
  eyeStar: 'eye-outline',
  photos: 'images-outline',
  mirror: 'chatbubble-ellipses-outline',
  moonHorizon: 'cloudy-night-outline',
  swap: 'repeat-outline',
  laurel: 'trophy-outline',
  shootingStar: 'star-outline',
  moonPhases: 'moon-outline',
  quoteStar: 'chatbubble-ellipses-outline',
  bell: 'notifications-outline',
  envelope: 'mail-outline',
  mountainStar: 'briefcase-outline',
  gem: 'diamond-outline',
  sprout: 'leaf-outline',
  waves: 'water-outline',
  flower: 'flower-outline',
  brushStar: 'color-palette-outline',
  linkedRings: 'people-outline',
  sunrise: 'sunny-outline',
  sun: 'sunny-outline',
  sunCloud: 'partly-sunny-outline',
} as const satisfies Record<SvgGlyphName, React.ComponentProps<typeof Ionicons>['name']>;

/** Os ícones próprios do Well Bell, mais o "369", que é escrito na Fraunces. */
export type GlyphName = SvgGlyphName | 'n369';

export function isGlyph(name: string): name is GlyphName {
  return name === 'n369' || name in fallback;
}

type GlyphProps = { name: GlyphName; size?: number; color: string };

/** Ícone do Well Bell: traço fino como a Fraunces, com temas de céu e ritual. */
export function Glyph({ name, size = 24, color }: GlyphProps) {
  if (name === 'n369') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <AppText
          style={{
            fontFamily: fontFamilies.serifItalic,
            fontSize: size * 0.42,
            lineHeight: size * 0.5,
            color,
          }}
        >
          369
        </AppText>
      </View>
    );
  }
  if (!GlyphSvg) return <Ionicons name={fallback[name]} size={size * 0.8} color={color} />;
  return <GlyphSvg name={name} size={size} color={color} />;
}
