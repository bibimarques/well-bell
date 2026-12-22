import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, CloseButton, Button, Card, Screen, TextField } from '@/components';
import {
  MAX_JOURNAL_LENGTH,
  useCreateJournalEntry,
  type JournalKind,
} from '@/features/journal/api';
import { useTheme } from '@/theme';

export default function JournalEntryScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind: JournalKind = params.kind === 'win' ? 'win' : 'note';
  const create = useCreateJournalEntry();
  const [text, setText] = useState('');

  const close = () => (router.canGoBack() ? router.back() : router.replace('/journal'));

  return (
    <Screen
      scroll
      edges={['top', 'bottom', 'left', 'right']}
      footer={
        <>
          {create.isError ? <AppText color="error">{t('common.errorGeneric')}</AppText> : null}
          <Button
            title={t('journal.save')}
            disabled={!text.trim()}
            loading={create.isPending}
            onPress={() => create.mutate({ kind, text }, { onSuccess: close })}
          />
        </>
      }
    >
      <CloseButton onPress={close} />
      <AppText variant="title">{t(`journal.entry.${kind}.title`)}</AppText>
      <Card tone="primarySoft">
        <AppText variant="bodySmall">{t(`journal.entry.${kind}.prompt`)}</AppText>
      </Card>
      <TextField
        label={t('journal.entry.label')}
        placeholder={t(`journal.entry.${kind}.placeholder`)}
        value={text}
        onChangeText={setText}
        maxLength={MAX_JOURNAL_LENGTH}
        multiline
        textAlignVertical="top"
        style={{ minHeight: 200, paddingTop: spacing.md }}
      />
    </Screen>
  );
}
