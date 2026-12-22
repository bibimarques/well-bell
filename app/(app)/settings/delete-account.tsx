import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { AppText, Button, Card, CloseButton, Screen } from '@/components';
import { deleteAccount } from '@/features/auth/api';
import { useSessionStore } from '@/store/session';
import { useTheme } from '@/theme';

/** Exclusão da conta dentro do app (exigida pelas lojas). Pede confirmação antes de apagar. */
export default function DeleteAccount() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const userId = useSessionStore((state) => state.session?.user.id);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(false);

  const run = async () => {
    if (!userId) return;
    setDeleting(true);
    setError(false);
    try {
      // Deu certo: a sessão é apagada e o app volta para as boas-vindas sozinho.
      await deleteAccount(userId);
    } catch {
      setError(true);
      setDeleting(false);
    }
  };

  const confirm = () =>
    Alert.alert(t('deleteAccount.confirmTitle'), t('deleteAccount.confirmMessage'), [
      { text: t('deleteAccount.cancel'), style: 'cancel' },
      { text: t('deleteAccount.confirm'), style: 'destructive', onPress: () => void run() },
    ]);

  return (
    <Screen scroll>
      <CloseButton onPress={() => router.back()} />
      <View style={{ gap: spacing.sm }}>
        <AppText variant="title" accessibilityRole="header">
          {t('deleteAccount.title')}
        </AppText>
        <AppText color="textMuted">{t('deleteAccount.intro')}</AppText>
      </View>
      <Card style={{ gap: spacing.xs }}>
        <AppText variant="label" color="textMuted">
          {t('deleteAccount.whatGoes')}
        </AppText>
        <AppText>{t('deleteAccount.items')}</AppText>
      </Card>
      {error ? <AppText color="error">{t('deleteAccount.error')}</AppText> : null}
      <Button
        title={t('deleteAccount.submit')}
        variant="danger"
        onPress={confirm}
        loading={deleting}
      />
      <Button title={t('deleteAccount.cancel')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
