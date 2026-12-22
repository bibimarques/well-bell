/** Número do dia no ano (1 a 366), no fuso do aparelho. */
export function dayOfYear(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

/**
 * Afirmação do dia: um dos objetivos da pessoa (já escritos no presente), trocando a cada dia.
 * Fica assim até existir a biblioteca de afirmações.
 */
export function pickDailyItem<T>(items: readonly T[], now = new Date()): T | undefined {
  if (items.length === 0) return undefined;
  return items[dayOfYear(now) % items.length];
}

export type DayPeriod = 'morning' | 'afternoon' | 'evening';

export function dayPeriod(now = new Date()): DayPeriod {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}
