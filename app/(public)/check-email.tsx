import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, IconCircle, Screen } from '@/components';
import { resendConfirmationEmail } from '@/features/auth/api';
import { getAuthErrorKey } from '@/features/auth/errors';
import { auraColors } from '@/theme';

export default function CheckEmail() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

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
    <Screen sky contentStyle={{ justifyContent: 'center' }}>
      <IconCircle name="envelope" size={72} tint={auraColors.pink} />
      <AppText variant="title">{t('auth.checkEmail.title')}</AppText>
      <AppText color="textMuted">{t('auth.checkEmail.body', { email })}</AppText>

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
