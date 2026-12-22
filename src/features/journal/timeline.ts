import type { Tables } from '@/lib/database.types';
import type { Wish } from '@/features/wishes/api';

import type { JournalEntry } from './api';
import { localDateOf } from './dates';

type PracticeSession = Tables<'practice_sessions'>;

export type TimelineItem =
  | { type: 'entry'; id: string; day: string; createdAt: string; entry: JournalEntry }
  | { type: 'practice'; id: string; day: string; createdAt: string; session: PracticeSession }
  | { type: 'manifested'; id: string; day: string; createdAt: string; wish: Wish };

export type TimelineFilter = 'all' | 'note' | 'win' | 'practice';
export const timelineFilters: readonly TimelineFilter[] = ['all', 'note', 'win', 'practice'];

/** Junta anotações, práticas e objetivos realizados numa lista só, do mais novo ao mais antigo. */
export function buildTimeline(
  entries: readonly JournalEntry[],
  sessions: readonly PracticeSession[],
  manifested: readonly Wish[],
  filter: TimelineFilter,
): { day: string; items: TimelineItem[] }[] {
  const items: TimelineItem[] = [];
  if (filter === 'all' || filter === 'note' || filter === 'win') {
    for (const entry of entries) {
      if (filter !== 'all' && entry.kind !== filter) continue;
      items.push({
        type: 'entry',
        id: entry.id,
        day: entry.entry_on,
        createdAt: entry.created_at,
        entry,
      });
    }
  }
  if (filter === 'all' || filter === 'practice') {
    for (const session of sessions) {
      items.push({
        type: 'practice',
        id: session.id,
        day: session.practiced_on,
        createdAt: session.created_at,
        session,
      });
    }
  }
  if (filter === 'all' || filter === 'win') {
    for (const wish of manifested) {
      const at = wish.manifested_at ?? wish.created_at;
      items.push({ type: 'manifested', id: wish.id, day: localDateOf(at), createdAt: at, wish });
    }
  }

  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups: { day: string; items: TimelineItem[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.day === item.day) last.items.push(item);
    else groups.push({ day: item.day, items: [item] });
  }
  return groups;
}
