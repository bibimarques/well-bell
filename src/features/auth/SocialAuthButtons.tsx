import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText, type IconName } from '@/components';
import { useTheme } from '@/theme';

import { signInWithProvider } from './api';
import { enabledSocialProviders, type SocialProviderId } from './providers';

const providerUi = {
  apple: { labelKey: 'auth.social.apple', icon: 'logo-apple' },
  google: { labelKey: 'auth.social.google', icon: 'logo-google' },
} as const satisfies Record<SocialProviderId, { labelKey: string; icon: IconName }>;

/**
 * Botões "Continuar com…" dos provedores ligados em providers.ts. Não mostra nada se nenhum estiver ligado.
 * Deu certo: o listener de sessão atualiza o estado e o app sai da tela sozinho.
 */
export function SocialAuthButtons({ divider = 'none' }: { divider?: 'none' | 'before' | 'after' }) {
  const { t } = useTranslation();
  const { colors, spacing, radius, typography } = useTheme();
  const [pending, setPending] = useState<SocialProviderId | null>(null);
  const [failed, setFailed] = useState(false);

  if (enabledSocialProviders.length === 0) return null;

  const signIn = async (provider: SocialProviderId) => {
    setFailed(false);
    setPending(provider);
    try {
      await signInWithProvider(provider);
    } catch {
      setFailed(true);
    } finally {
      setPending(null);
    }
  };

  const orLine = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      <AppText variant="caption" color="textMuted">
        {t('auth.social.or')}
      </AppText>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
    </View>
  );

  return (
    <View style={{ gap: spacing.sm }}>
      {divider === 'before' ? orLine : null}
      {enabledSocialProviders.map((provider) => {
        const ui = providerUi[provider.id];
        const busy = pending === provider.id;
        return (
          <Pressable
            key={provider.id}
            accessibilityRole="button"
            accessibilityState={{ disabled: pending !== null, busy }}
            disabled={pending !== null}
            onPress={() => signIn(provider.id)}
            style={({ pressed }) => ({
              minHeight: 52,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing.sm,
              paddingHorizontal: spacing.xl,
              borderRadius: radius.pill,
              backgroundColor: colors.glassStrong,
              borderWidth: 1,
              borderColor: colors.glassBorder,
              boxShadow: `0 6px 18px 0 ${colors.glassShadow}`,
              opacity: pending !== null && !busy ? 0.5 : pressed ? 0.8 : 1,
            })}
          >
            {busy ? (
              <ActivityIndicator color={colors.text} />
            ) : (
              <>
                <Ionicons name={ui.icon} size={18} color={colors.text} />
                <AppText style={[typography.button, { color: colors.text }]}>
                  {t(ui.labelKey)}
                </AppText>
              </>
            )}
          </Pressable>
        );
      })}
      {failed ? (
        <AppText variant="bodySmall" color="error" align="center">
          {t('auth.social.error')}
        </AppText>
      ) : null}
      {divider === 'after' ? orLine : null}
    </View>
  );
}
