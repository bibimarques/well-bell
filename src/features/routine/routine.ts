import type { Json } from '@/lib/database.types';
import type { DayPeriod } from '@/features/home/dailyAffirmation';
import { hasExercise, methods } from '@/features/methods/catalog';
import type { PracticeMethod } from '@/features/practice/api';

export const routinePeriods = [
  'morning',
  'afternoon',
  'evening',
] as const satisfies readonly DayPeriod[];

export type RoutineItem = { method: PracticeMethod; period: DayPeriod };

/** Métodos que podem entrar na rotina: os que têm exercício guiado, na ordem do catálogo. */
export const routineMethods = methods.flatMap((method) => {
  const id = method.id;
  return hasExercise(id) ? [{ ...method, id }] : [];
});

function isPeriod(value: unknown): value is DayPeriod {
  return typeof value === 'string' && (routinePeriods as readonly string[]).includes(value);
}

/** Lê a rotina salva no perfil, ignorando itens que não reconhece. Ordem: manhã, tarde, noite. */
export function parseRoutine(value: Json | undefined): RoutineItem[] {
  if (!Array.isArray(value)) return [];
  const items: RoutineItem[] = [];
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue;
    const { method, period } = entry;
    if (typeof method !== 'string' || !isPeriod(period)) continue;
    const known = routineMethods.find((item) => item.id === method);
    if (known) items.push({ method: known.id, period });
  }
  return sortRoutine(items);
}

export function sortRoutine(items: RoutineItem[]) {
  const order = (item: RoutineItem) =>
    routinePeriods.indexOf(item.period) * 100 +
    routineMethods.findIndex((method) => method.id === item.method);
  return [...items].sort((a, b) => order(a) - order(b));
}
