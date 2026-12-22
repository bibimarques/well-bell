import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, TextField } from '@/components';

import type { ExerciseProps } from '../types';

const ITEMS = ['1', '2', '3'] as const;
const MAX_LENGTH = 500;

/** Lista de gratidão: três coisas de hoje e uma que ainda vai chegar. */
export function Gratitude({ onFinish, saving }: ExerciseProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState<string[]>(['', '', '']);
  const [future, setFuture] = useState('');
  const complete = items.every((item) => item.trim());

  return (
    <>
      {ITEMS.map((number, index) => (
        <TextField
          key={number}
          label={t('practice.gratitude.itemLabel', { number })}
          placeholder={t('practice.gratitude.itemPlaceholder')}
          value={items[index]}
          onChangeText={(value) =>
            setItems((current) => current.map((item, i) => (i === index ? value : item)))
          }
          maxLength={MAX_LENGTH}
          multiline
        />
      ))}
      <TextField
        label={t('practice.gratitude.futureLabel')}
        placeholder={t('practice.gratitude.futurePlaceholder')}
        value={future}
        onChangeText={setFuture}
        maxLength={MAX_LENGTH}
        multiline
      />
      <Button
        title={t('practice.finish')}
        loading={saving}
        disabled={!complete}
        onPress={() => onFinish({ entries: [...items, future], wishId: null })}
      />
    </>
  );
}
