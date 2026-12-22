import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { auraColors, useTheme } from '@/theme';

import { AppText } from './AppText';
import { Card } from './Card';
import { IconCircle, type IconName } from './IconCircle';
import { Screen } from './Screen';

type ComingSoonProps = {
  title: string;
  description: string;
  icon: IconName;
};

/** Aba que ainda vai ser construída: título, ícone e o que ela vai ter. */
export function ComingSoon({ title, description, icon }: ComingSoonProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  return (
    <Screen scroll sky edges={['top', 'left', 'right']}>
      <AppText variant="title" style={{ marginTop: spacing.xl }}>
        {title}
      </AppText>
      <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl }}>
        <IconCircle name={icon} size={72} tint={auraColors.lilac} />
        <View style={{ gap: spacing.xs }}>
          <AppText variant="label" color="primary" align="center">
            {t('comingSoon.label')}
          </AppText>
          <AppText align="center" color="textMuted">
            {description}
          </AppText>
        </View>
      </Card>
    </Screen>
  );
}
