import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen, TextField } from '@/components';
import { signUpWithEmail } from '@/features/auth/api';
import { getAuthErrorKey } from '@/features/auth/errors';
import { SocialAuthButtons } from '@/features/auth/SocialAuthButtons';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/features/auth/validation';
import { LegalNotice } from '@/features/legal/LegalNotice';
import { useTheme } from '@/theme';

type FieldErrors = Partial<Record<'name' | 'email' | 'password', string>>;

export default function SignUp() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const trimmedEmail = email.trim();
    const errors: FieldErrors = {};
    if (!name.trim()) errors.name = t('auth.validation.nameRequired');
    if (!isValidEmail(trimmedEmail)) errors.email = t('auth.validation.invalidEmail');
    if (password.length < MIN_PASSWORD_LENGTH)
      errors.password = t('auth.validation.passwordTooShort');
    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const { session } = await signUpWithEmail({
        name: name.trim(),
        email: trimmedEmail,
        password,
      });
      // Com a confirmação de e-mail ligada, não vem sessão: a pessoa precisa abrir o link.
      if (!session) router.replace({ pathname: '/check-email', params: { email: trimmedEmail } });
    } catch (error) {
      setFormError(t(getAuthErrorKey(error)));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll sky>
      <AppText variant="title" style={{ marginTop: spacing.xxl }}>
        {t('auth.signUp.title')}
      </AppText>
      <AppText color="textMuted">{t('auth.signUp.subtitle')}</AppText>

      <TextField
        label={t('auth.fields.name')}
        value={name}
        onChangeText={setName}
        error={fieldErrors.name}
        autoComplete="name"
        textContentType="name"
        maxLength={80}
      />
      <TextField
        label={t('auth.fields.email')}
        value={email}
        onChangeText={setEmail}
        error={fieldErrors.email}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label={t('auth.fields.password')}
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
        placeholder={t('auth.passwordHint')}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />

      {formError ? <AppText color="error">{formError}</AppText> : null}

      <Button title={t('auth.signUp.submit')} onPress={submit} loading={submitting} />
      <LegalNotice />
      <SocialAuthButtons divider="before" />
      <Button
        title={t('auth.signUp.haveAccount')}
        variant="ghost"
        onPress={() => router.replace('/sign-in')}
      />
    </Screen>
  );
}
