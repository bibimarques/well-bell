import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import {
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
} from '@expo-google-fonts/fraunces';

/** Nomes das fontes, como são registradas no carregamento (app/_layout.tsx). */
export const fontFamilies = {
  /** Serifa leve para títulos grandes e frases de destaque. */
  serifLight: 'Fraunces_300Light',
  serif: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_300Light_Italic',
  sans: 'DMSans_400Regular',
  sansSemiBold: 'DMSans_500Medium',
  sansBold: 'DMSans_600SemiBold',
} as const;

/** Arquivos das fontes, para o useFonts do expo-font. */
export const fontAssets = {
  [fontFamilies.serifLight]: Fraunces_300Light,
  [fontFamilies.serif]: Fraunces_400Regular,
  [fontFamilies.serifItalic]: Fraunces_300Light_Italic,
  [fontFamilies.sans]: DMSans_400Regular,
  [fontFamilies.sansSemiBold]: DMSans_500Medium,
  [fontFamilies.sansBold]: DMSans_600SemiBold,
};
