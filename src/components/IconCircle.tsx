import { View } from 'react-native';

import { onAura, useTheme, withAlpha } from '@/theme';

import { Icon, type IconName } from './Icon';

export type { IconName } from './Icon';

type IconCircleProps = {
  name: IconName;
  size?: number;
  /** Ativo: fundo rosa e ícone claro. Inativo: fundo rosa claro e ícone rosa. */
  active?: boolean;
  /** Cor de luz (hex): vira uma luz difusa dessa cor, de forma solta como a aura, com o ícone por cima. */
  tint?: string;
};

/** Ícone dentro de um círculo, ou de uma luz colorida quando tem `tint`. */
export function IconCircle({ name, size = 44, active = false, tint }: IconCircleProps) {
  const { colors } = useTheme();

  if (tint && !active) {
    // A luz fica no espaço do ícone, só um pouco maior, para não invadir o card.
    const glow = size * 1.1;
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: glow,
            height: glow,
            borderTopLeftRadius: glow * 0.44,
            borderTopRightRadius: glow * 0.56,
            borderBottomRightRadius: glow * 0.52,
            borderBottomLeftRadius: glow * 0.48,
            backgroundImage: `radial-gradient(circle at 46% 54%, ${withAlpha(tint, 0.75)} 0%, ${withAlpha(tint, 0.35)} 45%, ${withAlpha(tint, 0)} 70%), radial-gradient(circle at 64% 34%, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0) 30%)`,
          }}
        />
        <Icon name={name} size={Math.round(size * 0.66)} color={onAura} />
      </View>
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: active ? colors.primary : colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon
        name={name}
        size={Math.round(size * 0.5)}
        color={active ? colors.onPrimary : colors.primary}
      />
    </View>
  );
}
