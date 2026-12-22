import { create } from 'zustand';

/** Quanto tempo o "Desfazer" fica na tela antes de apagar de verdade. */
export const UNDO_MS = 5000;

type PendingDelete = {
  /** Id do item: some das listas enquanto o apagar está pendente. */
  id: string;
  /** Texto do aviso, já traduzido (ex.: "Hábito apagado"). */
  message: string;
  /** Apaga de verdade no servidor. */
  commit: () => void;
};

type UndoState = {
  pending: PendingDelete | null;
  /** Ids escondidos das listas: os pendentes e os já apagados (até a lista recarregar). */
  hidden: ReadonlySet<string>;
  scheduleDelete: (item: PendingDelete) => void;
  undo: () => void;
};

let timer: ReturnType<typeof setTimeout> | null = null;

/**
 * Apagar com "Desfazer": o item some na hora, mas só é apagado no servidor depois de alguns segundos.
 * Se outro item for apagado antes disso, o anterior é apagado de vez.
 */
export const useUndoStore = create<UndoState>((set, get) => {
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    const { pending } = get();
    if (pending) pending.commit();
    set({ pending: null });
  };

  return {
    pending: null,
    hidden: new Set(),
    scheduleDelete: (item) => {
      flush();
      set((state) => ({ pending: item, hidden: new Set(state.hidden).add(item.id) }));
      timer = setTimeout(flush, UNDO_MS);
    },
    undo: () => {
      if (timer) clearTimeout(timer);
      timer = null;
      const { pending, hidden } = get();
      if (!pending) return;
      const next = new Set(hidden);
      next.delete(pending.id);
      set({ pending: null, hidden: next });
    },
  };
});

/** Atalho para as telas: os ids que não devem aparecer e a função de apagar com desfazer. */
export function useUndoableDelete() {
  const hidden = useUndoStore((state) => state.hidden);
  const scheduleDelete = useUndoStore((state) => state.scheduleDelete);
  return { hidden, scheduleDelete };
}
