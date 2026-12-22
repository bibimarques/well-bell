import { useEffect } from 'react';

import { cancelAllPhrases } from '@/features/notifications/module';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import { useSessionStore } from '@/store/session';

/** Mantém a sessão do Supabase no store. O primeiro evento (INITIAL_SESSION) marca o app como inicializado. */
export function useAuthListener() {
  const setSession = useSessionStore((state) => state.setSession);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_OUT') {
        queryClient.clear();
        // As frases agendadas eram da conta que saiu.
        void cancelAllPhrases().catch(() => undefined);
      }
    });
    return () => subscription.unsubscribe();
  }, [setSession]);
}
