import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { auraColors, defaultAura, withAlpha, type AuraColor } from '@/theme';

/**
 * Cada mancha de luz circula em volta do centro no seu próprio ritmo.
 * `dx`/`dy`: onde fica em repouso (fração do tamanho); `period`: ms de uma volta; `reverse`: sentido.
 */
const lobes = [
  { dx: -0.14, dy: -0.1, size: 1.0, period: 9000, reverse: false },
  { dx: 0.16, dy: -0.06, size: 0.92, period: 11000, reverse: true },
  { dx: 0.02, dy: 0.17, size: 0.96, period: 13000, reverse: false },
  { dx: -0.12, dy: 0.12, size: 0.78, period: 7000, reverse: true },
] as const;

type AuraProps = {
  size: number;
  /** Cores que se misturam (até 4). Sem cores, usa a mistura padrão lilás, rosa e pêssego. */
  colors?: readonly AuraColor[];
  /**
   * idle: a luz pulsa devagar.
   * guided: respira no ritmo de 4 s para inspirar e 4 s para expirar, para acompanhar exercícios.
   */
  breathe?: 'idle' | 'guided';
  /** De 0 a 1: quanto o brilho ao redor está aceso (ex.: progresso do compromisso). */
  glow?: number;
  /** Conteúdo no centro (ex.: um número). */
  children?: ReactNode;
};

/**
 * A aura do Well Bell: luz viva, sem contorno. Manchas de cor se sobrepõem e circulam cada uma no
 * seu ritmo, então a silhueta muda o tempo todo; no centro, um núcleo claro pulsa.
 * É só visual: fica escondida dos leitores de tela, e o texto ao redor diz o que importa.
 */
export function Aura({ size, colors, breathe = 'idle', glow = 0.6, children }: AuraProps) {
  const palette = (colors && colors.length > 0 ? colors : defaultAura)
    .slice(0, lobes.length)
    .map((name) => auraColors[name]);
  // Poucas cores deixam a luz chapada: completa com a mistura padrão.
  while (palette.length < lobes.length) {
    palette.push(auraColors[defaultAura[palette.length % defaultAura.length] ?? 'lilac']);
  }

  const [drift] = useState(() => lobes.map(() => new Animated.Value(0)));
  const [breath] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelled = false;
    const loops: Animated.CompositeAnimation[] = [];

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled || reduceMotion) return;
      lobes.forEach((lobe, index) => {
        const loop = Animated.loop(
          Animated.timing(drift[index], {
            toValue: 1,
            duration: lobe.period,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        );
        loops.push(loop);
        loop.start();
      });
      const half = breathe === 'guided' ? 4000 : 3400;
      const breathLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(breath, {
            toValue: 1,
            duration: half,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(breath, {
            toValue: 0,
            duration: half,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
      loops.push(breathLoop);
      breathLoop.start();
    });

    return () => {
      cancelled = true;
      loops.forEach((loop) => loop.stop());
    };
  }, [breathe, drift, breath]);

  const scale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: breathe === 'guided' ? [0.8, 1.08] : [0.96, 1.04],
  });
  const coreOpacity = breath.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.95] });
  const haloOpacity = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3 + glow * 0.3, 0.45 + glow * 0.45],
  });

  // A luz passa bem das bordas do tamanho pedido; a margem negativa não empurra o layout ao redor.
  const box = size * 1.8;
  const center = box / 2;
  const wander = size * 0.1;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="box-none"
      style={{ width: box, height: box, margin: -(box - size) / 2 }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: haloOpacity,
          transform: [{ scale }],
          backgroundImage: `radial-gradient(circle, ${withAlpha(palette[1], 0.55)} 0%, ${withAlpha(palette[0], 0.22)} 36%, ${withAlpha(palette[0], 0)} 62%)`,
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          inset: 0,
          transform: [{ scale }],
          filter: [{ blur: size / 22 }],
        }}
      >
        {lobes.map((lobe, index) => {
          const lobeSize = size * lobe.size;
          const turn = lobe.reverse ? [0, -1, 0, 1, 0] : [0, 1, 0, -1, 0];
          const translateX = drift[index].interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: turn.map((step) => step * wander),
          });
          const translateY = drift[index].interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: [-wander, 0, wander, 0, -wander],
          });
          const lobeScale = drift[index].interpolate({
            inputRange: [0, 0.33, 0.66, 1],
            outputRange: [1, 1.12, 0.9, 1],
          });
          const color = palette[index];
          return (
            <Animated.View
              key={index}
              style={{
                position: 'absolute',
                left: center + lobe.dx * size - lobeSize / 2,
                top: center + lobe.dy * size - lobeSize / 2,
                width: lobeSize,
                height: lobeSize,
                backgroundImage: `radial-gradient(circle, ${withAlpha(color, 0.95)} 0%, ${withAlpha(color, 0.7)} 28%, ${withAlpha(color, 0)} 70%)`,
                transform: [{ translateX }, { translateY }, { scale: lobeScale }],
              }}
            />
          );
        })}
      </Animated.View>
      {/* Núcleo de luz: deixa o centro claro e luminoso, e o texto legível. */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: center - size * 0.35,
          top: center - size * 0.35,
          width: size * 0.7,
          height: size * 0.7,
          opacity: coreOpacity,
          transform: [{ scale }],
          backgroundImage:
            'radial-gradient(circle, rgba(255, 250, 246, 0.95) 0%, rgba(255, 250, 246, 0.55) 30%, rgba(255, 250, 246, 0) 70%)',
        }}
      />
      {children ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}
        >
          {children}
        </View>
      ) : null}
    </View>
  );
}
