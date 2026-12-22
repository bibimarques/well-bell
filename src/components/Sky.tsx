import { View } from 'react-native';

import { auraColors, useTheme, withAlpha } from '@/theme';

/** Estrelas fixas (em % da tela) para o céu não mudar a cada render. */
const stars = [
  { x: 9, y: 9, size: 2, alpha: 0.9 },
  { x: 24, y: 4, size: 1.5, alpha: 0.6 },
  { x: 38, y: 13, size: 2, alpha: 0.8 },
  { x: 57, y: 6, size: 1.5, alpha: 0.5 },
  { x: 71, y: 16, size: 2.5, alpha: 0.9 },
  { x: 92, y: 22, size: 1.5, alpha: 0.6 },
  { x: 5, y: 27, size: 1.5, alpha: 0.5 },
  { x: 47, y: 25, size: 1.5, alpha: 0.4 },
  { x: 83, y: 34, size: 2, alpha: 0.6 },
  { x: 15, y: 43, size: 1.5, alpha: 0.4 },
  { x: 63, y: 41, size: 1.5, alpha: 0.35 },
  { x: 94, y: 50, size: 1.5, alpha: 0.35 },
  { x: 30, y: 57, size: 1.5, alpha: 0.3 },
] as const;

/**
 * Fundo das telas: céu do anoitecer, do anil para a ameixa, com estrelas e um brilho rosado no horizonte.
 * Fica atrás do conteúdo (posição absoluta) e não recebe toques.
 */
export function Sky() {
  const { colors, scheme } = useTheme();

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: [
          `radial-gradient(circle at 50% 118%, ${withAlpha(auraColors.peach, 0.45)} 0%, ${withAlpha(auraColors.pink, 0.26)} 16%, ${withAlpha(auraColors.pink, 0)} 36%)`,
          `radial-gradient(circle at 100% 0%, ${withAlpha(auraColors.lilac, 0.18)} 0%, ${withAlpha(auraColors.lilac, 0)} 45%)`,
          `linear-gradient(180deg, ${colors.backdropTop} 0%, ${colors.backdropMiddle} 55%, ${colors.backdropBottom} 100%)`,
        ].join(', '),
      }}
    >
      {/* De dia não há estrelas. */}
      {scheme === 'dark'
        ? stars.map((star) => (
            <View
              key={`${star.x}-${star.y}`}
              style={{
                position: 'absolute',
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
                borderRadius: star.size,
                backgroundColor: colors.star,
                opacity: star.alpha,
              }}
            />
          ))
        : null}
    </View>
  );
}
