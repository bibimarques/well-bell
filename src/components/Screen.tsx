import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { Sky } from './Sky';
import { TAB_BAR_SPACE } from './TabBar';
import { ThemeToggle } from './ThemeToggle';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: ViewStyle;
  /**
   * Mostra a Lua (noite) ou o Sol (dia) no canto de cima, como botão de trocar o tema.
   * Telas com X de fechar não usam: o CloseButton já traz o botão ao lado do X.
   */
  sky?: boolean;
  /** Tela de aba: deixa espaço embaixo para o conteúdo passar por trás do menu flutuante. */
  tabs?: boolean;
  /** Fica fixo embaixo, fora da rolagem (ex.: botão de continuar). */
  footer?: ReactNode;
};

export function Screen({
  children,
  scroll = false,
  edges,
  contentStyle,
  sky = false,
  tabs = false,
  footer,
}: ScreenProps) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const topInset = !edges || edges.includes('top') ? insets.top : 0;
  const inner: ViewStyle = {
    padding: spacing.xl,
    paddingBottom: tabs ? TAB_BAR_SPACE : spacing.xl,
    gap: spacing.lg,
    flexGrow: 1,
  };

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.backdropBottom }}>
      <Sky />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[inner, contentStyle]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[inner, { flex: 1 }, contentStyle]}>{children}</View>
        )}
        {footer ? (
          <View
            style={{
              paddingHorizontal: spacing.xl,
              paddingTop: spacing.md,
              paddingBottom: spacing.lg,
              gap: spacing.sm,
            }}
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {sky ? (
        <View style={{ position: 'absolute', top: topInset + spacing.sm, right: spacing.lg }}>
          <ThemeToggle />
        </View>
      ) : null}
    </SafeAreaView>
  );
}
