import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { Glyph, isGlyph, type GlyphName } from './Glyph';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

/** Um ícone próprio do Well Bell (Glyph) ou, para controles de interface, um Ionicons. */
export type IconName = GlyphName | IoniconName;

type IconProps = { name: IconName; size: number; color: string };

export function Icon({ name, size, color }: IconProps) {
  if (isGlyph(name)) return <Glyph name={name} size={size} color={color} />;
  return <Ionicons name={name} size={size} color={color} />;
}
