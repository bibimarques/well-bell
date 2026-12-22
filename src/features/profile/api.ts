import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Tables, TablesUpdate } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { useSessionStore } from '@/store/session';

export type Profile = Tables<'profiles'>;
/** Campos que o app pode alterar (o banco bloqueia o resto, como `plan`). */
export type ProfileUpdate = Pick<
  TablesUpdate<'profiles'>,
  | 'name'
  | 'language'
  | 'timezone'
  | 'phrases_per_day'
  | 'time_windows'
  | 'commitment_days'
  | 'commitment_started_on'
  | 'routine'
>;

export const profileKeys = {
  detail: (userId: string | undefined) => ['profile', userId] as const,
};

export function useProfile() {
  const userId = useSessionStore((state) => state.session?.user.id);

  return useQuery({
    queryKey: profileKeys.detail(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.session?.user.id);

  return useMutation({
    mutationFn: async (changes: ProfileUpdate) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(changes)
        .eq('id', userId!)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKeys.detail(userId), profile);
    },
  });
}
