import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, View } from 'react-native';

import { Aura, Icon, type IconName } from '@/components';
import { onAura, useTheme, withAlpha, type AuraColor } from '@/theme';

export type OrbitPlanet = {
  key: string;
  icon: IconName;
  /** Cor de luz do astro (hex). */
  tint: string;
  /** Aceso: a prática já foi feita hoje. */
  lit: boolean;
  /** Nome lido pelo leitor de tela. */
  accessibilityLabel: string;
  onPress: () => void;
};

type OrbitProps = {
  size: number;
  planets: readonly OrbitPlanet[];
  aura: readonly AuraColor[];
  glow: number;
  /** Conteúdo no centro da aura (ex.: o dia do compromisso). */
  children?: ReactNode;
};

const PLANET = 48;
/** A luz de cada astro transborda o espaço de toque. */
const LIGHT = 84;

/**
 * A Início do Well Bell: a aura no centro e as práticas do dia como astros em órbita.
 * Cada astro é uma luz: fraca enquanto a prática não foi feita, e acesa depois. O anel tracejado gira devagar.
 */
export function Orbit({ size, planets, aura, glow, children }: OrbitProps) {
  const { colors } = useTheme();
  const ringSize = size * 0.8;
  const radius = ringSize / 2;
  const center = size / 2;
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled || reduceMotion) return;
      loop = Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 90000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: center - radius,
          top: center - radius,
          width: ringSize,
          height: ringSize,
          borderRadius: radius,
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: withAlpha(colors.text, 0.22),
          transform: [{ rotate }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          inset: 0,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Aura size={size * 0.52} colors={aura} glow={glow}>
          {children}
        </Aura>
      </View>
      {planets.map((planet, index) => {
        // Os astros se espalham por igual no anel, começando no alto.
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / planets.length;
        const x = center + radius * Math.cos(angle) - PLANET / 2;
        const y = center + radius * Math.sin(angle) - PLANET / 2;
        return (
          <Pressable
            key={planet.key}
            accessibilityRole="button"
            accessibilityLabel={planet.accessibilityLabel}
            accessibilityState={{ checked: planet.lit }}
            hitSlop={6}
            onPress={planet.onPress}
            style={({ pressed }) => ({
              position: 'absolute',
              left: x,
              top: y,
              width: PLANET,
              height: PLANET,
              borderRadius: PLANET / 2,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: pressed ? 0.92 : 1 }],
            })}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: LIGHT,
                height: LIGHT,
                borderRadius: LIGHT / 2,
                backgroundImage: planet.lit
                  ? `radial-gradient(circle, rgba(255, 255, 255, 1) 0%, ${withAlpha(planet.tint, 1)} 30%, ${withAlpha(planet.tint, 0.45)} 52%, ${withAlpha(planet.tint, 0)} 72%)`
                  : `radial-gradient(circle, ${withAlpha(planet.tint, 0.3)} 0%, ${withAlpha(planet.tint, 0.1)} 45%, ${withAlpha(planet.tint, 0)} 70%)`,
              }}
            />
            <View style={{ opacity: planet.lit ? 1 : 0.6 }}>
              <Icon name={planet.icon} size={28} color={planet.lit ? onAura : colors.text} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
