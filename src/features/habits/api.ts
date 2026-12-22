import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Tables } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { todayLocalDate } from '@/features/onboarding/commitment';
import { commitmentKeys } from '@/features/practice/api';
import { useSessionStore } from '@/store/session';

export type Habit = Tables<'habits'>;
export type NewHabit = { leave: string; adopt: string; wishId: string | null };

export const MAX_HABITS = 3;
export const MAX_HABIT_LENGTH = 120;

export const habitKeys = {
  all: ['habits'] as const,
  list: (userId: string | undefined) => ['habits', 'list', userId] as const,
  checks: (userId: string | undefined) => ['habits', 'checks', userId] as const,
};

export function useHabits() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: habitKeys.list(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

/** Dias marcados de cada hábito: `Map<habitId, Set<AAAA-MM-DD>>`. */
export function useHabitChecks() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: habitKeys.checks(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('habit_checks')
        .select('habit_id, checked_on')
        .order('checked_on', { ascending: false })
        .limit(1000);
      if (error) throw error;
      const byHabit = new Map<string, Set<string>>();
      for (const row of data) {
        const days = byHabit.get(row.habit_id) ?? new Set<string>();
        days.add(row.checked_on);
        byHabit.set(row.habit_id, days);
      }
      return byHabit;
    },
  });
}

/** Marcações de hábito também contam como dia de prática no compromisso. */
function useInvalidateHabits() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: habitKeys.all });
    await queryClient.invalidateQueries({ queryKey: commitmentKeys.all });
  };
}

export function useCreateHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: async ({ leave, adopt, wishId }: NewHabit) => {
      const { error } = await supabase
        .from('habits')
        .insert({ leave: leave.trim() || null, adopt: adopt.trim(), wish_id: wishId });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteHabit() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('habits').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Marca ou desmarca o hábito hoje. */
export function useToggleHabitToday() {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: async ({ habitId, checked }: { habitId: string; checked: boolean }) => {
      const today = todayLocalDate();
      const { error } = checked
        ? await supabase.from('habit_checks').insert({ habit_id: habitId, checked_on: today })
        : await supabase
            .from('habit_checks')
            .delete()
            .eq('habit_id', habitId)
            .eq('checked_on', today);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Os últimos `count` dias (AAAA-MM-DD), do mais antigo para hoje. */
export function lastDays(count: number, now = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(now);
    day.setDate(now.getDate() - (count - 1 - index));
    return todayLocalDate(day);
  });
}

/** O banco recusa o 4º hábito com check_violation e a mensagem habits_limit. */
export function isHabitLimitError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    String(error.message).includes('habits_limit')
  );
}
