import { useEffect } from 'react';

import { changeAppLanguage, isSupportedLanguage } from '@/i18n';

import { useProfile } from './api';

/** Depois do login, o idioma salvo no profile manda no app. */
export function useSyncLanguage() {
  const language = useProfile().data?.language;

  useEffect(() => {
    if (isSupportedLanguage(language)) void changeAppLanguage(language);
  }, [language]);
}
