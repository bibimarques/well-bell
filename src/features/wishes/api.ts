import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Enums, Tables, TablesUpdate } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { useSessionStore } from '@/store/session';

export type Wish = Tables<'wishes'>;
export type NewWish = { text: string; area: Enums<'life_area'> | null };

export const MAX_ACTIVE_WISHES = 3;
export const MAX_WISH_LENGTH = 500;

export const wishKeys = {
  all: ['wishes'] as const,
  active: (userId: string | undefined) => ['wishes', 'active', userId] as const,
  manifested: (userId: string | undefined) => ['wishes', 'manifested', userId] as const,
};

/** Objetivos realizados, do mais recente para o mais antigo (conquistas no Diário). */
export function useManifestedWishes() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: wishKeys.manifested(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wishes')
        .select('*')
        .eq('status', 'manifested')
        .order('manifested_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useActiveWishes() {
  const userId = useSessionStore((state) => state.session?.user.id);

  return useQuery({
    queryKey: wishKeys.active(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wishes')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateWishes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (wishes: NewWish[]) => {
      const { data, error } = await supabase.from('wishes').insert(wishes).select('*');
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: wishKeys.all }),
  });
}

function useInvalidateWishes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: wishKeys.all });
}

/** Marca um objetivo como realizado (vira conquista no Diário) ou o reativa. */
export function useSetWishStatus() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      reflection,
    }: {
      id: string;
      status: Wish['status'];
      /** O que mudou na pessoa, escrito ao marcar como realizado. */
      reflection?: string;
    }) => {
      const update: TablesUpdate<'wishes'> = { status };
      if (reflection !== undefined) update.reflection = reflection.trim() || null;
      const { error } = await supabase.from('wishes').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export const MAX_PLAN_LENGTH = 300;
export const MAX_REFLECTION_LENGTH = 1000;

type WishPlan = { obstacle: string; plan: string; identity: string };

/** Salva o plano de um objetivo: obstáculo, o que fazer e quem a pessoa está se tornando. Vazio apaga. */
export function useUpdateWishPlan() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async ({ id, obstacle, plan, identity }: WishPlan & { id: string }) => {
      const { error } = await supabase
        .from('wishes')
        .update({
          obstacle: obstacle.trim() || null,
          plan: plan.trim() || null,
          identity: identity.trim() || null,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteWish() {
  const invalidate = useInvalidateWishes();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('wishes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** O banco recusa o 4º desejo ativo com check_violation (23514) e a mensagem active_wishes_limit. */
export function isWishLimitError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    String(error.message).includes('active_wishes_limit')
  );
}
