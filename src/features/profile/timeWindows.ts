import type { Json } from '@/lib/database.types';

export type TimeWindow = { id: string; start: string; end: string };

/** Faixas de horário oferecidas no onboarding (hora local da pessoa). */
export const timeWindowPresets = [
  { id: 'morning', start: '07:00', end: '10:00' },
  { id: 'midday', start: '11:00', end: '14:00' },
  { id: 'afternoon', start: '15:00', end: '18:00' },
  { id: 'evening', start: '19:00', end: '22:00' },
] as const satisfies readonly TimeWindow[];

export type TimeWindowPresetId = (typeof timeWindowPresets)[number]['id'];

const timePattern = /^\d{2}:\d{2}$/;

/** Lê profiles.time_windows (jsonb) com segurança, descartando itens inválidos. */
export function parseTimeWindows(value: Json): TimeWindow[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return [];
    const { id, start, end } = item;
    if (typeof start !== 'string' || typeof end !== 'string') return [];
    if (!timePattern.test(start) || !timePattern.test(end)) return [];
    return [{ id: typeof id === 'string' ? id : `${start}-${end}`, start, end }];
  });
}
