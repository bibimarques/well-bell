import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  Chip,
  CloseButton,
  IconCircle,
  Screen,
  TextField,
} from '@/components';
import {
  lifeAreaAura,
  lifeAreaIcons,
  lifeAreas,
  type LifeArea,
} from '@/features/onboarding/lifeAreas';
import {
  isWishLimitError,
  MAX_ACTIVE_WISHES,
  MAX_REFLECTION_LENGTH,
  MAX_WISH_LENGTH,
  useActiveWishes,
  useCreateWishes,
  useDeleteWish,
  useManifestedWishes,
  useSetWishStatus,
} from '@/features/wishes/api';
import { GoalPlan } from '@/features/wishes/GoalPlan';
import { auraColors, useTheme } from '@/theme';

/** Gerenciar objetivos: adicionar, apagar e marcar como realizado. Sempre fica pelo menos um ativo. */
export default function GoalsSettings() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const active = useActiveWishes().data ?? [];
  const manifested = useManifestedWishes().data ?? [];
  const create = useCreateWishes();
  const setStatus = useSetWishStatus();
  const remove = useDeleteWish();
  const [area, setArea] = useState<LifeArea | null>(null);
  const [text, setText] = useState('');
  /** Objetivo sendo marcado como realizado: abre a reflexão antes de confirmar. */
  const [manifestingId, setManifestingId] = useState<string | null>(null);
  const [reflection, setReflection] = useState('');
  const [justManifested, setJustManifested] = useState(false);

  const isLast = active.length <= 1;
  const isFull = active.length >= MAX_ACTIVE_WISHES;
  const error = create.error ?? setStatus.error ?? remove.error;

  const addGoal = () =>
    create.mutate([{ text: text.trim(), area }], {
      onSuccess: () => {
        setText('');
        setArea(null);
      },
    });

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <CloseButton onPress={() => router.back()} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('goalsSettings.title')}</AppText>
        <AppText color="textMuted">
          {t('goalsSettings.subtitle', { max: MAX_ACTIVE_WISHES })}
        </AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        {active.map((goal) => (
          <Card key={goal.id} style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <IconCircle
                name={goal.area ? lifeAreaIcons[goal.area] : 'shootingStar'}
                size={36}
                tint={auraColors[goal.area ? lifeAreaAura[goal.area] : 'gold']}
              />
              <AppText style={{ flex: 1 }}>{goal.text}</AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('goalsSettings.delete')}
                accessibilityState={{ disabled: isLast }}
                disabled={isLast || remove.isPending}
                hitSlop={12}
                onPress={() => remove.mutate(goal.id)}
                style={{ opacity: isLast ? 0.4 : 1 }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
              </Pressable>
            </View>
            <GoalPlan goal={goal} />
            {manifestingId === goal.id ? (
              <View style={{ gap: spacing.md }}>
                <AppText variant="subtitle">{t('goalsSettings.reflection.title')}</AppText>
                <TextField
                  label={t('goalsSettings.reflection.label')}
                  placeholder={t('goalsSettings.reflection.placeholder')}
                  value={reflection}
                  onChangeText={setReflection}
                  maxLength={MAX_REFLECTION_LENGTH}
                  multiline
                />
                <Button
                  title={t('goalsSettings.reflection.confirm')}
                  loading={setStatus.isPending}
                  onPress={() =>
                    setStatus.mutate(
                      { id: goal.id, status: 'manifested', reflection },
                      {
                        onSuccess: () => {
                          setManifestingId(null);
                          setJustManifested(true);
                        },
                      },
                    )
                  }
                />
                <Button
                  title={t('goalPlan.cancel')}
                  variant="ghost"
                  onPress={() => setManifestingId(null)}
                />
              </View>
            ) : (
              <Button
                title={t('goalsSettings.manifest')}
                variant="secondary"
                disabled={isLast}
                onPress={() => {
                  setReflection('');
                  setManifestingId(goal.id);
                }}
              />
            )}
          </Card>
        ))}
      </View>
      {isLast ? (
        <AppText variant="caption" color="textMuted">
          {t('goalsSettings.keepOne')}
        </AppText>
      ) : null}

      {justManifested ? (
        <Card tone="primarySoft" style={{ gap: spacing.xs }}>
          <AppText variant="subtitle">{t('goalsSettings.nextCycle.title')}</AppText>
          <AppText variant="bodySmall">{t('goalsSettings.nextCycle.body')}</AppText>
        </Card>
      ) : null}

      {!isFull ? (
        <Card style={{ gap: spacing.md }}>
          <AppText variant="subtitle">{t('goalsSettings.addTitle')}</AppText>
          <AppText variant="label" color="primary">
            {t('goalsSettings.areaLabel')}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
            {lifeAreas.map((item) => (
              <Chip
                key={item}
                label={t(`areas.names.${item}`)}
                selected={area === item}
                onPress={() => setArea(area === item ? null : item)}
              />
            ))}
          </View>
          <TextField
            label={t('goalsSettings.textLabel')}
            placeholder={t('goalsSettings.placeholder')}
            value={text}
            onChangeText={setText}
            maxLength={MAX_WISH_LENGTH}
          />
          <Button
            title={t('goalsSettings.add')}
            disabled={!text.trim()}
            loading={create.isPending}
            onPress={addGoal}
          />
        </Card>
      ) : (
        <AppText variant="caption" color="textMuted">
          {t('goalsSettings.full', { max: MAX_ACTIVE_WISHES })}
        </AppText>
      )}

      {error ? (
        <AppText color="error">
          {isWishLimitError(error)
            ? t('goalsSettings.full', { max: MAX_ACTIVE_WISHES })
            : t('common.errorGeneric')}
        </AppText>
      ) : null}

      {manifested.length > 0 ? (
        <>
          <AppText variant="heading" style={{ marginTop: spacing.md }}>
            {t('goalsSettings.manifestedTitle')}
          </AppText>
          {manifested.map((goal) => (
            <Card
              key={goal.id}
              tone="primarySoft"
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
            >
              <IconCircle name="shootingStar" size={36} tint={auraColors.gold} />
              <View style={{ flex: 1, gap: spacing.xs }}>
                <AppText>{goal.text}</AppText>
                {goal.reflection ? (
                  <AppText variant="bodySmall" color="textMuted">
                    {goal.reflection}
                  </AppText>
                ) : null}
              </View>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}
