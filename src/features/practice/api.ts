import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Enums } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { todayLocalDate } from '@/features/onboarding/commitment';
import { useProfile } from '@/features/profile/api';
import { useSessionStore } from '@/store/session';

export type PracticeMethod = Enums<'practice_method'>;
export type PracticeResult = {
  entries: string[];
  wishId: string | null;
  /** Feita no caderno: só marca o dia, sem textos. */
  onPaper?: boolean;
};

/** Contagem do compromisso: soma dias com exercício, anotação no Diário ou hábito marcado. */
export const commitmentKeys = {
  all: ['commitment'] as const,
  days: (userId: string | undefined, startedOn: string | null | undefined) =>
    ['commitment', userId, startedOn] as const,
  streak: (userId: string | undefined, today: string) =>
    ['commitment', 'streak', userId, today] as const,
};

export const practiceKeys = {
  all: ['practice_sessions'] as const,
  history: (userId: string | undefined) => ['practice_sessions', 'history', userId] as const,
  today: (userId: string | undefined, day: string) =>
    ['practice_sessions', 'today', userId, day] as const,
};

/** Métodos praticados hoje (para marcar a rotina como feita). */
export function useTodayPracticeMethods() {
  const userId = useSessionStore((state) => state.session?.user.id);
  const today = todayLocalDate();
  return useQuery({
    queryKey: practiceKeys.today(userId, today),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('practice_sessions')
        .select('method')
        .eq('practiced_on', today);
      if (error) throw error;
      return new Set<PracticeMethod>(data.map((row) => row.method));
    },
  });
}

/**
 * Tira espaços e as respostas vazias do fim. As vazias do meio ficam, porque a posição
 * de cada texto tem significado (na revisão da noite, cada posição é uma pergunta).
 */
function trimEntries(entries: string[]) {
  const trimmed = entries.map((entry) => entry.trim());
  while (trimmed.length > 0 && !trimmed[trimmed.length - 1]) trimmed.pop();
  return trimmed;
}

export function useCreatePracticeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      method,
      entries,
      wishId,
      onPaper = false,
    }: PracticeResult & { method: PracticeMethod }) => {
      const { error } = await supabase.from('practice_sessions').insert({
        method,
        entries: onPaper ? [] : trimEntries(entries),
        wish_id: wishId,
        on_paper: onPaper,
        practiced_on: todayLocalDate(),
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: practiceKeys.all });
      await queryClient.invalidateQueries({ queryKey: commitmentKeys.all });
    },
  });
}

/** Últimas práticas, da mais nova para a mais antiga (para o Diário). */
export function usePracticeHistory() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: practiceKeys.history(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('practice_sessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
}

/**
 * Progresso do compromisso: quantos dias diferentes tiveram exercício, anotação no Diário ou hábito marcado desde o início.
 * Um dia sem prática só pausa a contagem; nada volta a zero.
 */
export function useCommitmentProgress() {
  const userId = useSessionStore((state) => state.session?.user.id);
  const profile = useProfile().data;
  const startedOn = profile?.commitment_started_on;
  const total = profile?.commitment_days ?? null;

  const days = useQuery({
    queryKey: commitmentKeys.days(userId, startedOn),
    enabled: !!userId && !!startedOn,
    queryFn: async () => {
      const [practices, journal, habits] = await Promise.all([
        supabase.from('practice_sessions').select('practiced_on').gte('practiced_on', startedOn!),
        supabase.from('journal_entries').select('entry_on').gte('entry_on', startedOn!),
        supabase.from('habit_checks').select('checked_on').gte('checked_on', startedOn!),
      ]);
      if (practices.error) throw practices.error;
      if (journal.error) throw journal.error;
      if (habits.error) throw habits.error;
      return new Set([
        ...practices.data.map((row) => row.practiced_on),
        ...journal.data.map((row) => row.entry_on),
        ...habits.data.map((row) => row.checked_on),
      ]);
    },
  });

  const practicedDays = days.data ? Math.min(days.data.size, total ?? 0) : 0;
  return {
    total,
    done: practicedDays,
    practicedToday: days.data?.has(todayLocalDate()) ?? false,
    isLoading: days.isLoading,
  };
}

/** Até quantos dias para trás a ofensiva olha. */
const STREAK_WINDOW_DAYS = 400;

function shiftDay(day: Date, delta: number) {
  const next = new Date(day);
  next.setDate(day.getDate() + delta);
  return next;
}

/**
 * Conta os dias seguidos com prática terminando hoje. Se hoje ainda não teve prática,
 * a ofensiva de ontem continua valendo até o fim do dia (como no Duolingo).
 * Exportada para os testes e para quem quiser contar a partir de outro conjunto de dias.
 */
export function countStreak(days: ReadonlySet<string>, now = new Date()) {
  let cursor = days.has(todayLocalDate(now)) ? now : shiftDay(now, -1);
  let count = 0;
  while (days.has(todayLocalDate(cursor))) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}

/**
 * Ofensiva: dias seguidos com qualquer prática (exercício, anotação no Diário ou hábito marcado).
 * Diferente do compromisso, ela zera quando um dia passa em branco.
 */
export function useStreak() {
  const userId = useSessionStore((state) => state.session?.user.id);
  const today = todayLocalDate();

  const days = useQuery({
    queryKey: commitmentKeys.streak(userId, today),
    enabled: !!userId,
    queryFn: async () => {
      const since = todayLocalDate(shiftDay(new Date(), -STREAK_WINDOW_DAYS));
      const [practices, journal, habits] = await Promise.all([
        supabase.from('practice_sessions').select('practiced_on').gte('practiced_on', since),
        supabase.from('journal_entries').select('entry_on').gte('entry_on', since),
        supabase.from('habit_checks').select('checked_on').gte('checked_on', since),
      ]);
      if (practices.error) throw practices.error;
      if (journal.error) throw journal.error;
      if (habits.error) throw habits.error;
      return new Set([
        ...practices.data.map((row) => row.practiced_on),
        ...journal.data.map((row) => row.entry_on),
        ...habits.data.map((row) => row.checked_on),
      ]);
    },
  });

  return {
    days: days.data ? countStreak(days.data) : 0,
    practicedToday: days.data?.has(today) ?? false,
    isLoading: days.isLoading,
  };
}
