import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Enums, Tables } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { todayLocalDate } from '@/features/onboarding/commitment';
import { commitmentKeys } from '@/features/practice/api';
import { useSessionStore } from '@/store/session';

export type JournalEntry = Tables<'journal_entries'>;
export type JournalKind = Enums<'journal_kind'>;
export const MAX_JOURNAL_LENGTH = 5000;

export const journalKeys = {
  all: ['journal_entries'] as const,
  list: (userId: string | undefined) => ['journal_entries', userId] as const,
};

export function useJournalEntries() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: journalKeys.list(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
}

function useInvalidateJournal() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: journalKeys.all });
    await queryClient.invalidateQueries({ queryKey: commitmentKeys.all });
  };
}

export function useCreateJournalEntry() {
  const invalidate = useInvalidateJournal();
  return useMutation({
    mutationFn: async ({ kind, text }: { kind: JournalKind; text: string }) => {
      const { error } = await supabase
        .from('journal_entries')
        .insert({ kind, text: text.trim(), entry_on: todayLocalDate() });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteJournalEntry() {
  const invalidate = useInvalidateJournal();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('journal_entries').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
