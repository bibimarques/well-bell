import type { TextStyle } from 'react-native';

import { fontFamilies } from './fonts';

type TypographyVariant = Pick<
  TextStyle,
  'fontFamily' | 'fontSize' | 'lineHeight' | 'letterSpacing' | 'textTransform'
>;

// Títulos e frases numa serifa leve e grande (Fraunces); interface numa sans limpa (DM Sans).
// O peso vem do arquivo da fonte, por isso não há fontWeight aqui.
export const typography = {
  /** Frase central das telas imersivas (exercícios, boas-vindas). */
  hero: { fontFamily: fontFamilies.serifLight, fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  display: {
    fontFamily: fontFamilies.serifLight,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.6,
  },
  title: { fontFamily: fontFamilies.serifLight, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  heading: { fontFamily: fontFamilies.serif, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  quote: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  subtitle: { fontFamily: fontFamilies.sansSemiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamilies.sans, fontSize: 15, lineHeight: 23 },
  bodySmall: { fontFamily: fontFamilies.sans, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamilies.sans, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  label: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  button: { fontFamily: fontFamilies.sansSemiBold, fontSize: 16, lineHeight: 20 },
} as const satisfies Record<string, TypographyVariant>;
