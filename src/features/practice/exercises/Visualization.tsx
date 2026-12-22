import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Aura, Button, Card, TextField } from '@/components';
import { methodSteps } from '@/features/methods/catalog';
import { auraFromAreas } from '@/features/onboarding/lifeAreas';
import { useActiveWishes } from '@/features/wishes/api';
import { useTheme } from '@/theme';

import { useAmbientSound } from '../ambientSound';

import { GoalPicker } from '../GoalPicker';
import { ProgressDots } from '../ProgressDots';
import type { ExerciseProps } from '../types';

/** 4 passos de 75 s: cerca de 5 minutos, como diz o card do método. */
const STEP_SECONDS = 75;

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * Visualização guiada por texto e cronômetro, com um som ambiente suave (que dá para desligar).
 * A aura respira no centro (4 s inspirando, 4 s expirando) com as cores do objetivo escolhido.
 */
export function Visualization({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const goals = useActiveWishes().data ?? [];
  const [goalId, setGoalId] = useState<string | null>(null);
  const [action, setAction] = useState('');
  const goal = goals.find((item) => item.id === goalId);
  const aura = auraFromAreas(goal ? [goal.area] : []);
  /** step -1: ainda não começou; igual ao total de passos: terminou. */
  const [timer, setTimer] = useState({ step: -1, remaining: STEP_SECONDS });
  const { step, remaining } = timer;
  const running = step >= 0 && step < methodSteps.length;
  const sound = useAmbientSound(running);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(
      () =>
        setTimer((current) =>
          current.remaining > 1
            ? { ...current, remaining: current.remaining - 1 }
            : { step: current.step + 1, remaining: STEP_SECONDS },
        ),
      1000,
    );
    return () => clearInterval(interval);
  }, [running]);

  const next = () => setTimer((current) => ({ step: current.step + 1, remaining: STEP_SECONDS }));

  if (step < 0) {
    return (
      <>
        <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
          <Aura size={120} colors={aura} />
        </View>
        <AppText color="textMuted" align="center">
          {t('practice.visualization.intro')}
        </AppText>
        <GoalPicker goals={goals} selectedId={goalId} onSelect={(item) => setGoalId(item.id)} />
        <Button title={t('practice.visualization.start')} onPress={next} />
      </>
    );
  }

  if (!running) {
    return (
      <>
        <View style={{ alignItems: 'center', gap: spacing.xl, paddingVertical: spacing.lg }}>
          <Aura size={120} colors={aura} glow={1} />
          <AppText variant="title" align="center">
            {t('practice.visualization.end')}
          </AppText>
        </View>
        <TextField
          label={t('practice.action.label')}
          placeholder={t('practice.action.placeholder')}
          value={action}
          onChangeText={setAction}
          maxLength={200}
        />
        <Button
          title={t('practice.finish')}
          loading={saving}
          onPress={() => onFinish({ entries: [action], wishId: goalId })}
        />
      </>
    );
  }

  const stepKey = methodSteps[step];
  /** No passo do obstáculo, lembra o plano que a pessoa escreveu para o objetivo. */
  const showPlan = stepKey === '3' && !!goal && (!!goal.obstacle || !!goal.plan);
  return (
    <>
      <View style={{ alignItems: 'center', gap: spacing.xl, paddingTop: spacing.md }}>
        <ProgressDots done={step + 1} total={methodSteps.length} />
        <Aura size={190} colors={aura} breathe="guided" glow={0.9} />
        <AppText variant="heading" align="center" style={{ paddingHorizontal: spacing.sm }}>
          {stepKey ? t(`methods.items.visualization.steps.${stepKey}`) : null}
        </AppText>
        <AppText variant="caption" color="textMuted" accessibilityRole="timer">
          {formatTime(remaining)}
        </AppText>
        {sound.available ? (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: sound.enabled }}
            accessibilityLabel={t(
              sound.enabled
                ? 'practice.visualization.soundToggleOff'
                : 'practice.visualization.soundToggleOn',
            )}
            hitSlop={8}
            onPress={() => sound.setEnabled(!sound.enabled)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.xs,
              minHeight: 44,
              paddingHorizontal: spacing.md,
              borderRadius: radius.pill,
              backgroundColor: colors.glass,
              borderWidth: 1,
              borderColor: colors.glassBorder,
            }}
          >
            <Ionicons
              name={sound.enabled ? 'volume-medium-outline' : 'volume-mute-outline'}
              size={18}
              color={colors.textMuted}
            />
            <AppText variant="caption" color="textMuted">
              {t(
                sound.enabled
                  ? 'practice.visualization.soundOn'
                  : 'practice.visualization.soundOff',
              )}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {showPlan ? (
        <Card style={{ gap: spacing.xs }}>
          <AppText variant="label" color="primary">
            {t('practice.visualization.plan')}
          </AppText>
          {goal.obstacle ? <AppText variant="bodySmall">{goal.obstacle}</AppText> : null}
          {goal.plan ? <AppText variant="quote">{goal.plan}</AppText> : null}
        </Card>
      ) : goal ? (
        <Card style={{ alignItems: 'center', gap: spacing.xs }}>
          <AppText variant="label" color="primary">
            {t('practice.visualization.scene')}
          </AppText>
          <AppText variant="quote" align="center">
            {goal.text}
          </AppText>
        </Card>
      ) : null}
      <Button title={t('practice.visualization.next')} variant="secondary" onPress={next} />
    </>
  );
}
