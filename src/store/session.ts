import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

type SessionState = {
  session: Session | null;
  /** Vira true depois do primeiro evento do Supabase (INITIAL_SESSION). */
  initialized: boolean;
  setSession: (session: Session | null) => void;
};

export const useSessionStore = create<SessionState>()((set) => ({
  session: null,
  initialized: false,
  setSession: (session) => set({ session, initialized: true }),
}));
