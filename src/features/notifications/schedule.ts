import type { TimeWindow } from '@/features/profile/timeWindows';

/** Quantos dias à frente ficam agendados. O app reagenda ao abrir, então a janela vai andando. */
export const DAYS_AHEAD = 7;
/** O iOS guarda no máximo 64 notificações agendadas por app. */
const MAX_SCHEDULED = 60;
/** A frase é marcada até 1 h antes do fim da faixa: o Android pode entregar até 1 h depois. */
const END_MARGIN_MINUTES = 60;

export type PlannedPhrase = { id: string; date: Date; windowId: string; body: string };

/** Número estável a partir de um texto, para sortear o minuto e a frase sem mudar a cada abertura. */
function hash(text: string) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Uma frase por faixa de horário escolhida, em cada um dos próximos dias, num minuto sorteado
 * dentro da faixa. O sorteio é fixo por dia e faixa, então reagendar dá o mesmo resultado.
 */
export function planPhrases(input: {
  windows: TimeWindow[];
  phrases: string[];
  now: Date;
}): PlannedPhrase[] {
  const { windows, phrases, now } = input;
  if (windows.length === 0 || phrases.length === 0) return [];

  const planned: PlannedPhrase[] = [];
  for (let offset = 0; offset < DAYS_AHEAD; offset += 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const key = dayKey(day);
    windows.forEach((window, index) => {
      const start = toMinutes(window.start);
      const latest = Math.max(start, toMinutes(window.end) - END_MARGIN_MINUTES);
      const minute = start + (hash(`${key}:${window.id}`) % (latest - start + 1));
      const date = new Date(day);
      date.setHours(Math.floor(minute / 60), minute % 60, 0, 0);
      if (date.getTime() <= now.getTime() + 60_000) return;

      // Gira as frases pelos dias e faixas, começando num ponto sorteado por dia.
      const first = hash(key) % phrases.length;
      const body = phrases[(first + index) % phrases.length];
      planned.push({ id: `${key}:${window.id}`, date, windowId: window.id, body });
    });
  }
  return planned.slice(0, MAX_SCHEDULED);
}
