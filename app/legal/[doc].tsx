import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, CloseButton, Screen } from '@/components';
import {
  isLegalDoc,
  LEGAL_UPDATED_ON,
  SUPPORT_EMAIL,
  type LegalSection,
} from '@/features/legal/legal';
import { useTheme } from '@/theme';

/** Política de privacidade, termos de uso ou o aviso de bem-estar. Abre com ou sem conta. */
export default function LegalScreen() {
  const { t, i18n } = useTranslation();
  const { spacing } = useTheme();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  if (!isLegalDoc(doc)) return <Redirect href="/" />;

  const email = SUPPORT_EMAIL ?? t('legal.contactFallback');
  const sections = t(`legal.${doc}.sections`, { returnObjects: true, email }) as LegalSection[];
  const updated = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(
    new Date(`${LEGAL_UPDATED_ON}T12:00:00`),
  );

  return (
    <Screen scroll>
      <CloseButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <View style={{ gap: spacing.sm }}>
        <AppText variant="title" accessibilityRole="header">
          {t(`legal.${doc}.title`)}
        </AppText>
        {doc === 'wellbeing' ? null : (
          <AppText variant="caption" color="textMuted">
            {t('legal.updated', { date: updated })}
          </AppText>
        )}
        <AppText color="textMuted">{t(`legal.${doc}.intro`)}</AppText>
      </View>
      {sections.map((section) => (
        <View key={section.title} style={{ gap: spacing.xs }}>
          <AppText variant="subtitle" accessibilityRole="header">
            {section.title}
          </AppText>
          <AppText>{section.body}</AppText>
        </View>
      ))}
    </Screen>
  );
}
