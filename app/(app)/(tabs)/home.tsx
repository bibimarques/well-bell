import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import {
  AppText,
  Aura,
  Button,
  Card,
  IconCircle,
  Logo,
  Screen,
  ThemeToggle,
  type IconName,
} from '@/components';
import { useAffirmationPool } from '@/features/affirmations/api';
import { useHabitChecks, useHabits } from '@/features/habits/api';
import { HabitCard } from '@/features/habits/HabitCard';
import { dayPeriod, pickDailyItem } from '@/features/home/dailyAffirmation';
import { Orbit, type OrbitPlanet } from '@/features/home/Orbit';
import { findMethod, methodCategoryAura } from '@/features/methods/catalog';
import { PhrasesPrompt } from '@/features/notifications/PhrasesPrompt';
import { auraFromAreas, lifeAreaAura } from '@/features/onboarding/lifeAreas';
import { useStreak, useTodayPracticeMethods } from '@/features/practice/api';
import { useProfile } from '@/features/profile/api';
import { parseRoutine } from '@/features/routine/routine';
import { useActiveWishes } from '@/features/wishes/api';
import { auraColors, fontFamilies, onAura, useTheme, type AuraColor } from '@/theme';

/** Atalhos que viram astros enquanto a pessoa ainda não montou a rotina. */
const shortcuts = [
  { key: 'meditate', icon: 'moonBreath', href: '/meditate', aura: 'lilac' },
  { key: 'method', icon: 'constellation', href: '/methods', aura: 'pink' },
  { key: 'journal', icon: 'notebookStar', href: '/journal', aura: 'peach' },
] as const satisfies readonly { key: string; icon: IconName; href: Href; aura: AuraColor }[];

const noDays: ReadonlySet<string> = new Set();

function SectionHeader({ title, onEdit }: { title: string; onEdit?: () => void }) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        marginTop: spacing.lg,
      }}
    >
      <AppText variant="heading">{title}</AppText>
      {onEdit ? (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onEdit}>
          <AppText
            variant="bodySmall"
            color="primary"
            style={{ fontFamily: fontFamilies.sansSemiBold }}
          >
            {t('home.routine.edit')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const { width } = useWindowDimensions();
  const profile = useProfile().data;
  const goals = useActiveWishes().data ?? [];
  const affirmation = pickDailyItem(useAffirmationPool());
  const period = dayPeriod();
  const streak = useStreak();
  const routine = parseRoutine(profile?.routine);
  const doneToday = useTodayPracticeMethods().data;
  const habits = useHabits().data ?? [];
  const habitChecks = useHabitChecks().data;

  // A aura ganha as cores das áreas dos objetivos.
  const aura = auraFromAreas(goals.map((goal) => goal.area));
  const orbitSize = Math.min(width - spacing.xl * 2, 340);
  const today = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  const routinePlanets: OrbitPlanet[] = routine.flatMap((item) => {
    const method = findMethod(item.method);
    if (!method) return [];
    const name = t(`methods.items.${item.method}.name`);
    const lit = doneToday?.has(item.method) ?? false;
    return [
      {
        key: item.method,
        icon: method.icon,
        tint: auraColors[methodCategoryAura[method.category]],
        lit,
        accessibilityLabel: lit ? t('home.routine.doneLabel', { name }) : name,
        onPress: () => router.push({ pathname: '/practice/[id]', params: { id: item.method } }),
      },
    ];
  });
  const planets: OrbitPlanet[] =
    routinePlanets.length > 0
      ? routinePlanets
      : shortcuts.map((shortcut) => ({
          key: shortcut.key,
          icon: shortcut.icon,
          tint: auraColors[shortcut.aura],
          lit: false,
          accessibilityLabel: t(`home.practice.${shortcut.key}`),
          onPress: () => router.navigate(shortcut.href),
        }));
  const litCount = routinePlanets.filter((planet) => planet.lit).length;
  // E brilha mais a cada prática feita hoje.
  const glow = routinePlanets.length > 0 ? 0.3 + (litCount / routinePlanets.length) * 0.7 : 0.6;
  const next = routine.find((item) => !doneToday?.has(item.method));
  const nextMethod = findMethod(next?.method);

  return (
    // Sem `sky`: aqui a Lua (ou o Sol) é o botão de trocar o tema, no cabeçalho.
    <Screen scroll tabs edges={['top', 'left', 'right']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Logo size={28} />
          <AppText variant="heading" style={{ fontFamily: fontFamilies.serifItalic }}>
            {t('app.name')}
          </AppText>
        </View>
        <AppText variant="label" color="textMuted">
          {today}
        </AppText>
        <ThemeToggle />
      </View>

      <AppText variant="display">
        {profile?.name
          ? t(`home.greeting.${period}`, { name: profile.name })
          : t(`home.greetingNoName.${period}`)}
      </AppText>

      <Orbit size={orbitSize} planets={planets} aura={aura} glow={glow}>
        {streak.isLoading ? null : (
          <View style={{ alignItems: 'center' }}>
            <AppText variant="hero" style={{ color: onAura }}>
              {streak.days}
            </AppText>
            <AppText variant="caption" style={{ color: onAura }}>
              {t('home.streak.days', { count: streak.days })}
            </AppText>
          </View>
        )}
      </Orbit>

      <View style={{ alignItems: 'center', gap: spacing.md }}>
        {streak.days > 0 && !streak.practicedToday ? (
          <AppText variant="bodySmall" color="primary" align="center">
            {t('home.streak.keep')}
          </AppText>
        ) : null}
        {routinePlanets.length > 0 ? (
          <AppText variant="label" color="textMuted" align="center">
            {litCount === routinePlanets.length
              ? t('home.orbit.allLit')
              : t('home.orbit.lit', { done: litCount, count: routinePlanets.length })}
          </AppText>
        ) : null}
        {next && nextMethod ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/practice/[id]', params: { id: next.method } })}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              paddingVertical: spacing.sm,
              paddingLeft: spacing.sm,
              paddingRight: spacing.lg,
              borderRadius: radius.pill,
              backgroundColor: colors.glassStrong,
              borderWidth: 1,
              borderColor: colors.glassBorder,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <IconCircle
              name={nextMethod.icon}
              size={40}
              tint={auraColors[methodCategoryAura[nextMethod.category]]}
            />
            <View>
              <AppText variant="caption" color="textMuted">
                {t('home.orbit.next')}
              </AppText>
              <AppText variant="subtitle">
                {t(`methods.items.${next.method}.name`)}
                <AppText variant="bodySmall" color="textMuted">
                  {'  '}
                  {t('methods.minutes', { count: nextMethod.minutes })}
                </AppText>
              </AppText>
            </View>
            <Ionicons name="arrow-forward" size={18} color={colors.text} />
          </Pressable>
        ) : null}
      </View>

      {affirmation ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/affirmations')}
          style={({ pressed }) => ({
            alignItems: 'center',
            gap: spacing.sm,
            paddingVertical: spacing.xl,
            paddingHorizontal: spacing.sm,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <AppText variant="label" color="primary">
            {t('home.affirmation.label')}
          </AppText>
          <AppText variant="quote" align="center" style={{ fontSize: 24, lineHeight: 32 }}>
            {t('home.affirmation.quote', { text: affirmation })}
          </AppText>
        </Pressable>
      ) : null}

      <PhrasesPrompt />

      {routine.length === 0 ? (
        <Card tint={auraColors.pink} style={{ gap: spacing.sm }}>
          <AppText variant="heading">{t('home.routine.emptyTitle')}</AppText>
          <AppText variant="bodySmall" color="textMuted">
            {t('home.orbit.emptyBody')}
          </AppText>
          <Button title={t('home.routine.create')} onPress={() => router.push('/routine')} />
        </Card>
      ) : null}

      {habits.length > 0 ? (
        <>
          <SectionHeader title={t('home.habits.title')} onEdit={() => router.push('/habits')} />
          <View style={{ gap: spacing.sm }}>
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                checkedDays={habitChecks?.get(habit.id) ?? noDays}
              />
            ))}
          </View>
        </>
      ) : null}

      {goals.length > 0 ? (
        <>
          <SectionHeader title={t('home.goals')} onEdit={() => router.push('/settings/goals')} />
          <View>
            {goals.map((goal, index) => (
              <View
                key={goal.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.lg,
                  paddingVertical: spacing.lg,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: colors.border,
                }}
              >
                <Aura size={14} colors={[goal.area ? lifeAreaAura[goal.area] : 'lilac']} glow={1} />
                <AppText variant="quote" style={{ flex: 1, fontSize: 19, lineHeight: 26 }}>
                  {goal.text}
                </AppText>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
