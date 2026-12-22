import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Aura, Button, Card, Chip, LinkRow, Screen, TextField } from '@/components';
import { useAffirmations } from '@/features/affirmations/api';
import { signOut } from '@/features/auth/api';
import { useHabits } from '@/features/habits/api';
import { formatDay } from '@/features/journal/dates';
import { auraFromAreas } from '@/features/onboarding/lifeAreas';
import { PhrasesSwitchRow } from '@/features/notifications/PhrasesSwitchRow';
import { useCommitmentProgress, useStreak } from '@/features/practice/api';
import { useProfile, useUpdateProfile } from '@/features/profile/api';
import { parseTimeWindows, timeWindowPresets } from '@/features/profile/timeWindows';
import { parseRoutine } from '@/features/routine/routine';
import { useActiveWishes } from '@/features/wishes/api';
import {
  changeAppLanguage,
  getCurrentLanguage,
  supportedLanguages,
  type AppLanguage,
} from '@/i18n';
import { useSessionStore } from '@/store/session';
import { auraColors, fontFamilies, onAura, useTheme } from '@/theme';

const languageNameKeys = {
  'pt-BR': 'profile.languageNames.pt-BR',
  en: 'profile.languageNames.en',
} as const satisfies Record<AppLanguage, string>;

const MAX_NAME_LENGTH = 80;

export default function Profile() {
  const { t, i18n } = useTranslation();
  const { colors, spacing } = useTheme();
  const email = useSessionStore((state) => state.session?.user.email);
  const profile = useProfile().data;
  const updateProfile = useUpdateProfile();
  const goals = useActiveWishes().data ?? [];
  const goalsCount = goals.length;
  const streak = useStreak();
  const commitment = useCommitmentProgress();
  const affirmationCount = useAffirmations().data?.length ?? 0;
  const habitCount = useHabits().data?.length ?? 0;
  const routineCount = parseRoutine(profile?.routine).length;
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentLanguage = getCurrentLanguage();

  const savedWindows = new Set(parseTimeWindows(profile?.time_windows ?? []).map((w) => w.id));
  const scheduleSummary = timeWindowPresets
    .filter((preset) => savedWindows.has(preset.id))
    .map((preset) => t(`schedule.windows.${preset.id}`))
    .join(', ');

  const selectLanguage = (language: AppLanguage) => {
    void changeAppLanguage(language);
    updateProfile.mutate({ language }, { onError: () => setError(t('common.errorGeneric')) });
  };

  const startEditingName = () => {
    setName(profile?.name ?? '');
    setEditingName(true);
  };

  const saveName = () => {
    setError(null);
    updateProfile.mutate(
      { name: name.trim() || null },
      {
        onSuccess: () => setEditingName(false),
        onError: () => setError(t('common.errorGeneric')),
      },
    );
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setError(null);
    try {
      // Deu certo: o listener limpa a sessão e o app volta para as boas-vindas.
      await signOut();
    } catch {
      setError(t('common.errorGeneric'));
      setSigningOut(false);
    }
  };

  const initial = (profile?.name?.trim()[0] ?? email?.[0] ?? '·').toUpperCase();
  const divider = { height: 1, backgroundColor: colors.border } as const;

  return (
    <Screen scroll sky tabs edges={['top', 'left', 'right']}>
      <AppText variant="hero" style={{ marginTop: spacing.xxl }}>
        {t('profile.title')}
      </AppText>

      {/* A pessoa no centro da própria aura, com as cores dos objetivos. */}
      <View style={{ alignItems: 'center', gap: spacing.md, paddingTop: spacing.lg }}>
        <Aura size={112} colors={auraFromAreas(goals.map((goal) => goal.area))} glow={0.8}>
          <AppText variant="display" style={{ color: onAura }}>
            {initial}
          </AppText>
        </Aura>
        {editingName ? null : (
          <View style={{ alignItems: 'center', gap: spacing.xxs }}>
            <AppText variant="title" align="center">
              {profile?.name || t('profile.noName')}
            </AppText>
            <AppText variant="bodySmall" color="textMuted" align="center">
              {email}
            </AppText>
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={startEditingName}
              style={{ marginTop: spacing.xs }}
            >
              <AppText
                variant="bodySmall"
                color="primary"
                style={{ fontFamily: fontFamilies.sansSemiBold }}
              >
                {t('profile.editName')}
              </AppText>
            </Pressable>
          </View>
        )}
      </View>

      {editingName ? (
        <Card>
          <TextField
            label={t('profile.name')}
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME_LENGTH}
            autoFocus
            autoComplete="name"
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Button
                title={t('common.save')}
                onPress={saveName}
                loading={updateProfile.isPending}
              />
            </View>
            <Button
              title={t('common.cancel')}
              variant="ghost"
              onPress={() => setEditingName(false)}
            />
          </View>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Card tint={auraColors.pink} style={{ flex: 1, gap: spacing.xxs }}>
          <AppText variant="display">{streak.days}</AppText>
          <AppText variant="caption" color="textMuted">
            {t('home.streak.days', { count: streak.days })}
          </AppText>
        </Card>
        <Card tint={auraColors.lilac} style={{ flex: 1, gap: spacing.xxs }}>
          <AppText variant="display">{commitment.total ? commitment.done : '·'}</AppText>
          <AppText variant="caption" color="textMuted">
            {commitment.total
              ? t('profile.stats.commitmentOf', { total: commitment.total })
              : t('profile.stats.noCommitment')}
          </AppText>
        </Card>
      </View>

      <AppText variant="label" color="textMuted" style={{ marginTop: spacing.sm }}>
        {t('profile.practiceSection')}
      </AppText>
      <Card style={{ paddingVertical: spacing.xs, gap: 0 }}>
        <LinkRow
          plain
          icon="shootingStar"
          tint={auraColors.gold}
          title={t('profile.goals.title')}
          subtitle={t('profile.goals.summary', { count: goalsCount })}
          onPress={() => router.push('/settings/goals')}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="moonPhases"
          tint={auraColors.lilac}
          title={t('profile.commitment.title')}
          subtitle={
            profile?.commitment_days && profile.commitment_started_on
              ? t('profile.commitment.summary', {
                  count: profile.commitment_days,
                  date: formatDay(profile.commitment_started_on, i18n.language),
                })
              : undefined
          }
          onPress={() => router.push('/settings/commitment')}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="orbit"
          tint={auraColors.pink}
          title={t('profile.routine.title')}
          subtitle={
            routineCount > 0
              ? t('profile.routine.summary', { count: routineCount })
              : t('profile.routine.empty')
          }
          onPress={() => router.push('/routine')}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="swap"
          tint={auraColors.mint}
          title={t('profile.habits.title')}
          subtitle={t('profile.habits.summary', { count: habitCount })}
          onPress={() => router.push('/habits')}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="quoteStar"
          tint={auraColors.coral}
          title={t('profile.affirmations.title')}
          subtitle={t('profile.affirmations.summary', { count: affirmationCount })}
          onPress={() => router.push('/affirmations')}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="bell"
          tint={auraColors.sky}
          title={t('profile.schedule.title')}
          subtitle={scheduleSummary || undefined}
          onPress={() => router.push('/settings/schedule')}
        />
      </Card>

      <Card style={{ paddingVertical: spacing.xs }}>
        <PhrasesSwitchRow />
      </Card>

      <AppText variant="label" color="textMuted" style={{ marginTop: spacing.sm }}>
        {t('profile.language')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {supportedLanguages.map((language) => (
          <Chip
            key={language}
            label={t(languageNameKeys[language])}
            selected={currentLanguage === language}
            onPress={() => selectLanguage(language)}
          />
        ))}
      </View>

      <AppText variant="label" color="textMuted" style={{ marginTop: spacing.sm }}>
        {t('profile.aboutSection')}
      </AppText>
      <Card style={{ paddingVertical: spacing.xs, gap: 0 }}>
        <LinkRow
          plain
          icon="heartStar"
          tint={auraColors.pink}
          title={t('profile.about.wellbeing')}
          onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'wellbeing' } })}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="shield-checkmark-outline"
          tint={auraColors.sky}
          title={t('profile.about.privacy')}
          onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'privacy' } })}
        />
        <View style={divider} />
        <LinkRow
          plain
          icon="document-text-outline"
          tint={auraColors.lilac}
          title={t('profile.about.terms')}
          onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'terms' } })}
        />
      </Card>

      {error ? <AppText color="error">{error}</AppText> : null}
      <Button
        title={t('profile.signOut')}
        variant="ghost"
        onPress={handleSignOut}
        loading={signingOut}
      />
      <Pressable
        accessibilityRole="button"
        hitSlop={12}
        onPress={() => router.push('/settings/delete-account')}
        style={{ alignSelf: 'center', paddingVertical: spacing.xs }}
      >
        <AppText variant="bodySmall" color="error">
          {t('profile.deleteAccount')}
        </AppText>
      </Pressable>
    </Screen>
  );
}
