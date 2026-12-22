import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Card, TextField } from '@/components';

import { reviewQuestions } from '../review';
import type { ExerciseProps } from '../types';

const MAX_LENGTH = 500;

/** Revisão da noite: perceber o automático do dia, escolher o que fazer diferente e notar algo bom. */
export function Review({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<string[]>(reviewQuestions.map(() => ''));
  const hasAnswer = answers.some((answer) => answer.trim());

  return (
    <>
      <Card tone="primarySoft">
        <AppText variant="bodySmall">{t('practice.review.intro')}</AppText>
      </Card>
      {reviewQuestions.map((question, index) => (
        <TextField
          key={question}
          label={t(`practice.review.questions.${question}.label`)}
          placeholder={t(`practice.review.questions.${question}.placeholder`)}
          value={answers[index]}
          onChangeText={(value) =>
            setAnswers((current) => current.map((answer, i) => (i === index ? value : answer)))
          }
          maxLength={MAX_LENGTH}
          multiline
        />
      ))}
      <Button
        title={t('practice.finish')}
        loading={saving}
        disabled={!hasAnswer}
        onPress={() => onFinish({ entries: answers, wishId: null })}
      />
    </>
  );
}
