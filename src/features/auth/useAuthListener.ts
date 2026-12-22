import { useEffect } from 'react';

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
      if (event === 'SIGNED_OUT') queryClient.clear();
    });
    return () => subscription.unsubscribe();
  }, [setSession]);
}
