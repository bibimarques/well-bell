import type { IconName } from '@/components';
import type { AuraColor } from '@/theme';
import { Constants, type Enums } from '@/lib/database.types';

export type LifeArea = Enums<'life_area'>;

/** Ordem em que as áreas aparecem no onboarding (a mesma do enum no banco). */
export const lifeAreas: readonly LifeArea[] = Constants.public.Enums.life_area;

export const MAX_AREAS = 3;

export const lifeAreaIcons = {
  love: 'heartStar',
  career: 'mountainStar',
  money: 'gem',
  health: 'sprout',
  peace: 'waves',
  self_love: 'flower',
  creativity: 'brushStar',
  relationships: 'linkedRings',
} as const satisfies Record<LifeArea, IconName>;

/** A cor de luz de cada área: os objetivos dão cor à aura da pessoa. */
export const lifeAreaAura = {
  love: 'pink',
  career: 'peach',
  money: 'gold',
  health: 'mint',
  peace: 'sky',
  self_love: 'coral',
  creativity: 'lilac',
  relationships: 'coral',
} as const satisfies Record<LifeArea, AuraColor>;

/** Cores da aura a partir das áreas dos objetivos ativos, sem repetir, na ordem dos objetivos. */
export function auraFromAreas(areas: readonly (LifeArea | null)[]): AuraColor[] {
  const result: AuraColor[] = [];
  for (const area of areas) {
    if (!area) continue;
    const color = lifeAreaAura[area];
    if (!result.includes(color)) result.push(color);
  }
  return result;
}

/** Cada área tem três sugestões de objetivo, já escritas no presente. */
export const suggestionIds = ['one', 'two', 'three'] as const;
export type SuggestionId = (typeof suggestionIds)[number];
