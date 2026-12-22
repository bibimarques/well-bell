import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { AppText, Button, Screen, TextField } from '@/components';
import { signInWithEmail } from '@/features/auth/api';
import { getAuthErrorKey, isEmailNotConfirmed } from '@/features/auth/errors';
import { enabledSocialProviders } from '@/features/auth/providers';
import { SocialAuthButtons } from '@/features/auth/SocialAuthButtons';
import { isValidEmail } from '@/features/auth/validation';
import { LegalNotice } from '@/features/legal/LegalNotice';
import { fontFamilies, useTheme } from '@/theme';

export default function SignIn() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const trimmedEmail = email.trim();
    setNeedsConfirmation(false);
    if (!isValidEmail(trimmedEmail)) {
      setError(t('auth.validation.invalidEmail'));
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      // Deu certo: o listener de sessão atualiza o estado e o app sai desta tela sozinho.
      await signInWithEmail({ email: trimmedEmail, password });
    } catch (signInError) {
      setError(t(getAuthErrorKey(signInError)));
      setNeedsConfirmation(isEmailNotConfirmed(signInError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll sky>
      <AppText variant="title" style={{ marginTop: spacing.xxl }}>
        {t('auth.signIn.title')}
      </AppText>
      <AppText color="textMuted">{t('auth.signIn.subtitle')}</AppText>

      <TextField
        label={t('auth.fields.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label={t('auth.fields.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      <Pressable
        accessibilityRole="button"
        hitSlop={8}
        onPress={() =>
          router.push({ pathname: '/forgot-password', params: { email: email.trim() } })
        }
        style={{ alignSelf: 'flex-end', marginTop: -spacing.sm }}
      >
        <AppText
          variant="bodySmall"
          color="primary"
          style={{ fontFamily: fontFamilies.sansSemiBold }}
        >
          {t('auth.forgotPassword.link')}
        </AppText>
      </Pressable>

      {error ? <AppText color="error">{error}</AppText> : null}
      {needsConfirmation ? (
        <Button
          title={t('auth.resendConfirmation')}
          variant="secondary"
          onPress={() => router.push({ pathname: '/check-email', params: { email: email.trim() } })}
        />
      ) : null}

      <Button title={t('auth.signIn.submit')} onPress={submit} loading={submitting} />
      <SocialAuthButtons divider="before" />
      {enabledSocialProviders.length > 0 ? <LegalNotice /> : null}
      <Button
        title={t('auth.signIn.noAccount')}
        variant="ghost"
        onPress={() => router.replace('/sign-up')}
      />
    </Screen>
  );
}
