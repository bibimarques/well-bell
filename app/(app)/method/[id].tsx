import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Button, Card, IconCircle, Screen } from '@/components';
import {
  findMethod,
  hasExercise,
  methodCategoryAura,
  methodSteps,
} from '@/features/methods/catalog';
import { auraColors, fontFamilies, useTheme } from '@/theme';

const STEP_SIZE = 28;

export default function MethodDetail() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const method = findMethod(id);

  if (!method) return <Redirect href="/methods" />;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/methods'));

  return (
    <Screen
      scroll
      sky
      edges={['top', 'bottom', 'left', 'right']}
      footer={
        hasExercise(method.id) ? (
          <Button
            title={t('methods.startExercise')}
            onPress={() => router.push({ pathname: '/practice/[id]', params: { id: method.id } })}
          />
        ) : method.id === 'visionBoard' ? (
          <Button
            title={t('methods.openVisionBoard')}
            onPress={() => router.push('/vision-board')}
          />
        ) : undefined
      }
    >
      <Pressable
        accessibilityRole="button"
        onPress={goBack}
        hitSlop={12}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xxs,
          alignSelf: 'flex-start',
        }}
      >
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
        <AppText color="primary" style={{ fontFamily: fontFamilies.sansSemiBold }}>
          {t('methods.back')}
        </AppText>
      </Pressable>

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <IconCircle
          name={method.icon}
          size={56}
          tint={auraColors[methodCategoryAura[method.category]]}
        />
        <AppText variant="title">{t(`methods.items.${method.id}.name`)}</AppText>
        <AppText variant="caption" color="primary">
          {t(`methods.categories.${method.category}`)} ·{' '}
          {t('methods.minutes', { count: method.minutes })}
        </AppText>
      </View>

      <Card>
        <AppText variant="label" color="primary">
          {t('methods.aboutTitle')}
        </AppText>
        <AppText>{t(`methods.items.${method.id}.about`)}</AppText>
      </Card>

      <AppText variant="heading" style={{ marginTop: spacing.sm }}>
        {t('methods.stepsTitle')}
      </AppText>
      <View style={{ gap: spacing.md }}>
        {methodSteps.map((step) => (
          <View key={step} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View
              style={{
                width: STEP_SIZE,
                height: STEP_SIZE,
                borderRadius: STEP_SIZE / 2,
                backgroundColor: colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText
                variant="bodySmall"
                color="onPrimarySoft"
                style={{ fontFamily: fontFamilies.sansBold }}
              >
                {step}
              </AppText>
            </View>
            <AppText style={{ flex: 1, paddingTop: 2 }}>
              {t(`methods.items.${method.id}.steps.${step}`)}
            </AppText>
          </View>
        ))}
      </View>

      <Card
        tone="secondarySoft"
        style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm }}
      >
        <Ionicons name="bulb-outline" size={22} color={colors.secondary} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <AppText variant="label" color="secondary">
            {t('methods.tipTitle')}
          </AppText>
          <AppText variant="bodySmall">{t(`methods.items.${method.id}.tip`)}</AppText>
        </View>
      </Card>
    </Screen>
  );
}
