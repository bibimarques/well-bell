/**
 * Paleta da aura: tons pastel vivos que se misturam na esfera central do app.
 * Iguais no claro e no escuro, porque a aura é luz.
 */
export const auraColors = {
  lilac: '#B9A0F2',
  pink: '#F59CC4',
  peach: '#FFBE98',
  coral: '#FF9E92',
  sky: '#A3C6F7',
  mint: '#9EDDC4',
  gold: '#F7D27E',
} as const;

/** Texto e ícones sobre a aura e os cristais (fundos claros e coloridos, nos dois modos). */
export const onAura = '#3A2B45';

export type AuraColor = keyof typeof auraColors;

/** A mistura de sempre, quando ainda não há objetivos para dar cor à aura. */
export const defaultAura: readonly AuraColor[] = ['lilac', 'pink', 'peach'];

/** Hex (#RRGGBB) com transparência, para os degradês. */
export function withAlpha(hex: string, alpha: number) {
  const value = Math.round(Math.min(Math.max(alpha, 0), 1) * 255);
  return `${hex}${value.toString(16).padStart(2, '0')}`;
}
