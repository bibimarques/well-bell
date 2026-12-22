import { todayLocalDate } from '@/features/onboarding/commitment';

/** Converte AAAA-MM-DD (data local do Postgres) em Date ao meio-dia, sem pular de dia por fuso. */
export function parseLocalDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12);
}

/** Data local (AAAA-MM-DD) de um timestamp. */
export function localDateOf(timestamp: string) {
  return todayLocalDate(new Date(timestamp));
}

export function relativeDay(value: string, now = new Date()): 'today' | 'yesterday' | null {
  if (value === todayLocalDate(now)) return 'today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return value === todayLocalDate(yesterday) ? 'yesterday' : null;
}

export function formatDay(value: string, language: string) {
  return parseLocalDate(value).toLocaleDateString(language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}
