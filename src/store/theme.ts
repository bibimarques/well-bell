import { create } from 'zustand';

import { storage } from '@/lib/storage';

/** system: segue o aparelho. light/dark: escolhido pela pessoa tocando na Lua (ou no Sol) da Início. */
export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme.preference';

function readPreference(): ThemePreference {
  const saved = storage.getString(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

type ThemeState = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

export const useThemeStore = create<ThemeState>()((set) => ({
  preference: readPreference(),
  setPreference: (preference) => {
    if (preference === 'system') storage.remove(STORAGE_KEY);
    else storage.set(STORAGE_KEY, preference);
    set({ preference });
  },
}));
