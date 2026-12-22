import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, useWindowDimensions, View } from 'react-native';

import { AppText, Aura, Button, Logo, Screen } from '@/components';
import { enabledSocialProviders } from '@/features/auth/providers';
import { SocialAuthButtons } from '@/features/auth/SocialAuthButtons';
import { LegalNotice } from '@/features/legal/LegalNotice';
import { fontFamilies, useTheme, type AuraColor, withAlpha } from '@/theme';

const slides = [
  {
    id: 'one',
    titleKey: 'welcome.slides.one.title',
    bodyKey: 'welcome.slides.one.body',
    aura: ['lilac', 'pink', 'peach'],
  },
  {
    id: 'two',
    titleKey: 'welcome.slides.two.title',
    bodyKey: 'welcome.slides.two.body',
    aura: ['peach', 'coral', 'gold'],
  },
  {
    id: 'three',
    titleKey: 'welcome.slides.three.title',
    bodyKey: 'welcome.slides.three.body',
    aura: ['sky', 'lilac', 'pink'],
  },
] as const satisfies readonly {
  id: string;
  titleKey: string;
  bodyKey: string;
  aura: readonly AuraColor[];
}[];

export default function Welcome() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return (
    <Screen sky contentStyle={{ paddingHorizontal: 0 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.xl,
          marginTop: spacing.md,
        }}
      >
        <Logo size={36} />
        <AppText variant="heading" style={{ fontFamily: fontFamilies.serifItalic }}>
          {t('app.name')}
        </AppText>
      </View>
      <FlatList
        data={slides}
        style={{ flex: 1 }}
        keyExtractor={(slide) => slide.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) =>
          setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item, index: slideIndex }) => (
          <View
            accessibilityLabel={t('welcome.slideLabel', {
              current: slideIndex + 1,
              total: slides.length,
            })}
            style={{
              width,
              paddingHorizontal: spacing.xl,
              justifyContent: 'center',
              gap: spacing.lg,
            }}
          >
            <View style={{ alignSelf: 'center', marginBottom: spacing.xl }}>
              <Aura size={150} colors={item.aura} />
            </View>
            <AppText variant="display" align="center">
              {t(item.titleKey)}
            </AppText>
            <AppText color="textMuted" align="center">
              {t(item.bodyKey)}
            </AppText>
          </View>
        )}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.sm }}>
        {slides.map((slide, slideIndex) => (
          <View
            key={slide.id}
            style={{
              width: slideIndex === index ? 24 : 8,
              height: 8,
              borderRadius: radius.pill,
              backgroundColor: slideIndex === index ? colors.primary : withAlpha(colors.text, 0.2),
            }}
          />
        ))}
      </View>

      <View style={{ gap: spacing.sm, paddingHorizontal: spacing.xl }}>
        <SocialAuthButtons divider="after" />
        <Button title={t('welcome.createAccount')} onPress={() => router.push('/sign-up')} />
        <Button
          title={t('welcome.haveAccount')}
          variant="ghost"
          onPress={() => router.push('/sign-in')}
        />
        {/* O login social também cria conta: o aviso dos termos aparece junto. */}
        {enabledSocialProviders.length > 0 ? <LegalNotice /> : null}
      </View>
    </Screen>
  );
}
