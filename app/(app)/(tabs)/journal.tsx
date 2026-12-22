import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, View } from 'react-native';

import { AppText, Card, Chip, Glyph, IconCircle, Screen, type IconName } from '@/components';
import { useDeleteJournalEntry, useJournalEntries } from '@/features/journal/api';
import { formatDay, relativeDay } from '@/features/journal/dates';
import { buildTimeline, timelineFilters, type TimelineFilter } from '@/features/journal/timeline';
import { TimelineCard, timelineVisual } from '@/features/journal/TimelineCard';
import { usePracticeHistory } from '@/features/practice/api';
import { useVisionBoard } from '@/features/visionBoard/api';
import { useManifestedWishes } from '@/features/wishes/api';
import { auraColors, fontFamilies, useTheme, withAlpha } from '@/theme';
import { useUndoableDelete } from '@/store/undo';

/** Botão de vidro com ícone de luz, para criar uma anotação ou uma conquista. */
function NewEntryTile({
  icon,
  tint,
  title,
  onPress,
}: {
  icon: IconName;
  tint: string;
  title: string;
  onPress: () => void;
}) {
  const { spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.75 : 1 })}
    >
      <Card tint={tint} style={{ alignItems: 'flex-start', gap: spacing.md }}>
        <IconCircle name={icon} size={44} tint={tint} />
        <AppText variant="subtitle" style={{ fontSize: 15, lineHeight: 21 }}>
          {title}
        </AppText>
      </Card>
    </Pressable>
  );
}

export default function Journal() {
  const { t, i18n } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const entries = useJournalEntries();
  const sessions = usePracticeHistory();
  const manifested = useManifestedWishes();
  const remove = useDeleteJournalEntry();
  const { hidden, scheduleDelete } = useUndoableDelete();
  const board = (useVisionBoard().data ?? []).filter((item) => !hidden.has(item.id));
  const previews = board.filter((item) => item.url).slice(0, 3);

  const groups = buildTimeline(
    (entries.data ?? []).filter((entry) => !hidden.has(entry.id)),
    sessions.data ?? [],
    manifested.data ?? [],
    filter,
  );
  const loadError = entries.isError || sessions.isError || manifested.isError;
  const lineColor = withAlpha(colors.text, 0.14);

  return (
    <Screen scroll sky tabs edges={['top', 'left', 'right']}>
      <View style={{ gap: spacing.sm, marginTop: spacing.xxl }}>
        <AppText variant="hero">{t('journal.title')}</AppText>
        <AppText color="textMuted">{t('journal.subtitle')}</AppText>
      </View>

      {/* Vision Board em destaque, com as primeiras fotos espalhadas. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('visionBoard.title')}. ${t('visionBoard.summary', { count: board.length })}`}
        onPress={() => router.push('/vision-board')}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <Card
          tint={auraColors.lilac}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 116 }}
        >
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="label" color="primary">
              {t('visionBoard.title')}
            </AppText>
            <AppText variant="heading">{t('visionBoard.summary', { count: board.length })}</AppText>
          </View>
          {previews.length > 0 ? (
            <View style={{ width: 96, height: 84 }}>
              {previews.map((item, index) => (
                <Image
                  key={item.id}
                  source={{ uri: item.url ?? undefined }}
                  accessibilityIgnoresInvertColors
                  style={{
                    position: 'absolute',
                    left: index * 22,
                    top: index % 2 === 0 ? 4 : 14,
                    width: 52,
                    height: 66,
                    borderRadius: radius.sm,
                    borderWidth: 2,
                    borderColor: colors.glassStrong,
                    backgroundColor: colors.glassStrong,
                    transform: [{ rotate: `${(index - 1) * 7}deg` }],
                  }}
                />
              ))}
            </View>
          ) : (
            <IconCircle name="photos" size={56} tint={auraColors.lilac} />
          )}
        </Card>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <NewEntryTile
          icon="quill"
          tint={auraColors.peach}
          title={t('journal.newNote')}
          onPress={() => router.push({ pathname: '/journal-entry', params: { kind: 'note' } })}
        />
        <NewEntryTile
          icon="laurel"
          tint={auraColors.gold}
          title={t('journal.newWin')}
          onPress={() => router.push({ pathname: '/journal-entry', params: { kind: 'win' } })}
        />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {timelineFilters.map((item) => (
          <Chip
            key={item}
            label={t(`journal.filters.${item}`)}
            selected={filter === item}
            onPress={() => setFilter(item)}
          />
        ))}
      </View>

      {loadError ? <AppText color="error">{t('common.errorGeneric')}</AppText> : null}
      {remove.isError ? <AppText color="error">{t('common.errorGeneric')}</AppText> : null}

      {groups.length === 0 && !entries.isLoading && !sessions.isLoading ? (
        <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
          <Glyph name="notebookStar" size={40} color={colors.textMuted} />
          <AppText color="textMuted" align="center">
            {t('journal.empty')}
          </AppText>
        </Card>
      ) : null}

      {/* Linha do tempo: cada registro é um ponto de luz numa linha fina, como uma constelação. */}
      {groups.map((group) => {
        const relative = relativeDay(group.day);
        return (
          <View key={group.day} style={{ gap: spacing.sm }}>
            <AppText
              variant="heading"
              style={{ fontFamily: fontFamilies.serifItalic, textTransform: 'capitalize' }}
            >
              {relative ? t(`journal.${relative}`) : formatDay(group.day, i18n.language)}
            </AppText>
            {group.items.map((item, index) => {
              const { tint } = timelineVisual(item);
              const last = index === group.items.length - 1;
              return (
                <View
                  key={`${item.type}-${item.id}`}
                  style={{ flexDirection: 'row', gap: spacing.md }}
                >
                  <View style={{ width: 16, alignItems: 'center' }}>
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: last ? undefined : -spacing.sm,
                        height: last ? 26 : undefined,
                        width: 1,
                        backgroundColor: lineColor,
                      }}
                    />
                    <View
                      style={{
                        marginTop: 20,
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundImage: `radial-gradient(circle, rgba(255, 255, 255, 1) 0%, ${withAlpha(tint, 1)} 35%, ${withAlpha(tint, 0)} 70%)`,
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <TimelineCard
                      item={item}
                      onDelete={(id) =>
                        scheduleDelete({
                          id,
                          message: t('undo.entry'),
                          commit: () => remove.mutate(id),
                        })
                      }
                    />
                  </View>
                </View>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}
