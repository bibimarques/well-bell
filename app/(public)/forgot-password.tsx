import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, IconCircle, Screen, TextField } from '@/components';
import { resetPasswordWithCode, sendPasswordResetCode } from '@/features/auth/api';
import { getAuthErrorKey } from '@/features/auth/errors';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/features/auth/validation';
import { auraColors, fontFamilies } from '@/theme';

const MIN_CODE_LENGTH = 6;
const MAX_CODE_LENGTH = 10;

type FieldErrors = Partial<Record<'email' | 'code' | 'password', string>>;

/** Esqueci minha senha: manda um código por e-mail e, com ele, a pessoa cria a senha nova e entra. */
export default function ForgotPassword() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const send = async (target: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await sendPasswordResetCode(target);
      if (sentTo) setMessage({ text: t('auth.forgotPassword.resent'), isError: false });
      setSentTo(target);
    } catch (error) {
      setMessage({ text: t(getAuthErrorKey(error)), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const submitEmail = () => {
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setFieldErrors({ email: t('auth.validation.invalidEmail') });
      return;
    }
    setFieldErrors({});
    void send(trimmed);
  };

  const submitReset = async () => {
    if (!sentTo) return;
    const errors: FieldErrors = {};
    if (code.length < MIN_CODE_LENGTH) errors.code = t('auth.checkEmail.codeRequired');
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = t('auth.validation.passwordTooShort');
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    setMessage(null);
    try {
      // Deu certo: a sessão abre com a senha nova e o app segue para a Início sozinho.
      await resetPasswordWithCode({ email: sentTo, code, password });
    } catch (error) {
      setMessage({ text: t(getAuthErrorKey(error)), isError: true });
      setBusy(false);
    }
  };

  return (
    <Screen sky scroll contentStyle={{ justifyContent: 'center' }}>
      <IconCircle name="envelope" size={72} tint={auraColors.lilac} />

      {sentTo === null ? (
        <>
          <AppText variant="title">{t('auth.forgotPassword.title')}</AppText>
          <AppText color="textMuted">{t('auth.forgotPassword.intro')}</AppText>
          <TextField
            label={t('auth.fields.email')}
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            onSubmitEditing={submitEmail}
          />
          {message ? (
            <AppText color={message.isError ? 'error' : 'success'}>{message.text}</AppText>
          ) : null}
          <Button title={t('auth.forgotPassword.send')} onPress={submitEmail} loading={busy} />
        </>
      ) : (
        <>
          <AppText variant="title">{t('auth.forgotPassword.sentTitle')}</AppText>
          <AppText color="textMuted">
            {t('auth.forgotPassword.sentBody', { email: sentTo })}
          </AppText>
          <TextField
            label={t('auth.checkEmail.codeLabel')}
            placeholder={t('auth.checkEmail.codePlaceholder')}
            value={code}
            onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, MAX_CODE_LENGTH))}
            error={fieldErrors.code}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={MAX_CODE_LENGTH}
            autoFocus
            style={{ fontFamily: fontFamilies.sansSemiBold, fontSize: 22, letterSpacing: 6 }}
          />
          <TextField
            label={t('auth.forgotPassword.newPassword')}
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
            placeholder={t('auth.passwordHint')}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          {message ? (
            <AppText color={message.isError ? 'error' : 'success'}>{message.text}</AppText>
          ) : null}
          <Button title={t('auth.forgotPassword.save')} onPress={submitReset} loading={busy} />
          <AppText variant="bodySmall" color="textMuted">
            {t('auth.checkEmail.spam')}
          </AppText>
          <Button
            title={t('auth.forgotPassword.resend')}
            variant="secondary"
            onPress={() => void send(sentTo)}
            disabled={busy}
          />
          <Button
            title={t('auth.forgotPassword.changeEmail')}
            variant="ghost"
            onPress={() => {
              setSentTo(null);
              setCode('');
              setMessage(null);
            }}
          />
        </>
      )}

      <Button
        title={t('auth.forgotPassword.backToSignIn')}
        variant="ghost"
        onPress={() => router.replace('/sign-in')}
      />
    </Screen>
  );
}
