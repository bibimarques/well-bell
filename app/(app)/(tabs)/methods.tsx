import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Aura, IconCircle, Screen } from '@/components';
import {
  methodCategories,
  methodCategoryAura,
  methods,
  type MethodCategory,
} from '@/features/methods/catalog';
import { auraColors, useTheme, withAlpha } from '@/theme';

/** Cada tipo de método é uma constelação, com a sua cor de luz. */
function Constellation({ category }: { category: MethodCategory }) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const tint = auraColors[methodCategoryAura[category]];
  const items = methods.filter((method) => method.category === category);

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Aura size={10} colors={[methodCategoryAura[category]]} glow={1} />
        <AppText variant="label" color="textMuted">
          {t(`methods.categories.${category}`)}
        </AppText>
        <View style={{ flex: 1, height: 1, backgroundColor: withAlpha(tint, 0.3) }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {items.map((method) => (
          <Pressable
            key={method.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/method/[id]', params: { id: method.id } })}
            style={({ pressed }) => ({
              width: '47.5%',
              flexGrow: 1,
              gap: spacing.sm,
              padding: spacing.lg,
              borderRadius: radius.xl,
              borderWidth: 1,
              borderColor: withAlpha(tint, 0.35),
              backgroundColor: colors.glass,
              backgroundImage: `radial-gradient(circle at 0% 0%, ${withAlpha(tint, 0.22)} 0%, ${withAlpha(tint, 0)} 65%)`,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <IconCircle name={method.icon} size={48} tint={tint} />
            <AppText variant="heading">{t(`methods.items.${method.id}.name`)}</AppText>
            <AppText variant="bodySmall" color="textMuted" numberOfLines={3}>
              {t(`methods.items.${method.id}.short`)}
            </AppText>
            <AppText variant="caption" color="textMuted">
              {t('methods.minutes', { count: method.minutes })}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function Methods() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();

  return (
    <Screen scroll sky tabs edges={['top', 'left', 'right']}>
      <View style={{ gap: spacing.sm, marginTop: spacing.xxl }}>
        <AppText variant="hero">{t('methods.title')}</AppText>
        <AppText color="textMuted">{t('methods.subtitle')}</AppText>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/habits')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          padding: spacing.lg,
          borderRadius: radius.pill,
          backgroundColor: colors.glassStrong,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <IconCircle name="swap" size={44} tint={auraColors.mint} />
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle">{t('methods.habits.title')}</AppText>
          <AppText variant="bodySmall" color="textMuted">
            {t('methods.habits.subtitle')}
          </AppText>
        </View>
        <Ionicons name="arrow-forward" size={18} color={colors.text} />
      </Pressable>

      <View style={{ gap: spacing.xxl, marginTop: spacing.sm }}>
        {methodCategories.map((category) => (
          <Constellation key={category} category={category} />
        ))}
      </View>
    </Screen>
  );
}
