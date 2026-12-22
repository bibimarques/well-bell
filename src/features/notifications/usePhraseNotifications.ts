import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Platform } from 'react-native';

import { useAffirmations, useAffirmationText } from '@/features/affirmations/api';
import { libraryNumbers } from '@/features/affirmations/library';
import { parseTimeWindows } from '@/features/profile/timeWindows';
import { useProfile } from '@/features/profile/api';
import { useActiveWishes } from '@/features/wishes/api';
import { useNotificationsStore } from '@/store/notifications';

import {
  cancelAllPhrases,
  getNotifications,
  getPermissionState,
  requestPermission,
  type PermissionState,
} from './module';
import { planPhrases } from './schedule';

const CHANNEL_ID = 'phrases';

/** Permissão do sistema, atualizada sempre que o app volta para a frente. */
export function useNotificationPermission() {
  const [state, setState] = useState<PermissionState | null>(null);
  const refresh = useCallback(() => {
    void getPermissionState().then(setState);
  }, []);
  useEffect(() => {
    refresh();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);
  return { state, refresh };
}

/** Liga ou desliga as frases. Ao ligar, pede a permissão; se a pessoa negar, fica desligado. */
export function useTogglePhrases() {
  const setPhrases = useNotificationsStore((store) => store.setPhrases);
  return async (on: boolean) => {
    if (!on) {
      setPhrases('off');
      await cancelAllPhrases();
      return true;
    }
    const granted = await requestPermission();
    setPhrases(granted ? 'on' : 'off');
    return granted;
  };
}

/**
 * Frases das notificações: as afirmações da pessoa e as da biblioteca nas áreas dos objetivos dela
 * (amor-próprio se ainda não tiver objetivos), no idioma atual.
 */
function usePhrasePool(): string[] {
  const { t } = useTranslation();
  const toText = useAffirmationText();
  const saved = useAffirmations().data ?? [];
  const goals = useActiveWishes().data ?? [];

  const own = saved.map(toText).filter((text): text is string => !!text);
  const areas = [...new Set(goals.flatMap((goal) => (goal.area ? [goal.area] : [])))];
  const library = (areas.length > 0 ? areas : (['self_love'] as const)).flatMap((area) =>
    libraryNumbers.map((number) => t(`affirmations.library.${area}.${number}`)),
  );
  return [...new Set([...own, ...library])];
}

/**
 * Mantém as frases agendadas de acordo com os horários, as afirmações e o idioma.
 * Reagenda quando algo muda e quando o app volta para a frente (a janela de 7 dias anda).
 */
export function usePhraseNotifications() {
  const { t, i18n } = useTranslation();
  const preference = useNotificationsStore((store) => store.phrases);
  const permission = useNotificationPermission().state;
  const profile = useProfile().data;
  const phrases = usePhrasePool();
  const [activeAt, setActiveAt] = useState(() => Date.now());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') setActiveAt(Date.now());
    });
    return () => subscription.remove();
  }, []);

  const windowsKey = JSON.stringify(profile?.time_windows ?? null);
  const phrasesKey = phrases.join('\n');

  useEffect(() => {
    const Notifications = getNotifications();
    if (!Notifications || !profile || permission === null) return;
    let cancelled = false;

    const sync = async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (preference !== 'on' || permission !== 'granted') return;

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: t('notifications.channelName'),
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
      const planned = planPhrases({
        windows: parseTimeWindows(profile.time_windows),
        phrases: phrasesKey.split('\n').filter(Boolean),
        now: new Date(activeAt),
      });
      for (const item of planned) {
        if (cancelled) return;
        await Notifications.scheduleNotificationAsync({
          identifier: item.id,
          content: {
            title: t(`notifications.titles.${item.windowId}`, {
              defaultValue: t('notifications.titles.default'),
            }),
            body: item.body,
            data: { url: '/home' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: item.date,
            channelId: CHANNEL_ID,
          },
        });
      }
    };

    // Erros de agendamento não devem atrapalhar o app; na próxima abertura tenta de novo.
    sync().catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // profile entra pelo windowsKey; o texto das frases pelo phrasesKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preference, permission, windowsKey, phrasesKey, i18n.language, activeAt, t]);
}
