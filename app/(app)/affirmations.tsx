import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, CloseButton, Button, Card, IconCircle, Screen, TextField } from '@/components';
import {
  isAffirmationLimitError,
  MAX_AFFIRMATION_LENGTH,
  useAddAffirmation,
  useAffirmations,
  useAffirmationText,
  useDeleteAffirmation,
} from '@/features/affirmations/api';
import { libraryKey, libraryNumbers } from '@/features/affirmations/library';
import {
  lifeAreaAura,
  lifeAreaIcons,
  lifeAreas,
  type LifeArea,
} from '@/features/onboarding/lifeAreas';
import { useActiveWishes } from '@/features/wishes/api';
import { auraColors, useTheme } from '@/theme';
import { useUndoableDelete } from '@/store/undo';

/** Afirmações da pessoa + sugestões da biblioteca para as áreas dos objetivos dela. */
export default function Affirmations() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { hidden, scheduleDelete } = useUndoableDelete();
  const saved = (useAffirmations().data ?? []).filter((item) => !hidden.has(item.id));
  const goals = useActiveWishes().data ?? [];
  const toText = useAffirmationText();
  const add = useAddAffirmation();
  const remove = useDeleteAffirmation();
  const [draft, setDraft] = useState('');

  const goalAreas = [...new Set(goals.flatMap((goal) => (goal.area ? [goal.area] : [])))];
  const areas: readonly LifeArea[] = goalAreas.length > 0 ? goalAreas : lifeAreas;
  const savedByKey = new Map(
    saved.flatMap((item) => (item.library_key ? [[item.library_key, item.id]] : [])),
  );

  const addOwn = () => add.mutate({ text: draft }, { onSuccess: () => setDraft('') });

  const error = add.error ?? remove.error;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <CloseButton onPress={close} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('affirmations.title')}</AppText>
        <AppText color="textMuted">{t('affirmations.subtitle')}</AppText>
      </View>

      <AppText variant="heading">{t('affirmations.mine')}</AppText>
      {saved.length === 0 ? (
        <AppText variant="bodySmall" color="textMuted">
          {t('affirmations.empty')}
        </AppText>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {saved.map((item) => {
            const text = toText(item);
            if (!text) return null;
            return (
              <Card
                key={item.id}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
              >
                <AppText variant="quote" style={{ flex: 1, fontSize: 17, lineHeight: 24 }}>
                  {text}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('affirmations.remove')}
                  hitSlop={12}
                  onPress={() =>
                    scheduleDelete({
                      id: item.id,
                      message: t('undo.affirmation'),
                      commit: () => remove.mutate(item.id),
                    })
                  }
                >
                  <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}

      <TextField
        label={t('affirmations.writeLabel')}
        placeholder={t('affirmations.writePlaceholder')}
        value={draft}
        onChangeText={setDraft}
        maxLength={MAX_AFFIRMATION_LENGTH}
        multiline
      />
      <Button
        title={t('affirmations.add')}
        variant="secondary"
        disabled={!draft.trim()}
        loading={add.isPending}
        onPress={addOwn}
      />
      {error ? (
        <AppText color="error">
          {isAffirmationLimitError(error) ? t('affirmations.limit') : t('common.errorGeneric')}
        </AppText>
      ) : null}

      <AppText variant="heading" style={{ marginTop: spacing.md }}>
        {t('affirmations.suggestions')}
      </AppText>
      {areas.map((area) => (
        <View key={area} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <IconCircle
              name={lifeAreaIcons[area]}
              size={32}
              tint={auraColors[lifeAreaAura[area]]}
            />
            <AppText variant="subtitle">{t(`areas.names.${area}`)}</AppText>
          </View>
          {libraryNumbers.map((number) => {
            const key = libraryKey(area, number);
            const savedId = savedByKey.get(key);
            const text = t(`affirmations.library.${area}.${number}`);
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: !!savedId }}
                accessibilityLabel={
                  savedId
                    ? t('affirmations.savedLabel', { text })
                    : t('affirmations.saveLabel', { text })
                }
                onPress={() => (savedId ? remove.mutate(savedId) : add.mutate({ libraryKey: key }))}
              >
                <Card
                  tone={savedId ? 'primarySoft' : 'surface'}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
                >
                  <AppText style={{ flex: 1 }}>{text}</AppText>
                  <Ionicons
                    name={savedId ? 'heart' : 'heart-outline'}
                    size={22}
                    color={colors.primary}
                  />
                </Card>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
