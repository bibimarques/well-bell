import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, OptionCard, Screen, StepIndicator } from '@/components';
import { ONBOARDING_STEPS } from '@/features/onboarding/steps';
import {
  lifeAreaAura,
  lifeAreaIcons,
  lifeAreas,
  MAX_AREAS,
  type LifeArea,
} from '@/features/onboarding/lifeAreas';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useProfile } from '@/features/profile/api';
import { auraColors, useTheme } from '@/theme';

/** Passo 1: em que áreas da vida a pessoa quer focar. */
export default function Areas() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const name = useProfile().data?.name;
  const savedAreas = useOnboardingStore((state) => state.areas);
  const setAreas = useOnboardingStore((state) => state.setAreas);
  const [selected, setSelected] = useState<LifeArea[]>(savedAreas);

  const toggle = (area: LifeArea) =>
    setSelected((current) =>
      current.includes(area) ? current.filter((item) => item !== area) : [...current, area],
    );

  const next = () => {
    setAreas(selected);
    router.push('/goals');
  };

  return (
    <Screen
      scroll
      sky
      footer={
        <Button title={t('common.continue')} onPress={next} disabled={selected.length === 0} />
      }
    >
      <StepIndicator current={1} total={ONBOARDING_STEPS} />
      <View style={{ gap: spacing.xs, marginTop: spacing.xl }}>
        <AppText color="textMuted">
          {name ? t('onboarding.hello', { name }) : t('onboarding.helloNoName')}
        </AppText>
        <AppText variant="title">{t('areas.title')}</AppText>
        <AppText color="textMuted">{t('areas.subtitle', { max: MAX_AREAS })}</AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        {lifeAreas.map((area) => {
          const isSelected = selected.includes(area);
          return (
            <OptionCard
              key={area}
              title={t(`areas.names.${area}`)}
              icon={lifeAreaIcons[area]}
              tint={auraColors[lifeAreaAura[area]]}
              selected={isSelected}
              disabled={!isSelected && selected.length >= MAX_AREAS}
              onPress={() => toggle(area)}
            />
          );
        })}
      </View>
    </Screen>
  );
}
