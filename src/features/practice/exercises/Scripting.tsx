import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Card, TextField } from '@/components';
import { useActiveWishes } from '@/features/wishes/api';
import { useTheme } from '@/theme';

import { GoalPicker } from '../GoalPicker';
import type { ExerciseProps } from '../types';

const MAX_LENGTH = 5000;
const MAX_ACTION_LENGTH = 200;

/** Scripting: um texto livre sobre o objetivo já realizado. */
export function Scripting({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const goals = useActiveWishes().data ?? [];
  const [goalId, setGoalId] = useState<string | null>(null);
  const goal = goals.find((item) => item.id === goalId);
  const [text, setText] = useState('');
  const [action, setAction] = useState('');

  return (
    <>
      <GoalPicker goals={goals} selectedId={goalId} onSelect={(item) => setGoalId(item.id)} />
      <Card tone="primarySoft">
        <AppText variant="bodySmall">
          {goal
            ? t('practice.scripting.promptGoal', { goal: goal.text })
            : t('practice.scripting.prompt')}
        </AppText>
      </Card>
      <TextField
        label={t('practice.scripting.label')}
        placeholder={t('practice.scripting.placeholder')}
        value={text}
        onChangeText={setText}
        maxLength={MAX_LENGTH}
        multiline
        textAlignVertical="top"
        style={{ minHeight: 220, paddingTop: spacing.md }}
      />
      <TextField
        label={t('practice.action.label')}
        placeholder={t('practice.action.placeholder')}
        value={action}
        onChangeText={setAction}
        maxLength={MAX_ACTION_LENGTH}
      />
      <Button
        title={t('practice.finish')}
        loading={saving}
        disabled={!text.trim()}
        onPress={() => onFinish({ entries: [text, action], wishId: goalId })}
      />
    </>
  );
}
