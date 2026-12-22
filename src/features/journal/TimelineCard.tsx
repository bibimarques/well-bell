import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText, Card, Icon, type IconName } from '@/components';
import { findMethod, methodCategoryAura } from '@/features/methods/catalog';
import { auraColors, useTheme } from '@/theme';

import { reviewQuestions } from '@/features/practice/review';

import type { TimelineItem } from './timeline';

type TimelineCardProps = {
  item: TimelineItem;
  onDelete?: (id: string) => void;
};

/** Ícone e cor de luz de cada tipo de registro: também colorem a bolinha da linha do tempo. */
export function timelineVisual(item: TimelineItem): { icon: IconName; tint: string } {
  if (item.type === 'entry') {
    return item.entry.kind === 'win'
      ? { icon: 'laurel', tint: auraColors.gold }
      : { icon: 'quill', tint: auraColors.peach };
  }
  if (item.type === 'manifested') return { icon: 'shootingStar', tint: auraColors.gold };
  const method = findMethod(item.session.method);
  return {
    icon: method?.icon ?? 'constellation',
    tint: auraColors[method ? methodCategoryAura[method.category] : 'lilac'],
  };
}

export function TimelineCard({ item, onDelete }: TimelineCardProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();

  let label: string;
  let body: string | null;

  if (item.type === 'entry') {
    label = t(`journal.kinds.${item.entry.kind}`);
    body = item.entry.text;
  } else if (item.type === 'manifested') {
    label = t('journal.manifested');
    body = item.wish.reflection
      ? `${item.wish.text}\n\n${t('journal.reflection', { text: item.wish.reflection })}`
      : item.wish.text;
  } else {
    const { method, entries, on_paper: onPaper } = item.session;
    label = t(`methods.items.${method}.name`);
    if (onPaper) {
      body = t('journal.summary.onPaper');
    } else if (method === 'method369') {
      body = entries[0]
        ? t('journal.summary.method369', { text: entries[0], count: entries.length })
        : null;
    } else if (method === 'gratitude') {
      body = entries.map((entry) => `• ${entry}`).join('\n');
    } else if (method === 'scripting') {
      body = entries[1]
        ? `${entries[0]}\n\n${t('journal.summary.action', { text: entries[1] })}`
        : (entries[0] ?? null);
    } else if (method === 'review') {
      body = reviewQuestions
        .flatMap((question, index) =>
          entries[index] ? [`${t(`practice.review.short.${question}`)} ${entries[index]}`] : [],
        )
        .join('\n');
    } else if (method === 'mirror') {
      body = t('journal.summary.mirror', { count: entries.length });
    } else {
      body = entries[0]
        ? t('journal.summary.action', { text: entries[0] })
        : t('journal.summary.visualization');
    }
  }

  const { icon, tint } = timelineVisual(item);
  const manifested = item.type === 'manifested';

  return (
    <Card tint={manifested ? tint : undefined} style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name={icon} size={20} color={colors.textMuted} />
        <AppText variant="label" color="primary" style={{ flex: 1 }}>
          {label}
        </AppText>
        {onDelete && item.type === 'entry' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('journal.delete')}
            hitSlop={12}
            onPress={() => onDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {body ? <AppText variant={manifested ? 'quote' : 'body'}>{body}</AppText> : null}
    </Card>
  );
}
