import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  AppText,
  Button,
  IconCircle,
  OptionCard,
  Screen,
  StepIndicator,
  TextField,
} from '@/components';
import {
  lifeAreaAura,
  lifeAreaIcons,
  suggestionIds,
  type LifeArea,
  type SuggestionId,
} from '@/features/onboarding/lifeAreas';
import { ONBOARDING_STEPS } from '@/features/onboarding/steps';
import { useOnboardingStore } from '@/features/onboarding/store';
import {
  isWishLimitError,
  MAX_ACTIVE_WISHES,
  MAX_WISH_LENGTH,
  useCreateWishes,
  type NewWish,
} from '@/features/wishes/api';
import { auraColors, useTheme } from '@/theme';

type SuggestionKey = `${LifeArea}.${SuggestionId}`;

/** Passo 2: até 3 objetivos, escolhidos entre sugestões ou escritos com as palavras da pessoa. */
export default function Goals() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const areas = useOnboardingStore((state) => state.areas);
  const [picked, setPicked] = useState<SuggestionKey[]>([]);
  const [ownTexts, setOwnTexts] = useState<Partial<Record<LifeArea, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const createWishes = useCreateWishes();

  // Se o app reabriu no meio do onboarding, as áreas se perderam: volta ao passo 1.
  if (areas.length === 0) return <Redirect href="/areas" />;

  const goals: NewWish[] = [
    ...picked.map((key) => {
      const [area, id] = key.split('.') as [LifeArea, SuggestionId];
      return { area, text: t(`goals.suggestions.${area}.${id}`) };
    }),
    ...areas.flatMap((area) => {
      const text = ownTexts[area]?.trim();
      return text ? [{ area, text }] : [];
    }),
  ];
  const isFull = goals.length >= MAX_ACTIVE_WISHES;

  const togglePick = (key: SuggestionKey) =>
    setPicked((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  const save = () => {
    if (goals.length === 0) {
      setError(t('goals.errors.empty'));
      return;
    }
    if (goals.length > MAX_ACTIVE_WISHES) {
      setError(t('goals.errors.limit', { max: MAX_ACTIVE_WISHES }));
      return;
    }
    setError(null);
    createWishes.mutate(goals, {
      onSuccess: () => router.replace('/'),
      onError: (mutationError) =>
        setError(
          isWishLimitError(mutationError)
            ? t('goals.errors.limit', { max: MAX_ACTIVE_WISHES })
            : t('common.errorGeneric'),
        ),
    });
  };

  return (
    <Screen
      scroll
      sky
      footer={
        <>
          {error ? (
            <AppText color="error" align="center">
              {error}
            </AppText>
          ) : null}
          <AppText variant="caption" color="textMuted" align="center">
            {t('goals.counter', { count: goals.length, max: MAX_ACTIVE_WISHES })}
          </AppText>
          <Button
            title={t('goals.save')}
            onPress={save}
            loading={createWishes.isPending}
            disabled={goals.length === 0}
          />
          <Button title={t('common.back')} variant="ghost" onPress={() => router.back()} />
        </>
      }
    >
      <StepIndicator current={2} total={ONBOARDING_STEPS} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('goals.title')}</AppText>
        <AppText color="textMuted">{t('goals.subtitle', { max: MAX_ACTIVE_WISHES })}</AppText>
      </View>

      {areas.map((area) => (
        <View key={area} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <IconCircle
              name={lifeAreaIcons[area]}
              size={32}
              tint={auraColors[lifeAreaAura[area]]}
            />
            <AppText variant="heading">{t(`areas.names.${area}`)}</AppText>
          </View>
          {suggestionIds.map((id) => {
            const key: SuggestionKey = `${area}.${id}`;
            const isPicked = picked.includes(key);
            return (
              <OptionCard
                key={key}
                title={t(`goals.suggestions.${area}.${id}`)}
                selected={isPicked}
                disabled={!isPicked && isFull}
                onPress={() => togglePick(key)}
              />
            );
          })}
          <TextField
            label={t('goals.ownLabel')}
            placeholder={t('goals.ownPlaceholder')}
            value={ownTexts[area] ?? ''}
            onChangeText={(text) => setOwnTexts((current) => ({ ...current, [area]: text }))}
            maxLength={MAX_WISH_LENGTH}
            editable={!isFull || !!ownTexts[area]?.trim()}
            multiline
          />
        </View>
      ))}

      <AppText variant="caption" color="textMuted">
        {t('goals.tip')}
      </AppText>
    </Screen>
  );
}
