import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator } from 'react-native';

import { AppText, Button, Screen } from '@/components';
import { createSessionFromUrl } from '@/features/auth/api';
import { useTheme } from '@/theme';

/** Destino do link de confirmação do e-mail. */
export default function AuthCallback() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const url = Linking.useLinkingURL();
  const [failed, setFailed] = useState(false);
  const handledUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!url || handledUrl.current === url) return;
    handledUrl.current = url;

    createSessionFromUrl(url)
      .then(() => router.replace('/'))
      .catch(() => setFailed(true));
  }, [url]);

  return (
    <Screen contentStyle={{ alignItems: 'center', justifyContent: 'center' }}>
      {failed ? (
        <>
          <AppText align="center">{t('auth.callback.error')}</AppText>
          <Button title={t('auth.checkEmail.backToSignIn')} onPress={() => router.replace('/')} />
        </>
      ) : (
        <>
          <ActivityIndicator color={colors.primary} size="large" />
          <AppText color="textMuted">{t('auth.callback.loading')}</AppText>
        </>
      )}
    </Screen>
  );
}
