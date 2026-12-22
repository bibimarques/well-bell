import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import ptBR from './pt-BR.json';

export const supportedLanguages = ['pt-BR', 'en'] as const;
export type AppLanguage = (typeof supportedLanguages)[number];
export const fallbackLanguage: AppLanguage = 'en';

// en.json é a referência: se faltar alguma chave no pt-BR.json, o typecheck acusa aqui.
const ptBRTranslation: typeof en = ptBR;

export const resources = {
  en: { translation: en },
  'pt-BR': { translation: ptBRTranslation },
} as const;

/** Primeiro idioma suportado na lista de preferências do aparelho; senão, inglês. */
export function getDeviceLanguage(): AppLanguage {
  for (const locale of getLocales()) {
    if (locale.languageCode === 'pt') return 'pt-BR';
    if (locale.languageCode === 'en') return 'en';
  }
  return fallbackLanguage;
}

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: fallbackLanguage,
  supportedLngs: supportedLanguages,
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18n;

export function isSupportedLanguage(value: unknown): value is AppLanguage {
  return supportedLanguages.includes(value as AppLanguage);
}

export function getCurrentLanguage(): AppLanguage {
  return isSupportedLanguage(i18n.language) ? i18n.language : fallbackLanguage;
}

export async function changeAppLanguage(language: AppLanguage) {
  if (i18n.language !== language) await i18n.changeLanguage(language);
}
