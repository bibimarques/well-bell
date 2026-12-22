import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components';
import { useAffirmationPool } from '@/features/affirmations/api';
import { useTheme } from '@/theme';

import { ProgressDots } from '../ProgressDots';
import type { ExerciseProps } from '../types';

const TIMES_EACH = 3;

/** Espelho: cada afirmação (ou objetivo, se ainda não houver afirmações) é dita em voz alta 3 vezes. */
export function Mirror({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const affirmations = useAffirmationPool();
  const [index, setIndex] = useState(0);
  const [said, setSaid] = useState(0);
  const current = affirmations[index];

  const sayOnce = () => {
    if (said + 1 < TIMES_EACH) {
      setSaid(said + 1);
    } else {
      setIndex(index + 1);
      setSaid(0);
    }
  };

  if (!current) {
    return (
      <>
        <Card style={{ alignItems: 'center' }}>
          <AppText variant="heading" align="center">
            {t('practice.mirror.end')}
          </AppText>
        </Card>
        <Button
          title={t('practice.finish')}
          loading={saving}
          disabled={affirmations.length === 0}
          onPress={() => onFinish({ entries: affirmations, wishId: null })}
        />
      </>
    );
  }

  return (
    <>
      <Card tone="primarySoft">
        <AppText variant="bodySmall">{t('practice.mirror.intro')}</AppText>
      </Card>
      <AppText variant="caption" color="textMuted">
        {t('practice.mirror.counter', { current: index + 1, total: affirmations.length })}
      </AppText>
      <Card style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl }}>
        <AppText variant="quote" align="center">
          {t('home.affirmation.quote', { text: current })}
        </AppText>
        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <ProgressDots done={said} total={TIMES_EACH} />
        </View>
      </Card>
      <Button title={t('practice.mirror.said')} onPress={sayOnce} />
    </>
  );
}
