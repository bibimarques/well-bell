import { create } from 'zustand';

import { storage } from '@/lib/storage';

/** on/off: escolhido pela pessoa. null: ainda não decidiu (a Início mostra o convite). */
export type PhrasesPreference = 'on' | 'off' | null;

const STORAGE_KEY = 'notifications.phrases';

function readPreference(): PhrasesPreference {
  const saved = storage.getString(STORAGE_KEY);
  return saved === 'on' || saved === 'off' ? saved : null;
}

type NotificationsState = {
  phrases: PhrasesPreference;
  setPhrases: (value: 'on' | 'off') => void;
};

/** Preferência das frases positivas por notificação, guardada no aparelho. */
export const useNotificationsStore = create<NotificationsState>()((set) => ({
  phrases: readPreference(),
  setPhrases: (value) => {
    storage.set(STORAGE_KEY, value);
    set({ phrases: value });
  },
}));
