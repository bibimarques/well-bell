import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { Tables, TablesInsert } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { useActiveWishes } from '@/features/wishes/api';
import { useSessionStore } from '@/store/session';

import { libraryNumbers, parseLibraryKey, type LibraryKey } from './library';

export type Affirmation = Tables<'affirmations'>;
export const MAX_AFFIRMATION_LENGTH = 300;

export const affirmationKeys = {
  list: (userId: string | undefined) => ['affirmations', userId] as const,
};

export function useAffirmations() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: affirmationKeys.list(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('affirmations')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddAffirmation() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.session?.user.id);
  return useMutation({
    mutationFn: async (input: { text: string } | { libraryKey: LibraryKey }) => {
      const row: TablesInsert<'affirmations'> =
        'text' in input ? { text: input.text.trim() } : { library_key: input.libraryKey };
      const { error } = await supabase.from('affirmations').insert(row);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: affirmationKeys.list(userId) }),
  });
}

export function useDeleteAffirmation() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.session?.user.id);
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('affirmations').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: affirmationKeys.list(userId) }),
  });
}

/** O banco recusa a 51ª afirmação com a mensagem affirmations_limit. */
export function isAffirmationLimitError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    String(error.message).includes('affirmations_limit')
  );
}

/** Texto de uma afirmação: o escrito pela pessoa ou o da biblioteca, no idioma atual. */
export function useAffirmationText() {
  const { t } = useTranslation();
  return (affirmation: Pick<Affirmation, 'text' | 'library_key'>) => {
    if (affirmation.text) return affirmation.text;
    const parsed = parseLibraryKey(affirmation.library_key);
    return parsed ? t(`affirmations.library.${parsed.area}.${parsed.number}`) : undefined;
  };
}

/**
 * Afirmações para usar no dia a dia (afirmação do dia, espelho): as da pessoa; se ainda não tiver,
 * os objetivos dela; se nem isso, as de amor-próprio da biblioteca.
 */
export function useAffirmationPool(): string[] {
  const { t } = useTranslation();
  const toText = useAffirmationText();
  const saved = useAffirmations().data ?? [];
  const goals = useActiveWishes().data ?? [];

  const own = saved.map(toText).filter((text): text is string => !!text);
  if (own.length > 0) return own;
  if (goals.length > 0) return goals.map((goal) => goal.text);
  return libraryNumbers.map((number) => t(`affirmations.library.self_love.${number}`));
}
