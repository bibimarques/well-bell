import type { SupportedStorage } from '@supabase/supabase-js';
import { SQLiteStorage } from 'expo-sqlite/kv-store';

/**
 * Chave-valor local sobre o expo-sqlite (vem no Expo Go). Leitura e escrita síncronas,
 * com a mesma forma de uso que o app já tinha.
 */
function createStore(databaseName: string) {
  const store = new SQLiteStorage(databaseName);
  return {
    getString: (key: string) => store.getItemSync(key) ?? undefined,
    getBoolean: (key: string) => {
      const value = store.getItemSync(key);
      return value === null ? undefined : value === 'true';
    },
    set: (key: string, value: string | boolean) => store.setItemSync(key, String(value)),
    remove: (key: string) => {
      store.removeItemSync(key);
    },
  };
}

/** Armazenamento local do app (preferências: tema, som etc.). */
export const storage = createStore('well-bell.db');

/** Banco separado só para a sessão do Supabase, para "sair da conta" não apagar outras preferências. */
const authStorage = createStore('well-bell-auth.db');

export const supabaseAuthStorage: SupportedStorage = {
  getItem: (key) => authStorage.getString(key) ?? null,
  setItem: (key, value) => authStorage.set(key, value),
  removeItem: (key) => authStorage.remove(key),
};
