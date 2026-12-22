import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText, Button, TextField } from '@/components';
import { useTheme } from '@/theme';

import { MAX_PLAN_LENGTH, useUpdateWishPlan, type Wish } from './api';

/**
 * Plano de um objetivo, no formato do contraste mental: o que pode atrapalhar,
 * o que a pessoa vai fazer quando isso acontecer e quem ela está se tornando.
 */
export function GoalPlan({ goal }: { goal: Wish }) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const update = useUpdateWishPlan();
  const [editing, setEditing] = useState(false);
  const [obstacle, setObstacle] = useState(goal.obstacle ?? '');
  const [plan, setPlan] = useState(goal.plan ?? '');
  const [identity, setIdentity] = useState(goal.identity ?? '');
  const hasPlan = !!goal.obstacle || !!goal.plan || !!goal.identity;

  const startEditing = () => {
    setObstacle(goal.obstacle ?? '');
    setPlan(goal.plan ?? '');
    setIdentity(goal.identity ?? '');
    setEditing(true);
  };

  if (!editing) {
    return (
      <View style={{ gap: spacing.xs }}>
        {goal.obstacle ? (
          <AppText variant="bodySmall">
            <AppText variant="bodySmall" color="primary">
              {t('goalPlan.obstacleShort')}{' '}
            </AppText>
            {goal.obstacle}
          </AppText>
        ) : null}
        {goal.plan ? (
          <AppText variant="bodySmall">
            <AppText variant="bodySmall" color="primary">
              {t('goalPlan.planShort')}{' '}
            </AppText>
            {goal.plan}
          </AppText>
        ) : null}
        {goal.identity ? (
          <AppText variant="bodySmall">
            <AppText variant="bodySmall" color="primary">
              {t('goalPlan.identityShort')}{' '}
            </AppText>
            {goal.identity}
          </AppText>
        ) : null}
        <Button
          title={hasPlan ? t('goalPlan.edit') : t('goalPlan.create')}
          variant="ghost"
          onPress={startEditing}
        />
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="bodySmall" color="textMuted">
        {t('goalPlan.intro')}
      </AppText>
      <TextField
        label={t('goalPlan.obstacleLabel')}
        placeholder={t('goalPlan.obstaclePlaceholder')}
        value={obstacle}
        onChangeText={setObstacle}
        maxLength={MAX_PLAN_LENGTH}
        multiline
      />
      <TextField
        label={t('goalPlan.planLabel')}
        placeholder={t('goalPlan.planPlaceholder')}
        value={plan}
        onChangeText={setPlan}
        maxLength={MAX_PLAN_LENGTH}
        multiline
      />
      <TextField
        label={t('goalPlan.identityLabel')}
        placeholder={t('goalPlan.identityPlaceholder')}
        value={identity}
        onChangeText={setIdentity}
        maxLength={MAX_PLAN_LENGTH}
        multiline
      />
      {update.isError ? <AppText color="error">{t('common.errorGeneric')}</AppText> : null}
      <Button
        title={t('goalPlan.save')}
        loading={update.isPending}
        onPress={() =>
          update.mutate(
            { id: goal.id, obstacle, plan, identity },
            { onSuccess: () => setEditing(false) },
          )
        }
      />
      <Button title={t('goalPlan.cancel')} variant="ghost" onPress={() => setEditing(false)} />
    </View>
  );
}
