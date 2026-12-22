import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, IconCircle, Screen, TextField } from '@/components';
import { resendConfirmationEmail, verifySignUpCode } from '@/features/auth/api';
import { getAuthErrorKey } from '@/features/auth/errors';
import { auraColors, fontFamilies } from '@/theme';

/** O Supabase manda códigos de 6 a 10 dígitos, conforme Authentication → Email OTP Length. */
const MIN_CODE_LENGTH = 6;
const MAX_CODE_LENGTH = 10;

/** Depois do cadastro: a pessoa digita o código do e-mail e já entra, sem link nem navegador. */
export default function CheckEmail() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [codeError, setCodeError] = useState<string | undefined>();
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const confirm = async () => {
    setMessage(null);
    if (code.length < MIN_CODE_LENGTH) {
      setCodeError(t('auth.checkEmail.codeRequired'));
      return;
    }
    setCodeError(undefined);
    setVerifying(true);
    try {
      // Deu certo: a sessão abre e o app segue para o onboarding sozinho.
      await verifySignUpCode(email, code);
    } catch (error) {
      setCodeError(t(getAuthErrorKey(error)));
      setVerifying(false);
    }
  };

  const resend = async () => {
    setSending(true);
    setMessage(null);
    try {
      await resendConfirmationEmail(email);
      setMessage({ text: t('auth.checkEmail.resent'), isError: false });
    } catch (error) {
      setMessage({ text: t(getAuthErrorKey(error)), isError: true });
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen sky scroll contentStyle={{ justifyContent: 'center' }}>
      <IconCircle name="envelope" size={72} tint={auraColors.pink} />
      <AppText variant="title">{t('auth.checkEmail.title')}</AppText>
      <AppText color="textMuted">{t('auth.checkEmail.body', { email })}</AppText>

      <TextField
        label={t('auth.checkEmail.codeLabel')}
        placeholder={t('auth.checkEmail.codePlaceholder')}
        value={code}
        onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, MAX_CODE_LENGTH))}
        error={codeError}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={MAX_CODE_LENGTH}
        autoFocus
        onSubmitEditing={confirm}
        style={{ fontFamily: fontFamilies.sansSemiBold, fontSize: 22, letterSpacing: 6 }}
      />
      <Button
        title={t('auth.checkEmail.confirm')}
        onPress={confirm}
        loading={verifying}
        disabled={!email}
      />

      <AppText variant="bodySmall" color="textMuted">
        {t('auth.checkEmail.spam')}
      </AppText>
      {message ? (
        <AppText color={message.isError ? 'error' : 'success'}>{message.text}</AppText>
      ) : null}
      <Button
        title={t('auth.checkEmail.resend')}
        variant="secondary"
        onPress={resend}
        loading={sending}
        disabled={!email}
      />
      <Button
        title={t('auth.checkEmail.backToSignIn')}
        variant="ghost"
        onPress={() => router.replace('/sign-in')}
      />
    </Screen>
  );
}
